import asyncio
import json
from api.db.utils import execute_db_operation

async def main():
    print("Checking Tasks:")
    res = await execute_db_operation("SELECT id, title, type, status, blocks FROM tasks ORDER BY id DESC LIMIT 5", fetch_all=True)
    for r in res:
        blocks_data = r[4]
        blocks_len = "0"
        if blocks_data:
            try:
                b = json.loads(blocks_data)
                blocks_len = str(len(b))
            except Exception as e:
                blocks_len = f"INVALID JSON: {e}"
        print(f"Task ID: {r[0]}, Title: {r[1]}, Type: {r[2]}, Status: {r[3]}, Blocks Array Size: {blocks_len}")
        if blocks_len != "0" and "INVALID JSON" not in blocks_len:
           print(f"First block type: {json.loads(blocks_data)[0].get('type', 'Unknown')}")

asyncio.run(main())
