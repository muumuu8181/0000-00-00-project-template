import logging
import aiohttp
from aiohttp import web
from typing import Dict

from .balancer import LoadBalancer
from .config import LoadBalancerConfig

logger = logging.getLogger(__name__)

HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
}


def clean_headers(headers: Dict[str, str]) -> Dict[str, str]:
    """Remove hop-by-hop headers."""
    return {k: v for k, v in headers.items() if k.lower() not in HOP_BY_HOP_HEADERS}


async def handle_request(request: web.Request) -> web.StreamResponse:
    balancer: LoadBalancer = request.app["balancer"]
    backend = balancer.get_next_backend()

    if not backend:
        logger.error("No healthy backends available")
        return web.Response(status=503, text="Service Unavailable: No healthy backends")

    target_url = backend.url.rstrip("/") + request.path
    if request.query_string:
        target_url += "?" + request.query_string

    logger.info(f"Forwarding request to {target_url}")

    backend.increment_connections()
    try:
        session: aiohttp.ClientSession = request.app["client_session"]

        # Filter headers
        headers = clean_headers(dict(request.headers))

        # Forward request
        async with session.request(
            method=request.method,
            url=target_url,
            headers=headers,
            data=request.content,  # Stream request body
            allow_redirects=False,
        ) as resp:
            # Create response
            proxy_resp = web.StreamResponse(status=resp.status, reason=resp.reason)

            # Copy headers from backend response
            for k, v in resp.headers.items():
                if k.lower() not in HOP_BY_HOP_HEADERS:
                    proxy_resp.headers[k] = v

            await proxy_resp.prepare(request)

            async for chunk in resp.content.iter_chunked(1024):
                await proxy_resp.write(chunk)

            await proxy_resp.write_eof()
            return proxy_resp

    except Exception as e:
        logger.error(f"Error forwarding request to {backend.url}: {e}")
        return web.Response(status=502, text=f"Bad Gateway: {e}")
    finally:
        backend.decrement_connections()


async def start_balancer(app: web.Application) -> None:
    balancer: LoadBalancer = app["balancer"]
    await balancer.start()
    app["client_session"] = aiohttp.ClientSession()


async def stop_balancer(app: web.Application) -> None:
    balancer: LoadBalancer = app["balancer"]
    await balancer.stop()
    if "client_session" in app:
        await app["client_session"].close()


def create_app(config: LoadBalancerConfig) -> web.Application:
    balancer = LoadBalancer(config)
    app = web.Application()
    app["balancer"] = balancer
    app.on_startup.append(start_balancer)
    app.on_cleanup.append(stop_balancer)

    # Catch-all route
    app.router.add_route("*", "/{path_info:.*}", handle_request)

    return app
