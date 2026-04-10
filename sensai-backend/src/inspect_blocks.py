import asyncio
import json
from api.db.utils import execute_db_operation

async def main():
    res = await execute_db_operation("SELECT blocks FROM tasks WHERE id = 11", fetch_one=True)
    if res and res[0]:
        blocks = json.loads(res[0])
        print(json.dumps(blocks, indent=2))

asyncio.run(main())
