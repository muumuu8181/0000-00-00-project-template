import argparse
import json

from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from .db import db
from .evaluator import Evaluator
from .models import DEFAULT_RUBRIC, EvaluationRequest, EvaluationResult

console = Console()


def print_result(result: EvaluationResult) -> None:
    console.print(Panel(f"[bold blue]Evaluation ID: {result.id or 'N/A'}[/bold blue]"))
    console.print(f"[bold]Input:[/bold] {result.request.input_text}")
    console.print(f"[bold]Response:[/bold] {result.request.response_text}")
    console.print(f"[bold]Model:[/bold] {result.request.model_name}")
    console.print(f"[bold]Overall Score:[/bold] [green]{result.overall_score}/5.0[/green]")

    table = Table(title="Detailed Scores")
    table.add_column("Criteria", style="cyan")
    table.add_column("Score", style="magenta")
    table.add_column("Reasoning", style="green")

    for score in result.scores:
        table.add_row(score.criteria, str(score.score), score.reasoning)

    console.print(table)
    console.print("-" * 40)


def cmd_evaluate(args: argparse.Namespace) -> None:
    try:
        evaluator = Evaluator()
    except Exception:
        console.print("[red]Error: ANTHROPIC_API_KEY not set.[/red]")
        return

    request = EvaluationRequest(
        input_text=args.input, response_text=args.response, model_name=args.model, rubric=DEFAULT_RUBRIC
    )

    with console.status("[bold green]Evaluating...[/bold green]"):
        try:
            result = evaluator.evaluate(request)
            eval_id = db.add_evaluation(result)
            result.id = eval_id
            print_result(result)
        except Exception as e:
            console.print(f"[red]Evaluation failed: {e}[/red]")


def cmd_history(args: argparse.Namespace) -> None:
    results = db.get_evaluations(limit=args.limit)
    if not results:
        console.print("[yellow]No history found.[/yellow]")
        return

    table = Table(title="Evaluation History")
    table.add_column("ID", style="cyan", justify="right")
    table.add_column("Date", style="blue")
    table.add_column("Model", style="magenta")
    table.add_column("Score", style="green")
    table.add_column("Input Preview", style="white")

    for res in results:
        preview = res.request.input_text[:50] + "..." if len(res.request.input_text) > 50 else res.request.input_text
        table.add_row(
            str(res.id),
            res.timestamp.strftime("%Y-%m-%d %H:%M"),
            str(res.request.model_name),
            str(res.overall_score),
            preview,
        )

    console.print(table)


def cmd_batch(args: argparse.Namespace) -> None:
    try:
        with open(args.file) as f:
            data = json.load(f)
    except Exception as e:
        console.print(f"[red]Error reading file: {e}[/red]")
        return

    if not isinstance(data, list):
        console.print("[red]Error: Input file must be a JSON list.[/red]")
        return

    try:
        evaluator = Evaluator()
    except Exception:
        console.print("[red]Error: ANTHROPIC_API_KEY not set.[/red]")
        return

    console.print(f"[bold]Starting batch evaluation of {len(data)} items...[/bold]")

    table = Table(title="Batch Results")
    table.add_column("ID", style="cyan")
    table.add_column("Model", style="magenta")
    table.add_column("Score", style="green")

    for item in data:
        input_text = item.get("input") or item.get("input_text")
        response_text = item.get("response") or item.get("response_text")
        model_name = item.get("model") or item.get("model_name") or "unknown"

        if not input_text or not response_text:
            console.print("[yellow]Skipping item: missing input or response[/yellow]")
            continue

        req = EvaluationRequest(
            input_text=input_text,
            response_text=response_text,
            model_name=model_name,
            rubric=DEFAULT_RUBRIC,
        )

        try:
            result = evaluator.evaluate(req)
            eval_id = db.add_evaluation(result)
            table.add_row(str(eval_id), model_name, str(result.overall_score))
        except Exception as e:
            console.print(f"[red]Failed to evaluate item: {e}[/red]")

    console.print(table)


def main() -> None:
    parser = argparse.ArgumentParser(description="LLM Response Evaluator CLI")
    subparsers = parser.add_subparsers(dest="command", help="Command to run")

    # evaluate
    parser_eval = subparsers.add_parser("evaluate", help="Evaluate a single response")
    parser_eval.add_argument("input", help="The input prompt")
    parser_eval.add_argument("response", help="The response to evaluate")
    parser_eval.add_argument("--model", default="unknown", help="Name of the model being evaluated")

    # batch
    parser_batch = subparsers.add_parser("batch", help="Run batch evaluation from JSON file")
    parser_batch.add_argument("file", help="Path to JSON file containing list of inputs and responses")

    # history
    parser_hist = subparsers.add_parser("history", help="Show evaluation history")
    parser_hist.add_argument("--limit", type=int, default=10, help="Number of entries to show")

    args = parser.parse_args()

    if args.command == "evaluate":
        cmd_evaluate(args)
    elif args.command == "batch":
        cmd_batch(args)
    elif args.command == "history":
        cmd_history(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
