from __future__ import annotations

import argparse
import asyncio
import logging
import os

from dotenv import load_dotenv

from app.settings import init_settings
from app.services.material_jobs import MaterialJobService

logger = logging.getLogger("uvicorn")


async def _process_once() -> bool:
    job = await MaterialJobService.process_next()
    if not job:
        return False
    logger.info("Processed job %s with status=%s", job.id, job.status.value)
    return True


async def _run_loop(poll_seconds: float) -> None:
    logger.info("Material job worker started with poll interval %.2fs", poll_seconds)
    while True:
        processed = await _process_once()
        if not processed:
            await asyncio.sleep(poll_seconds)


def main() -> None:
    load_dotenv()
    init_settings()

    parser = argparse.ArgumentParser(description="Process material generation jobs")
    parser.add_argument("--once", action="store_true", help="Processa somente um job")
    parser.add_argument(
        "--poll-seconds",
        type=float,
        default=float(os.getenv("JOB_WORKER_POLL_SECONDS", "1.5")),
        help="Intervalo de polling quando não há jobs",
    )
    args = parser.parse_args()

    logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

    if args.once:
        asyncio.run(_process_once())
        return

    asyncio.run(_run_loop(args.poll_seconds))


if __name__ == "__main__":
    main()
