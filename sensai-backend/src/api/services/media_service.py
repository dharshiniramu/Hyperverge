import os
import uuid
import aiohttp
from api.settings import settings
from api.utils.logging import logger

class MediaService:
    @staticmethod
    def extract_media_urls(blocks: list) -> list[str]:
        """
        Recursively extracts URLs for audio and video blocks from Notion block structures.
        """
        media_urls = []
        for block in blocks:
            block_type = block.get("type", "")
            
            if block_type in ["audio", "video", "file"]:
                media_file = block.get(block_type, {})
                # Notion hosts files either as 'file' or links as 'external'
                media_type = media_file.get("type")
                if media_type == "file":
                    url = media_file.get("file", {}).get("url")
                    if url:
                        media_urls.append(url)
                elif media_type == "external":
                    url = media_file.get("external", {}).get("url")
                    if url:
                        media_urls.append(url)
                        
            # Extract from children recursively
            if "children" in block and block["children"]:
                media_urls.extend(MediaService.extract_media_urls(block["children"]))
                
        return media_urls

    @staticmethod
    async def download_media(url: str) -> str | None:
        """
        Downloads a media file from a URL to the local uploads directory.
        Returns the absolute path to the downloaded file, or None if failed.
        """
        try:
            os.makedirs(settings.local_upload_folder, exist_ok=True)
            
            # Use a safe UUID filename with assumed extension (will be transcribed)
            filename = f"{uuid.uuid4()}.download"
            file_path = os.path.join(settings.local_upload_folder, filename)
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as response:
                    if response.status != 200:
                        logger.error(f"Failed to download media: HTTP {response.status}")
                        return None
                        
                    with open(file_path, "wb") as f:
                        async for chunk in response.content.iter_chunked(1024 * 1024):
                            f.write(chunk)
                            
            return file_path
        except Exception as e:
            logger.error(f"Error downloading media from Notion: {e}")
            return None
