import { Cluster } from "../types";
import { GraphEngine } from "./graph";

export class MocGenerator {
  /**
   * Generates a Markdown Map of Content for a given cluster.
   * @param cluster The cluster to generate MOC for.
   * @param graph The graph engine to retrieve note details.
   */
  static generate(cluster: Cluster, graph: GraphEngine): string {
    const centerId = cluster.centerNodeId;
    const title = centerId ? centerId : `Cluster ${cluster.id}`;

    let content = `# Map of Content: ${title}\n\n`;

    if (centerId) {
      content += `## Central Topic\n\n[[${centerId}]]\n\n`;
    }

    content += `## Related Notes\n\n`;

    // Sort nodes alphabetically for consistent output
    const sortedNodes = [...cluster.nodes].sort((a, b) => a.localeCompare(b));

    for (const nodeId of sortedNodes) {
      // Skip the center node in the list if it's already highlighted
      if (nodeId === centerId) continue;

      const note = graph.getNote(nodeId);
      if (note) {
        content += `- [[${note.id}]]\n`;
      }
    }

    return content;
  }
}
