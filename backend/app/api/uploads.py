
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, Query
from fastapi.responses import FileResponse

from app.services.document_service import extract_document_text
from app.core.dependencies import get_current_user
from app.models.user import User
from app.core.config import settings

from google import genai
from google.genai import types


router = APIRouter(
    prefix="/api/v1/files",
    tags=["File Uploads"],
)


# Maximum allowed file size: 10 MB.
MAX_FILE_SIZE = 10 * 1024 * 1024


# Supported file extensions and MIME types.
ALLOWED_FILES = {
    ".pdf": ["application/pdf"],
    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],
    ".xlsx": [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ],
    ".jpg": ["image/jpeg"],
    ".jpeg": ["image/jpeg"],
    ".png": ["image/png"],
    ".webp": ["image/webp"],
}


# Upload directory inside the backend folder.
UPLOAD_DIRECTORY = Path(__file__).resolve().parents[2] / "uploads"


# --------------------------------------------------
# 1. UPLOAD FILE
# --------------------------------------------------

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file selected.",
        )

    original_filename = file.filename.replace("\\", "/").split("/")[-1]
    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_FILES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Upload PDF, DOCX, XLSX, JPG, PNG or WEBP.",
        )

    if file.content_type not in ALLOWED_FILES[extension]:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type.",
        )

    user_directory = UPLOAD_DIRECTORY / str(current_user.id)
    user_directory.mkdir(parents=True, exist_ok=True)

    unique_filename = f"{uuid4().hex}{extension}"
    file_path = user_directory / unique_filename

    total_size = 0

    try:
        with file_path.open("wb") as destination:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size must not exceed 10 MB.",
                    )

                destination.write(chunk)

    except HTTPException:
        file_path.unlink(missing_ok=True)
        raise

    except Exception:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Unable to upload file.",
        )

    finally:
        await file.close()

    return {
        "message": "File uploaded successfully.",
        "filename": original_filename,
        "stored_filename": unique_filename,
        "content_type": file.content_type,
        "size": total_size,
    }


# --------------------------------------------------
# 2. DOWNLOAD UPLOADED FILE
# --------------------------------------------------

@router.get("/download/{stored_filename}")
def download_file(
    stored_filename: str,
    current_user: User = Depends(get_current_user),
):
    # Prevent path traversal.
    if Path(stored_filename).name != stored_filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename.",
        )

    extension = Path(stored_filename).suffix.lower()

    if extension not in ALLOWED_FILES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format.",
        )

    # Access only the authenticated user's folder.
    user_directory = UPLOAD_DIRECTORY / str(current_user.id)
    file_path = user_directory / stored_filename

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Uploaded file not found.",
        )

    # Return the file as a download.
    return FileResponse(
        path=file_path,
        media_type=ALLOWED_FILES[extension][0],
        filename=stored_filename,
    )


# --------------------------------------------------
# 3. EXTRACT DOCUMENT TEXT
# --------------------------------------------------

@router.post("/extract/{stored_filename}")
def extract_file_content(
    stored_filename: str,
    current_user: User = Depends(get_current_user),
):
    if Path(stored_filename).name != stored_filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename.",
        )

    extension = Path(stored_filename).suffix.lower()

    if extension not in [".pdf", ".docx", ".xlsx"]:
        raise HTTPException(
            status_code=400,
            detail="Text extraction is supported only for PDF, DOCX and XLSX files.",
        )

    user_directory = UPLOAD_DIRECTORY / str(current_user.id)
    file_path = user_directory / stored_filename

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Uploaded file not found.",
        )

    try:
        extracted_text = extract_document_text(file_path)

        return {
            "message": "Document text extracted successfully.",
            "filename": stored_filename,
            "character_count": len(extracted_text),
            "extracted_text": extracted_text,
        }

    except Exception as error:
        print(f"Document extraction error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to extract document content.",
        )


# --------------------------------------------------
# 4. ANALYZE IMAGE
# --------------------------------------------------

@router.post("/analyze-image/{stored_filename}")
def analyze_image(
    stored_filename: str,
    question: str = Query(
        default="Describe this image in detail.",
        max_length=2000,
    ),
    current_user: User = Depends(get_current_user),
):
    if Path(stored_filename).name != stored_filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename.",
        )

    allowed_image_types = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
    }

    extension = Path(stored_filename).suffix.lower()

    if extension not in allowed_image_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are supported.",
        )

    user_directory = UPLOAD_DIRECTORY / str(current_user.id)
    file_path = user_directory / stored_filename

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Uploaded image not found.",
        )

    try:
        image_bytes = file_path.read_bytes()

        client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        image_part = types.Part.from_bytes(
            data=image_bytes,
            mime_type=allowed_image_types[extension],
        )

        prompt = f"""
You are ApnaGPT, an intelligent personal AI assistant.

Analyze the uploaded image and answer the user's question.

User question:
{question}

Provide a clear, accurate and useful explanation.
If something is unclear or cannot be identified, mention that honestly.
"""

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[
                image_part,
                prompt,
            ],
        )

        ai_response = response.text or ""

        if not ai_response.strip():
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response.",
            )

        return {
            "message": "Image analyzed successfully.",
            "filename": stored_filename,
            "question": question,
            "provider": "gemini",
            "ai_response": ai_response,
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Image analysis error: {error}")

        raise HTTPException(
            status_code=502,
            detail="Unable to analyze image using Gemini.",
        )
