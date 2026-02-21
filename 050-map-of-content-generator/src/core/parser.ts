export class MarkdownParser {
  /**
   * Extracts WikiLinks from markdown content.
   * Handles [[Link]] and [[Link|Alias]].
   * Returns an array of link targets (Note IDs).
   */
  static extractLinks(content: string): string[] {
    const regex = /\[\[([^\]]+)\]\]/g;
    const links: Set<string> = new Set();
    let match;

    while ((match = regex.exec(content)) !== null) {
      let linkRaw = match[1];

      // Handle Alias: [[Target|Alias]] -> Target
      if (linkRaw.includes("|")) {
        linkRaw = linkRaw.split("|")[0];
      }

      // Handle Header links: [[Target#Header]] -> Target
      if (linkRaw.includes("#")) {
        linkRaw = linkRaw.split("#")[0];
      }

      const cleanLink = linkRaw.trim();
      if (cleanLink.length > 0) {
        links.add(cleanLink);
      }
    }

    return Array.from(links);
  }

  /**
   * Extracts tags from markdown content.
   * Matches #tag format.
   */
  static extractTags(content: string): string[] {
    // Simple regex for tags. Obsidian tags can contain letter, number, underscore, hyphen, forward slash.
    // They must not be purely numeric.
    const regex = /(?<=^|\s)#([a-zA-Z0-9_\-/]+)/g;
    const tags: Set<string> = new Set();
    let match;

    while ((match = regex.exec(content)) !== null) {
      const tag = match[1];
      // Filter out pure numbers if needed, strictly Obsidian allows #123 if it's not a color hex code in some contexts?
      // Actually Obsidian docs say: "Tags must contain at least one non-numeric character."
      // For simplicity, we capture everything that matches the pattern.
      tags.add(tag);
    }

    return Array.from(tags);
  }
}
