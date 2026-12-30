
from pathlib import Path

import fitz
from docx import Document
from openpyxl import load_workbook


MAX_EXTRACTED_CHARACTERS = 100_000


def extract_pdf_text(file_path: Path) -> str:
    """Extract readable text from a PDF file."""

    extracted_pages = []

    with fitz.open(file_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            page_text = page.get_text("text")

            if page_text.strip():
                extracted_pages.append(
                    f"Page {page_number}\n{page_text}"
                )

    return "\n\n".join(extracted_pages)


def extract_docx_text(file_path: Path) -> str:
    """Extract paragraphs and tables from a Word document."""

    document = Document(file_path)
    extracted_content = []

    # Extract paragraphs.
    for paragraph in document.paragraphs:
        text = paragraph.text.strip()

        if text:
            extracted_content.append(text)

    # Extract tables.
    for table_number, table in enumerate(document.tables, start=1):
        extracted_content.append(f"\nTable {table_number}:")

        for row in table.rows:
            row_values = [
                cell.text.strip().replace("\n", " ")
                for cell in row.cells
            ]

            extracted_content.append(" | ".join(row_values))

    return "\n".join(extracted_content)


def extract_xlsx_text(file_path: Path) -> str:
    """Extract cell values from an Excel workbook."""

    workbook = load_workbook(
        filename=file_path,
        read_only=True,
        data_only=True,
    )

    extracted_content = []

    try:
        for worksheet in workbook.worksheets:
            extracted_content.append(
                f"\nSheet: {worksheet.title}"
            )

            for row in worksheet.iter_rows(values_only=True):
                row_values = [
                    str(value) if value is not None else ""
                    for value in row
                ]

                if any(value.strip() for value in row_values):
                    extracted_content.append(" | ".join(row_values))

    finally:
        workbook.close()

    return "\n".join(extracted_content)


def extract_document_text(file_path: Path) -> str:
    """Select the correct extraction method based on file extension."""

    extension = file_path.suffix.lower()

    if extension == ".pdf":
        extracted_text = extract_pdf_text(file_path)

    elif extension == ".docx":
        extracted_text = extract_docx_text(file_path)

    elif extension == ".xlsx":
        extracted_text = extract_xlsx_text(file_path)

    else:
        raise ValueError("Unsupported document format.")

    # Limit extracted content to avoid excessively large responses.
    if len(extracted_text) > MAX_EXTRACTED_CHARACTERS:
        extracted_text = (
            extracted_text[:MAX_EXTRACTED_CHARACTERS]
            + "\n\n[Document text truncated because it exceeded the extraction limit.]"
        )

    return extracted_text
