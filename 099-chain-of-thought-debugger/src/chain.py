from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_community.llms import FakeListLLM
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableLambda, Runnable
from pydantic import SecretStr
from operator import itemgetter
import os


def fake_search(query: str):
    """A fake search tool."""
    return f"Results for {query}: [Python is great, LangChain is useful]"


def get_chain(api_key: str | None = None):
    # Use environment variable if provided argument is None
    if not api_key:
        api_key = os.getenv("OPENAI_API_KEY")

    if api_key and api_key.startswith("sk-") and api_key != "sk-placeholder":
        llm = ChatOpenAI(api_key=SecretStr(api_key), model="gpt-3.5-turbo")
    else:
        # Fake responses for the chain flow
        llm = FakeListLLM(
            responses=[
                "python async programming",  # Response to "what to search"
                "Python async programming enables concurrent execution...",  # Response to final answer
            ]
        )

    # Step 1: Decide what to search
    prompt1 = ChatPromptTemplate.from_template(
        "What is the best search query to find out about: {question}"
    )
    step1 = prompt1 | llm | StrOutputParser()

    # Step 2: Execute search (Simulated Tool)
    step2 = RunnableLambda(fake_search).with_config(run_name="SearchTool")

    # Step 3: Answer based on results
    prompt2 = ChatPromptTemplate.from_template(
        "Based on the search results '{results}', answer the question: {question}"
    )

    # Construct the chain
    chain: Runnable = (
        {"results": step1 | step2, "question": itemgetter("question")}
        | prompt2
        | llm
        | StrOutputParser()
    )

    return chain
