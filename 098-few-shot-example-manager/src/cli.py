import click
from typing import List
from dotenv import load_dotenv

from src.models import Example
from src.db import Database
from src.engine import EmbeddingEngine, ExampleSelector
from src.llm import LLMClient

load_dotenv()


@click.group()
def cli():
    pass


@cli.command()
@click.argument("input_text")
@click.argument("output_text")
@click.option("--tag", "-t", multiple=True, help="Tags for the example")
def add(input_text: str, output_text: str, tag: List[str]):
    """Add a new few-shot example."""
    db = Database()
    engine = EmbeddingEngine()

    embedding = engine.encode(input_text)

    example = Example(
        input_text=input_text,
        output_text=output_text,
        tags=list(tag),
        embedding=embedding,
    )

    example_id = db.add_example(example)
    click.echo(f"Added example with ID: {example_id}")


@cli.command()
@click.argument("example_id", type=int)
@click.argument("score", type=float)
def rate(example_id: int, score: float):
    """Update the score of an example."""
    db = Database()
    db.update_score(example_id, score)
    click.echo(f"Updated score for example {example_id} to {score}")


@cli.command("list")
@click.option("--tag", "-t", help="Filter by tag")
def list_examples(tag: str):
    """List all examples, optionally filtered by tag."""
    db = Database()
    if tag:
        examples = db.get_examples_by_tag(tag)
    else:
        examples = db.get_all_examples()

    for ex in examples:
        click.echo(
            f"ID: {ex.id} | Input: {ex.input_text[:30]}... | Tags: {ex.tags} | Score: {ex.score}"
        )


@cli.command()
@click.argument("query")
@click.option("--k", default=3, help="Number of examples to retrieve")
@click.option("--tag", "-t", help="Filter by tag before search")
def search(query: str, k: int, tag: str):
    """Search for relevant examples."""
    db = Database()
    engine = EmbeddingEngine()
    selector = ExampleSelector(engine)

    if tag:
        examples = db.get_examples_by_tag(tag)
    else:
        examples = db.get_all_examples()

    best_examples = selector.select_best_examples(query, examples, k=k)

    for ex in best_examples:
        click.echo(f"ID: {ex.id} | Score: {ex.score}")
        click.echo(f"Input: {ex.input_text}")
        click.echo(f"Output: {ex.output_text}")
        click.echo("-" * 20)


@cli.command()
@click.argument("prompt")
@click.option("--k", default=3, help="Number of examples to retrieve")
@click.option(
    "--model", default="claude-3-haiku-20240307", help="Anthropic model to use"
)
def generate(prompt: str, k: int, model: str):
    """Generate a response using few-shot examples."""
    db = Database()
    engine = EmbeddingEngine()
    selector = ExampleSelector(engine)
    client = LLMClient()

    examples = db.get_all_examples()
    best_examples = selector.select_best_examples(prompt, examples, k=k)

    click.echo(f"Selected {len(best_examples)} examples for context.")

    try:
        response = client.generate_completion(prompt, best_examples, model=model)
        click.echo("\n--- Response ---")
        click.echo(response)
    except Exception as e:
        click.echo(f"Error: {e}", err=True)


if __name__ == "__main__":
    cli()
