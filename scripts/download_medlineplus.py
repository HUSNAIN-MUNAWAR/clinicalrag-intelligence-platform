"""Compatibility wrapper: download the latest MedlinePlus XML."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.ingestion.source_adapters.medlineplus_adapter import MedlinePlusAdapter  # noqa: E402
from app.core.config import settings  # noqa: E402

if __name__ == "__main__":
    res = MedlinePlusAdapter().download(settings.raw_dir)
    print(
        {
            "files": [str(f) for f in res.files],
            "license": res.license,
            "notes": res.notes,
        }
    )
