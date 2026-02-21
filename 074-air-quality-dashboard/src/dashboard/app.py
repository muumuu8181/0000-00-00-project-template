import aiohttp_jinja2
import jinja2
from aiohttp import web
import os
from src.core.aggregator import DataAggregator, MockSensorSource
from src.core.analyzer import HealthAnalyzer


async def handle(request):
    aggregator = request.app["aggregator"]
    analyzer = request.app["analyzer"]

    data = await aggregator.aggregate()
    recommendation = analyzer.analyze(data)
    alerts = analyzer.check_alerts(data)

    context = {"data": data, "recommendation": recommendation, "alerts": alerts}
    return aiohttp_jinja2.render_template("index.html", request, context)


def make_app():
    app = web.Application()

    aggregator = DataAggregator()
    aggregator.add_source(MockSensorSource("living_room"))
    aggregator.add_source(MockSensorSource("kitchen"))

    app["aggregator"] = aggregator
    app["analyzer"] = HealthAnalyzer()

    # Determine template path relative to this file
    template_path = os.path.join(os.path.dirname(__file__), "templates")

    # Initialize jinja2 environment
    aiohttp_jinja2.setup(app, loader=jinja2.FileSystemLoader(template_path))

    app.add_routes([web.get("/", handle)])
    return app


if __name__ == "__main__":
    web.run_app(make_app(), port=8080)
