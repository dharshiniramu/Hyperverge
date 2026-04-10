import os
from notion_client import AsyncClient
from fastapi import HTTPException
from api.utils.logging import logger

class NotionService:
    def __init__(self):
        # We assume the API key is injected via environment variables
        self.api_key = os.environ.get("NOTION_API_KEY")
        self.client = None
        if self.api_key:
            self.client = AsyncClient(auth=self.api_key)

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
