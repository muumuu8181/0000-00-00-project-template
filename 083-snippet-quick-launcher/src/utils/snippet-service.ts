import defaultSnippets from "../../assets/default-snippets.json";
import { Snippet } from "../types";

export class SnippetService {
  private snippets: Snippet[] = [];

  constructor(initialSnippets?: Snippet[]) {
    this.snippets =
      initialSnippets || (defaultSnippets as unknown as Snippet[]);
  }

  getAll(): Snippet[] {
    return this.snippets;
  }

  search(query: string): Snippet[] {
    if (!query) return this.snippets;
    const lowerQuery = query.toLowerCase();
    return this.snippets.filter(
      (snippet) =>
        snippet.title.toLowerCase().includes(lowerQuery) ||
        snippet.content.toLowerCase().includes(lowerQuery) ||
        (snippet.description &&
          snippet.description.toLowerCase().includes(lowerQuery)) ||
        (snippet.tags &&
          snippet.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))),
    );
  }

  getById(id: string): Snippet | undefined {
    return this.snippets.find((s) => s.id === id);
  }
}
