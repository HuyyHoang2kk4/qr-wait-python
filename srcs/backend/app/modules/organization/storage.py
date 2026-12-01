from uuid import UUID


class CloudStorageService:
    """Dịch vụ đẩy ảnh Logo lên Cloud Object Storage (Supabase Storage / Cloudinary).

    Không lưu ảnh vào ổ đĩa cục bộ của container Backend để tránh mất ảnh khi deploy lại.
    """

    async def upload_logo(
        self,
        organization_id: UUID,
        filename: str,
        content_type: str,
        data: bytes,
    ) -> str:
        """Tải ảnh logo (tối đa 2MB, PNG/JPG/WEBP) lên Cloud và trả về đường dẫn ảnh công khai.

        CẦN LÀM:
        1. Kiểm tra `content_type` thuộc ('image/png', 'image/jpeg', 'image/webp') và `len(data) <= 2 * 1024 * 1024`.
        2. Dùng `httpx.AsyncClient` gửi file lên Supabase Storage (`settings.SUPABASE_LOGO_BUCKET`)
           hoặc Cloudinary tùy theo `settings.STORAGE_PROVIDER`.
        3. Trả về chuỗi URL công khai của ảnh.
        """
        raise NotImplementedError("CHƯA CODE: Cần viết hàm upload logo lên Cloud")
