class ChunkingService:
    @staticmethod
    def chunk_text(text: str, max_chars: int = 1500) -> list[str]:
        """
        Splits text into chunks of `max_chars`, respecting sentence boundaries
        to preserve context for the LLM.
        """
        if not text:
            return []

        # Split by periods, question marks, and exclamation points
        paragraphs = [p for p in text.split('\n\n') if p.strip()]
        chunks = []
        current_chunk = ""

        for paragraph in paragraphs:
            # If a single paragraph is too large, roughly split it by sentences
            if len(paragraph) > max_chars:
                sentences = paragraph.replace('. ', '.[SPLIT]').replace('? ', '?[SPLIT]').replace('! ', '![SPLIT]').split('[SPLIT]')
                for sentence in sentences:
                    if len(current_chunk) + len(sentence) <= max_chars:
                        current_chunk += sentence + " "
                    else:
                        if current_chunk:
                            chunks.append(current_chunk.strip())
                        # If a single sentence is still larger than max_chars, split arbitrarily
                        if len(sentence) > max_chars:
                            sub_sentences = [sentence[i:i+max_chars] for i in range(0, len(sentence), max_chars)]
                            for sub in sub_sentences[:-1]:
                                chunks.append(sub.strip())
                            current_chunk = sub_sentences[-1] + " "
                        else:
                            current_chunk = sentence + " "
            else:
                if len(current_chunk) + len(paragraph) <= max_chars:
                    current_chunk += paragraph + "\n\n"
                else:
                    if current_chunk:
                        chunks.append(current_chunk.strip())
                    current_chunk = paragraph + "\n\n"

        if current_chunk.strip():
            chunks.append(current_chunk.strip())

        return chunks
