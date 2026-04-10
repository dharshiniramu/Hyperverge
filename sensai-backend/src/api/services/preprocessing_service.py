import re

class PreprocessingService:
    @staticmethod
    def extract_text_from_blocks(blocks: list) -> str:
        """
        Parses Notion blocks to extract raw text content.
        Skips media blocks, which are handled by MediaService.
        """
        extracted_text = []

        for block in blocks:
            # Check for standard text structures in Notion
            block_type = block.get("type", "")
            if block_type in block:
                rich_texts = block[block_type].get("rich_text", [])
                text_content = "".join([rt.get("plain_text", "") for rt in rich_texts])
                if text_content:
                    extracted_text.append(text_content)

        return "\n".join(extracted_text)

    @staticmethod
    def clean_text(text: str) -> str:
        """
        Cleans and normalizes text by removing excess whitespace and noise.
        """
        if not text:
            return ""
        
        # Replace multiple spaces with a single space
        text = re.sub(r' +', ' ', text)
        # Replace multiple newlines with a double newline
        text = re.sub(r'\n{3,}', '\n\n', text)
        
        return text.strip()
