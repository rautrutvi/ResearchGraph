from pathlib import Path

import pytest

from agents.reader import find_heading, read_paper, split_sections

PDF = Path(__file__).resolve().parent.parent / "data" / "papers" / "entezari_breast_cancer.pdf"


def test_find_heading_handles_numbers():
    assert find_heading("4 Results") == "results"
    assert find_heading("3.1 Methods") == "methods"
    assert find_heading("Some random sentence") is None


def test_split_sections():
    text = "Abstract\nThis is the abstract.\n1 Introduction\nIntro text.\n4 Results\nSVM won."
    sections = split_sections(text)
    assert list(sections.keys()) == ["abstract", "introduction", "results"]
    assert "SVM won" in sections["results"]


def test_missing_pdf_raises_error():
    with pytest.raises(FileNotFoundError):
        read_paper("no_such_file.pdf")


@pytest.mark.skipif(not PDF.exists(), reason="demo PDF not downloaded")
def test_real_pdf():
    paper = read_paper(str(PDF))
    assert paper.num_pages == 8
    assert "abstract" in paper.sections