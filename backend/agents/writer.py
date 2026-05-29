import os
import aiofiles


async def write_files(session_id: str, files: dict[str, str]) -> str:
    """Write all generated files to generated_apps/<session_id>/"""
    base = os.path.join(os.path.dirname(__file__), "..", "..", "generated_apps", session_id)
    base = os.path.normpath(base)
    os.makedirs(base, exist_ok=True)

    for rel_path, content in files.items():
        full_path = os.path.join(base, rel_path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        async with aiofiles.open(full_path, "w", encoding="utf-8") as f:
            await f.write(content)

    return base
