"""Reader agent: turns a PDF into text and finds the main sections."""
import re
from pathlib import Path

from pydantic import BaseModel
from pypdf import PdfReader


class PaperText(BaseModel):
    source_path: str
    num_pages: int
    full_text: str
    sections: dict[str, str]


SECTION_NAMES = ["abstract", "introduction", "data", "methods", "results", "conclusion"]


def extract_text(pdf_path: str) -> tuple[str, int]:
    reader = PdfReader(pdf_path)
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages), len(pages)


def find_heading(line: str):
    """Return a section name if the line looks like a heading, else None."""
    line = line.strip().lower()
    line = re.sub(r"^\d+(\.\d+)*\s*", "", line)  # remove numbers like "4 " or "3.1 "
    for name in SECTION_NAMES:
        if line == name or line == name + "s":
            return name
    return None


def split_sections(text: str) -> dict[str, str]:
    sections = {}
    current = None
    for line in text.splitlines():
        name = find_heading(line)
        if name and name not in sections:
            current = name
            sections[current] = ""
        elif current:
            sections[current] += line + " "
    return {name: body.strip() for name, body in sections.items()}


def read_paper(pdf_path: str) -> PaperText:
    """Main function Person 2 will call."""
    if not Path(pdf_path).exists():
        raise FileNotFoundError(f"PDF not found: {pdf_path}")
    text, num_pages = extract_text(pdf_path)
    return PaperText(
        source_path=pdf_path,
        num_pages=num_pages,
        full_text=text,
        sections=split_sections(text),
    )


if __name__ == "__main__":
    paper = read_paper("data/papers/entezari_breast_cancer.pdf")
    print("Pages:", paper.num_pages)
    print("Characters:", len(paper.full_text))
    print("Sections found:", list(paper.sections.keys()))
    print("Abstract starts:", paper.sections.get("abstract", "NOT FOUND")[:300])