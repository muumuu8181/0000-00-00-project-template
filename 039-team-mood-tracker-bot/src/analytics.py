import matplotlib

# Use Agg backend for non-GUI environments
matplotlib.use("Agg")
import io
from datetime import datetime
from typing import Any, List, Tuple, cast

import matplotlib.pyplot as plt


def generate_weekly_trend_image(stats: List[Tuple[str, float, int]]) -> io.BytesIO:
    """
    Generates a PNG image of the weekly mood trend.

    Args:
        stats: List of tuples (date_str, avg_score, count)

    Returns:
        BytesIO object containing the PNG image.
    """
    if not stats:
        # Create an empty plot saying "No Data"
        fig, ax = plt.subplots(figsize=(10, 6))
        ax.text(
            0.5,
            0.5,
            "No Data Available",
            horizontalalignment="center",
            verticalalignment="center",
            transform=ax.transAxes,
            fontsize=20,
        )
        ax.set_axis_off()
    else:
        # Convert date strings to datetime objects for better plotting
        dates = [datetime.strptime(s[0], "%Y-%m-%d") for s in stats]
        scores = [s[1] for s in stats]
        counts = [s[2] for s in stats]

        fig, ax = plt.subplots(figsize=(10, 6))

        # Plot line chart
        ax.plot(
            cast(List[Any], dates),
            scores,
            marker="o",
            linestyle="-",
            color="b",
            label="Avg Mood",
        )

        # Add labels
        ax.set_title("Weekly Team Mood Trend")
        ax.set_ylabel("Average Mood (1-5)")
        ax.set_xlabel("Date")
        ax.set_ylim(0, 5.5)  # Scale 1-5, but 0 gives context
        ax.grid(True, linestyle="--", alpha=0.7)

        # Annotate counts
        for i, txt in enumerate(counts):
            ax.annotate(
                f"n={txt}",
                (dates[i], scores[i]),  # type: ignore
                xytext=(0, 10),
                textcoords="offset points",
                ha="center",
                fontsize=8,
            )

        # Format date axis
        fig.autofmt_xdate()
        plt.tight_layout()

    buf = io.BytesIO()
    plt.savefig(buf, format="png")
    buf.seek(0)
    plt.close(fig)

    return buf
