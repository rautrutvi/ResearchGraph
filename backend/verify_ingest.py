import io
import json
import httpx
from pypdf import PdfWriter

def create_real_text_pdf() -> bytes:
    """Generate a valid single-page PDF containing realistic academic manuscript text."""
    text_content = [
        "Empirical Benchmark Study on Memory-Efficient Attention Architectures.",
        "We demonstrate that FlashAttention-2 achieves 224 TFLOPs on NVIDIA A100 GPUs.",
        "Our results show that INT8 quantization maintains 91.8% MMLU accuracy with 16.4ms latency.",
        "The primary bottleneck is high-bandwidth memory allocation during self-attention computation.",
        "We evaluate on the MMLU and GSM8K benchmark datasets."
    ]
    stream = "BT /F1 11 Tf 50 720 Td (" + ") Tj T* (".join(text_content) + ") Tj ET"
    stream_bytes = stream.encode("latin1")
    pdf_str = f"""%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length {len(stream_bytes)} >>
stream
{stream}
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
trailer << /Size 6 /Root 1 0 R >>
startxref
400
%%EOF"""
    return pdf_str.encode("latin1")

def run_verification():
    base_url = "http://127.0.0.1:8000"
    client = httpx.Client(base_url=base_url, timeout=35.0, verify=False)

    print("=== 1. INGESTING REAL ARXIV PAPER (2307.08691) ===")
    r1 = client.post("/api/ingest/url", json={
        "url_or_input": "https://arxiv.org/abs/2307.08691",
        "workspace_id": 1,
        "notes": "Key paper on I/O-aware attention optimization"
    })
    print("Status:", r1.status_code)
    d1 = r1.json()
    print("Title:", d1.get("node", {}).get("title"))
    print("Grounded Summary:", d1.get("node", {}).get("summary", "")[:120], "...")
    print("Key Claims Extracted:", len(d1.get("node", {}).get("metadata", {}).get("key_claims", [])))
    print("Reported Metrics:", len(d1.get("node", {}).get("metadata", {}).get("metrics_reported", [])))

    print("\n=== 2. UPLOADING REAL PDF FILE ===")
    pdf_bytes = create_real_text_pdf()
    files = {"file": ("quantized_attention_study.pdf", pdf_bytes, "application/pdf")}
    r2 = client.post("/api/ingest/file", data={"workspace_id": 1}, files=files)
    print("Status:", r2.status_code)
    d2 = r2.json()
    print("Title:", d2.get("node", {}).get("title"))
    print("Grounded Summary:", d2.get("node", {}).get("summary", "")[:120], "...")
    print("Claims with Quotes:", [(c.get("claim")[:40], "p." + str(c.get("page"))) for c in d2.get("node", {}).get("metadata", {}).get("key_claims", [])])
    print("Reported Numbers:", [(m.get("metric_name"), m.get("value"), "p." + str(m.get("page"))) for m in d2.get("node", {}).get("metadata", {}).get("metrics_reported", [])])

    print("\n=== 3. INGESTING REAL GITHUB REPOSITORY (vllm-project/vllm) ===")
    r3 = client.post("/api/ingest/url", json={
        "url_or_input": "https://github.com/vllm-project/vllm",
        "workspace_id": 1,
        "type": "code"
    })
    print("Status:", r3.status_code)
    d3 = r3.json()
    print("Title:", d3.get("node", {}).get("title"))
    print("License & CPU Assessment:", d3.get("node", {}).get("metadata", {}).get("cpu_assessment"))

    print("\n=== 4. INGESTING FAILURE CASE (BROKEN LINK) ===")
    r4 = client.post("/api/ingest/url", json={
        "url_or_input": "https://broken-domain-does-not-exist-404.org/corrupted-paper.pdf",
        "workspace_id": 1
    })
    print("Status:", r4.status_code)
    d4 = r4.json()
    print("Result Status:", d4.get("status"))
    print("Captured Error:", d4.get("error"))

    print("\n=== 5. RUNNING CLUSTERING & EVIDENCE-BACKED LINKING ===")
    r5 = client.post("/api/ingest/cluster", json={"workspace_id": 1})
    d5 = r5.json()
    print("Groups formed:", [g["name"] for g in d5.get("groups", [])])
    print("Suggested Links with Evidence:")
    for l in d5.get("suggested_links", []):
        print(f"  * {l['from_title']} -> {l['to_title']}: {l['evidence']}")

    print("\n=== 6. EXPORTING DOSSIER (READS 100% FROM DATABASE) ===")
    r6 = client.get("/api/workspaces/1/export?question=Which%20attention%20mechanism%20offers%20lowest%20latency%20on%20commodity%20hardware?&constraints=latency%20<%2030ms,accuracy%20>%2090%")
    print("HTTP Status:", r6.status_code)
    dossier_text = r6.text

    print("\n========================= GENERATED DOSSIER =========================\n")
    print(dossier_text)
    print("\n======================= END GENERATED DOSSIER =======================\n")

    # Confirm requirements:
    assert "# ResearchGraph Research Dossier" in dossier_text
    assert "Generated:" in dossier_text
    assert "## 1. Research objective" in dossier_text
    assert "## 2. Sources" in dossier_text
    assert "## 3. Key claims and trade-offs" in dossier_text
    assert "## 4. Groups and relationships" in dossier_text
    assert "## 5. Experiments and results" in dossier_text
    assert "## 6. Conclusion and evidence" in dossier_text
    assert "## 7. Agent activity and timeline" in dossier_text
    assert "## 8. Limitations and data quality" in dossier_text
    assert "broken-domain-does-not-exist-404" in dossier_text
    assert "No experiments were run in this workspace" in dossier_text
    print("\nAll verification assertions PASSED successfully!")

if __name__ == "__main__":
    run_verification()
