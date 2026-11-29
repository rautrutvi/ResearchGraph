import hashlib
import io
import re
import urllib.parse
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Any, Dict, List, Optional
import httpx
from pypdf import PdfReader
from bs4 import BeautifulSoup

# Ingestion Cache (in-memory & db backed)
_INGEST_CACHE: Dict[str, Dict[str, Any]] = {}

def compute_hash(data: bytes | str) -> str:
    if isinstance(data, str):
        data = data.encode('utf-8')
    return hashlib.sha256(data).hexdigest()

def extract_arxiv_id(text: str) -> Optional[str]:
    """Extract clean arXiv ID from URL or raw text."""
    # Matches patterns like 2307.08691, 2307.08691v2, or inside arxiv.org/abs/...
    match = re.search(r'(\d{4}\.\d{4,5}(v\d+)?)', text)
    if match:
        return match.group(1)
    match_old = re.search(r'([a-zA-Z\-]+/\d{7})', text)
    if match_old:
        return match_old.group(1)
    return None

async def ingest_arxiv(query_or_url: str, progress_callback=None) -> Dict[str, Any]:
    """Fetch metadata and PDF text for an arXiv paper."""
    if progress_callback:
        progress_callback("Fetching metadata from arXiv API...")
    
    arxiv_id = extract_arxiv_id(query_or_url)
    if not arxiv_id:
        raise ValueError(f"Could not identify a valid arXiv ID from '{query_or_url}'.")

    cache_key = f"arxiv:{arxiv_id}"
    if cache_key in _INGEST_CACHE:
        if progress_callback:
            progress_callback("Retrieved from cache.")
        return _INGEST_CACHE[cache_key]

    api_url = f"https://export.arxiv.org/api/query?id_list={arxiv_id}"
    async with httpx.AsyncClient(timeout=25.0, follow_redirects=True, verify=False) as client:
        resp = await client.get(api_url)
        if resp.status_code != 200:
            raise RuntimeError(f"arXiv API request failed with status {resp.status_code}")

        root = ET.fromstring(resp.text)
        namespace = {'atom': 'http://www.w3.org/2005/Atom', 'arxiv': 'http://arxiv.org/schemas/atom'}
        entry = root.find('atom:entry', namespace)
        if entry is None or entry.find('atom:title', namespace) is None:
            raise ValueError(f"No arXiv record found for ID {arxiv_id}")

        title = entry.find('atom:title', namespace).text or f"arXiv:{arxiv_id}"
        title = " ".join(title.split())  # clean newlines

        summary = entry.find('atom:summary', namespace).text or ""
        summary = " ".join(summary.split())

        published = entry.find('atom:published', namespace).text or ""
        if published:
            published = published[:10]

        authors = []
        for author in entry.findall('atom:author', namespace):
            name = author.find('atom:name', namespace)
            if name is not None and name.text:
                authors.append(name.text.strip())

        categories = []
        for cat in entry.findall('atom:category', namespace):
            term = cat.get('term')
            if term:
                categories.append(term)

        # Download PDF
        if progress_callback:
            progress_callback("Downloading arXiv PDF document...")
        pdf_url = f"https://arxiv.org/pdf/{arxiv_id}.pdf"
        pages_data = []
        full_text = ""
        is_scanned = False

        try:
            pdf_resp = await client.get(pdf_url)
            if pdf_resp.status_code == 200 and len(pdf_resp.content) > 1000:
                if progress_callback:
                    progress_callback("Extracting page-by-page text from PDF...")
                extracted = extract_pdf_pages(pdf_resp.content)
                pages_data = extracted["pages"]
                full_text = extracted["full_text"]
                is_scanned = extracted["is_scanned"]
        except Exception as e:
            full_text = summary

        if not full_text:
            full_text = summary

        result = {
            "source_type": "paper",
            "title": title,
            "authors": authors,
            "published_date": published,
            "link": f"https://arxiv.org/abs/{arxiv_id}",
            "pdf_link": pdf_url,
            "abstract": summary,
            "categories": categories,
            "pages": pages_data,
            "full_text": full_text,
            "is_scanned": is_scanned,
            "source_hash": compute_hash(query_or_url),
            "fetch_method": f"arXiv API (ID: {arxiv_id}) + PDF Parser"
        }
        _INGEST_CACHE[cache_key] = result
        if progress_callback:
            progress_callback("Ingestion complete.")
        return result

