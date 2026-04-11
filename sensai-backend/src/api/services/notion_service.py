import os
from notion_client import AsyncClient
from fastapi import HTTPException
from api.utils.logging import logger
from api.settings import settings

class NotionService:
    def __init__(self, access_token: str = None):
        self.api_key = access_token or settings.notion_api_key or os.environ.get("NOTION_API_KEY")
        if not self.api_key:
            logger.warning("NOTION_API_KEY is not configured.")
        self.client = AsyncClient(auth=self.api_key) if self.api_key else None

    def get_child_pages(self, blocks: list) -> list[str]:
        """
        Scans a flat list of blocks and returns the IDs of any child_page blocks.
        Note: get_page_blocks already recurses into has_children blocks for content,
        but child_page blocks are separate Notion pages — they are NOT fetched by
        get_page_blocks and must be followed explicitly.
        """
        child_page_ids = []
        for block in blocks:
            if block.get("type") == "child_page":
                child_page_ids.append(block["id"])
        return child_page_ids

    async def get_page_blocks(self, page_id: str) -> list:
        """
        Recursively fetches all blocks from a Notion page.
        """
        if not self.client:
            logger.warning("NOTION_API_KEY is not set. NotionService cannot connect.")
            raise HTTPException(status_code=500, detail="Notion integration is not configured.")

        blocks = []
        try:
            # Fetch the first page of blocks
            response = await self.client.blocks.children.list(block_id=page_id)
            blocks.extend(response.get("results", []))

            # Handle pagination
            while response.get("has_more"):
                response = await self.client.blocks.children.list(
                    block_id=page_id, start_cursor=response.get("next_cursor")
                )
                blocks.extend(response.get("results", []))

            # Fetch nested blocks recursively
            for block in blocks:
                if block.get("has_children"):
                    try:
                        child_blocks = await self.get_page_blocks(block["id"])
                        # Append child blocks structure for preprocessing
                        block["children"] = child_blocks
                    except Exception as child_exc:
                        logger.warning(f"Failed to fetch child blocks for '{block['id']}': {child_exc}")

        except Exception as e:
            logger.error(f"Error fetching Notion blocks for page {page_id}: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to fetch content from Notion: {str(e)}")

        return blocks
