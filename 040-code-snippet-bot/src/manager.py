import datetime

from src.database import Database, Snippet

MAX_RATING = 5


class SnippetManager:
    def __init__(self, db: Database) -> None:
        self.db = db

    async def add_snippet(
        self, code: str, language: str, title: str, author_id: int
    ) -> int:
        query = (
            "INSERT INTO snippets (code, language, title, author_id, created_at) "
            "VALUES (?, ?, ?, ?, ?)"
        )
        result = await self.db.execute(
            query, (code, language, title, author_id, datetime.datetime.now())
        )
        return int(result)

    async def get_snippet(self, snippet_id: int) -> Snippet | None:
        query = "SELECT * FROM snippets WHERE id = ?"
        row = await self.db.fetch_one(query, (snippet_id,))
        if not row:
            return None
        return Snippet(
            id=row["id"],
            code=row["code"],
            language=row["language"],
            title=row["title"],
            author_id=row["author_id"],
            created_at=row["created_at"],
            rating_sum=row["rating_sum"],
            rating_count=row["rating_count"],
            parent_id=row["parent_id"],
        )

    async def search_snippets(self, query: str) -> list[Snippet]:
        sql = (
            "SELECT DISTINCT s.* FROM snippets s "
            "LEFT JOIN tags t ON s.id = t.snippet_id "
            "WHERE s.title LIKE ? OR s.code LIKE ? OR t.tag LIKE ?"
        )
        rows = await self.db.fetch_all(sql, (f"%{query}%", f"%{query}%", f"%{query}%"))
        results = []
        for row in rows:
            results.append(
                Snippet(
                    id=row["id"],
                    code=row["code"],
                    language=row["language"],
                    title=row["title"],
                    author_id=row["author_id"],
                    created_at=row["created_at"],
                    rating_sum=row["rating_sum"],
                    rating_count=row["rating_count"],
                    parent_id=row["parent_id"],
                )
            )
        return results

    async def fork_snippet(self, original_id: int, new_author_id: int) -> int | None:
        original = await self.get_snippet(original_id)
        if not original:
            return None

        query = (
            "INSERT INTO snippets "
            "(code, language, title, author_id, created_at, parent_id) "
            "VALUES (?, ?, ?, ?, ?, ?)"
        )
        return await self.db.execute(
            query,
            (
                original.code,
                original.language,
                f"Fork of {original.title}",
                new_author_id,
                datetime.datetime.now(),
                original_id,
            ),
        )

    async def rate_snippet(self, snippet_id: int, score: int) -> bool:
        if not (1 <= score <= MAX_RATING):
            return False

        snippet = await self.get_snippet(snippet_id)
        if not snippet:
            return False

        query = (
            "UPDATE snippets SET rating_sum = rating_sum + ?, "
            "rating_count = rating_count + 1 WHERE id = ?"
        )
        await self.db.execute(query, (score, snippet_id))
        return True

    async def add_tag(self, snippet_id: int, tag: str) -> bool:
        snippet = await self.get_snippet(snippet_id)
        if not snippet:
            return False

        existing = await self.db.fetch_one(
            "SELECT 1 FROM tags WHERE snippet_id = ? AND tag = ?", (snippet_id, tag)
        )
        if existing:
            return True

        await self.db.execute(
            "INSERT INTO tags (snippet_id, tag) VALUES (?, ?)", (snippet_id, tag)
        )
        return True

    async def get_tags(self, snippet_id: int) -> list[str]:
        rows = await self.db.fetch_all(
            "SELECT tag FROM tags WHERE snippet_id = ?", (snippet_id,)
        )
        return [row["tag"] for row in rows]