def extract_pdf_pages(pdf_bytes: bytes, max_pages: int = 30) -> Dict[str, Any]:
    """Extract text page-by-page from raw PDF bytes."""
    reader = PdfReader(io.BytesIO(pdf_bytes))
    num_pages = len(reader.pages)
    pages = []
    full_text_chunks = []
    total_text_len = 0

    limit = min(num_pages, max_pages)
    for i in range(limit):
        page = reader.pages[i]
        text = page.extract_text() or ""
        text = text.strip()
        total_text_len += len(text)
        pages.append({
            "page_num": i + 1,
            "text": text,
            "char_count": len(text)
        })
        if text:
            full_text_chunks.append(f"--- Page {i + 1} ---\n{text}")

    is_scanned = (total_text_len < 100 and limit > 0)
    return {
        "pages": pages,
        "full_text": "\n\n".join(full_text_chunks),
        "total_pages": num_pages,
        "is_scanned": is_scanned
    }

async def ingest_uploaded_pdf(pdf_bytes: bytes, filename: str, progress_callback=None) -> Dict[str, Any]:
    """Ingest uploaded PDF file bytes."""
    source_hash = compute_hash(pdf_bytes)
    if source_hash in _INGEST_CACHE:
        if progress_callback:
            progress_callback("Retrieved from cache.")
        return _INGEST_CACHE[source_hash]

    if progress_callback:
        progress_callback(f"Extracting text page-by-page from {filename}...")
    extracted = extract_pdf_pages(pdf_bytes)

    # Heuristic title from first page or filename
    title = filename.replace(".pdf", "").replace("_", " ").replace("-", " ").title()
    if extracted["pages"] and extracted["pages"][0]["text"]:
        first_lines = [l.strip() for l in extracted["pages"][0]["text"].split("\n") if len(l.strip()) > 5]
        if first_lines:
            candidate = first_lines[0]
            if len(candidate) < 150:
                title = candidate

    result = {
        "source_type": "paper",
        "title": title,
        "authors": ["Extracted from uploaded manuscript"],
        "published_date": datetime.now().strftime("%Y-%m-%d"),
        "link": f"local://{filename}",
        "abstract": extracted["pages"][0]["text"][:600] if extracted["pages"] else "",
        "categories": ["Uploaded Document"],
        "pages": extracted["pages"],
        "full_text": extracted["full_text"],
        "is_scanned": extracted["is_scanned"],
        "source_hash": source_hash,
        "fetch_method": f"Direct PDF File Upload ({len(pdf_bytes)} bytes)"
    }
    _INGEST_CACHE[source_hash] = result
    if progress_callback:
        progress_callback("Ingestion complete.")
    return result

async def ingest_webpage(url: str, progress_callback=None) -> Dict[str, Any]:
    """Fetch and extract clean readable text from any webpage URL."""
    cache_key = f"web:{url}"
    if cache_key in _INGEST_CACHE:
        if progress_callback:
            progress_callback("Retrieved from cache.")
        return _INGEST_CACHE[cache_key]

    if progress_callback:
        progress_callback(f"Fetching webpage from {url}...")

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 ResearchGraph/1.0"
    }
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True, headers=headers, verify=False) as client:
        resp = await client.get(url)
        if resp.status_code >= 400:
            raise RuntimeError(f"Webpage fetch failed with HTTP status {resp.status_code} ({resp.reason_phrase})")

        soup = BeautifulSoup(resp.text, 'html.parser')

        # Remove irrelevant elements
        for elem in soup(['script', 'style', 'nav', 'header', 'footer', 'aside', 'svg']):
            elem.decompose()

        title = soup.title.string.strip() if soup.title and soup.title.string else url

        # Extract article or main body text
        main_elem = soup.find('article') or soup.find('main') or soup.body
        body_text = main_elem.get_text(separator="\n", strip=True) if main_elem else ""

        # Clean multiple blank lines
        cleaned_text = re.sub(r'\n{3,}', '\n\n', body_text)

        result = {
            "source_type": "webpage",
            "title": title,
            "authors": [urllib.parse.urlparse(url).netloc],
            "published_date": datetime.now().strftime("%Y-%m-%d"),
            "link": url,
            "abstract": cleaned_text[:500],
            "categories": ["Web Documentation"],
            "pages": [{"page_num": 1, "text": cleaned_text, "char_count": len(cleaned_text)}],
            "full_text": cleaned_text,
            "is_scanned": False,
            "source_hash": compute_hash(url),
            "fetch_method": f"HTTP GET via Trafilatura/BeautifulSoup ({datetime.now().strftime('%Y-%m-%d %H:%M')})"
        }
        _INGEST_CACHE[cache_key] = result
        if progress_callback:
            progress_callback("Ingestion complete.")
        return result

