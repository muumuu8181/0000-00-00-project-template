import argparse
import logging
from aiohttp import web
from .proxy import create_app
from .config import load_config


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    )

    parser = argparse.ArgumentParser(description="Simple HTTP Load Balancer")
    parser.add_argument(
        "--config",
        "-c",
        type=str,
        default="config.yaml",
        help="Path to configuration file",
    )
    args = parser.parse_args()

    try:
        config = load_config(args.config)
        app = create_app(config)
        web.run_app(app, port=config.port)
    except Exception as e:
        logging.error(f"Failed to start load balancer: {e}")


if __name__ == "__main__":
    main()
