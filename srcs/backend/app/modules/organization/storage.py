from uuid import UUID


class CloudStorageService:
    """Cloud Object Storage adapter (Supabase Storage / Cloudinary) for Organization Logos.

    Never writes uploaded images to container local disk to survive re-deploys.
    """

    async def upload_logo(
        self,
        organization_id: UUID,
        filename: str,
        content_type: str,
        data: bytes,
    ) -> str:
        """Upload logo image (<= 2MB, PNG/JPG/WEBP) and return public CDN URL.

        TODO:
        1. Validate content_type in ('image/png', 'image/jpeg', 'image/webp') and len(data) <= 2 * 1024 * 1024.
        2. Upload via httpx async client to Supabase Storage bucket `settings.SUPABASE_LOGO_BUCKET`
           or Cloudinary API depending on `settings.STORAGE_PROVIDER`.
        3. Return public URL string.
        """
        raise NotImplementedError("TODO: Implement cloud logo upload")
