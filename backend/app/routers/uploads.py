"""File upload helper and endpoint for logos, banners, legal docs, RFQs, and tickets."""

from pathlib import Path
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from app.config import get_settings
from app.dependencies import get_current_user
from app.models import User

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])
settings = get_settings()

DEFAULT_ALLOWED_TYPES = (
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/pdf",
)


async def save_uploaded_file(
    upload: UploadFile,
    subfolder: str = "general",
    allowed_types: tuple[str, ...] = DEFAULT_ALLOWED_TYPES,
) -> str:
    """Validate file type/size and persist under UPLOAD_DIR."""
    if upload.content_type and upload.content_type.lower() not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {upload.content_type}",
        )

    content = await upload.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.",
        )

    ext = Path(upload.filename or "file").suffix.lower() or ".bin"
    target_dir = Path(settings.UPLOAD_DIR) / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    (target_dir / filename).write_bytes(content)
    return f"/uploads/{subfolder}/{filename}"


@router.post("")
async def upload_file(
    file: UploadFile = File(...),
    folder: str = "general",
    _: User = Depends(get_current_user),
):
    """Upload a single file and return its public URL."""
    safe_folder = "".join(c for c in folder if c.isalnum() or c in ("-", "_")) or "general"
    url = await save_uploaded_file(file, subfolder=safe_folder)
    return {"url": url, "filename": file.filename}