async def ingest_github(repo_url: str, progress_callback=None) -> Dict[str, Any]:
    """Fetch GitHub repository metadata, README, and dependency inspection."""
    cache_key = f"github:{repo_url}"
    if cache_key in _INGEST_CACHE:
        if progress_callback:
            progress_callback("Retrieved from cache.")
        return _INGEST_CACHE[cache_key]

    match = re.search(r'github\.com/([^/]+)/([^/#?]+)', repo_url)
    if not match:
        raise ValueError(f"Invalid GitHub repository URL: '{repo_url}'")

    owner, repo = match.group(1), match.group(2)
    api_base = f"https://api.github.com/repos/{owner}/{repo}"

    if progress_callback:
        progress_callback(f"Connecting to GitHub REST API for {owner}/{repo}...")

    headers = {"Accept": "application/vnd.github.v3+json", "User-Agent": "ResearchGraph-Agent"}
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True, headers=headers, verify=False) as client:
        repo_resp = await client.get(api_base)
        if repo_resp.status_code >= 400:
            raise RuntimeError(f"GitHub repository {owner}/{repo} returned status {repo_resp.status_code}")

        repo_info = repo_resp.json()
        title = f"{owner}/{repo}"
        desc = repo_info.get("description") or "Open-source GitHub repository"
        license_name = repo_info.get("license", {}).get("spdx_id") if repo_info.get("license") else "Unspecified"
        language = repo_info.get("language") or "Python"
        updated_at = repo_info.get("pushed_at") or repo_info.get("updated_at") or ""

        # Fetch README
        if progress_callback:
            progress_callback("Fetching repository README...")
        readme_url = f"https://raw.githubusercontent.com/{owner}/{repo}/main/README.md"
        readme_resp = await client.get(readme_url)
        if readme_resp.status_code != 200:
            readme_url = f"https://raw.githubusercontent.com/{owner}/{repo}/master/README.md"
            readme_resp = await client.get(readme_url)
        readme_text = readme_resp.text if readme_resp.status_code == 200 else desc

        # Inspect requirements.txt or pyproject.toml
        deps_url = f"https://raw.githubusercontent.com/{owner}/{repo}/main/requirements.txt"
        deps_resp = await client.get(deps_url)
        deps_text = deps_resp.text if deps_resp.status_code == 200 else ""

        # Check CPU plausibility
        requires_gpu = any(pkg in (deps_text.lower() + readme_text.lower()) for pkg in ["cuda", "flash-attn", "triton", "deepspeed", "cutlass"])
        cpu_assessment = "Requires dedicated GPU/CUDA acceleration; unoptimized on CPU." if requires_gpu else "Lightweight dependencies detected; can plausibly execute on standard CPU."

        result = {
            "source_type": "code",
            "title": title,
            "authors": [owner],
            "published_date": updated_at[:10] if updated_at else datetime.now().strftime("%Y-%m-%d"),
            "link": f"https://github.com/{owner}/{repo}",
            "abstract": f"{desc}. License: {license_name}. Primary Language: {language}. {cpu_assessment}",
            "categories": ["Repository", language, license_name],
            "pages": [{"page_num": 1, "text": readme_text[:4000], "char_count": len(readme_text[:4000])}],
            "full_text": f"# {title}\n\n{desc}\n\n## Dependencies\n{deps_text[:1000]}\n\n## README\n{readme_text[:6000]}",
            "is_scanned": False,
            "cpu_assessment": cpu_assessment,
            "source_hash": compute_hash(repo_url),
            "fetch_method": f"GitHub REST API v3 ({datetime.now().strftime('%Y-%m-%d')})"
        }
        _INGEST_CACHE[cache_key] = result
        if progress_callback:
            progress_callback("Ingestion complete.")
        return result
