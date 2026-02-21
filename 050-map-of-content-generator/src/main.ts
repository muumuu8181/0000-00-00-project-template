import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { GraphEngine } from './core/graph';
import { MarkdownParser } from './core/parser';
import { MocGenerator } from './core/generator';
import { Note } from './types';

// Load environment variables
dotenv.config();

// Helper function to recursively scan a directory for markdown files
function scanDirectory(dir: string, graph: GraphEngine) {
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDirectory(fullPath, graph);
    } else if (file.endsWith('.md')) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      const id = path.parse(file).name;
      const links = MarkdownParser.extractLinks(content);
      const tags = MarkdownParser.extractTags(content);

      const note: Note = {
        id,
        content,
        filepath: fullPath,
        tags,
        links,
        backlinks: [] // Computed later
      };
      graph.addNote(note);
    }
  }
}

async function main() {
  const graph = new GraphEngine();
  // Use environment variable or default to './example_vault'
  const vaultPath = process.env.VAULT_PATH || './example_vault';
  const mocOutputPath = process.env.MOC_OUTPUT_PATH || './MOC.md';

  console.log(`Scanning vault at: ${vaultPath}`);

  if (fs.existsSync(vaultPath)) {
    scanDirectory(vaultPath, graph);
  } else {
    console.log("Vault path not found or empty. Using mock data for demonstration.");

    // Create simple mock graph: A -> B -> C -> A (Triangle), and D -> E (Isolated Pair)
    const mockNotes: Note[] = [
      { id: 'Note A', content: 'See [[Note B]]', filepath: 'A.md', tags: [], links: ['Note B'], backlinks: [] },
      { id: 'Note B', content: 'See [[Note C]]', filepath: 'B.md', tags: [], links: ['Note C'], backlinks: [] },
      { id: 'Note C', content: 'See [[Note A]]', filepath: 'C.md', tags: [], links: ['Note A'], backlinks: [] },
      { id: 'Note D', content: 'See [[Note E]]', filepath: 'D.md', tags: [], links: ['Note E'], backlinks: [] },
      { id: 'Note E', content: 'See [[Note D]]', filepath: 'E.md', tags: [], links: ['Note D'], backlinks: [] },
    ];

    mockNotes.forEach(n => graph.addNote(n));
  }

  // Step 1: Compute Backlinks
  console.log("Computing backlinks...");
  graph.computeBacklinks();

  // Step 2: Identify Clusters
  console.log("Identifying clusters...");
  const clusters = graph.getConnectedComponents();
  console.log(`Found ${clusters.length} clusters.`);

  // Prepare output file
  const outputDir = path.dirname(mocOutputPath);
  if (outputDir && !fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
  }

  // Clear file initially
  fs.writeFileSync(mocOutputPath, '', 'utf-8');

  // Step 3: Generate MOCs and Write
  for (const cluster of clusters) {
    console.log(`\n=== Generating MOC for Cluster: ${cluster.id} ===`);
    if (cluster.centerNodeId) {
        console.log(`Center Node Identified: ${cluster.centerNodeId}`);
    }
    const moc = MocGenerator.generate(cluster, graph);
    console.log(moc);
    console.log('==============================================\n');

    // Write to file
    fs.appendFileSync(mocOutputPath, moc + '\n---\n\n', 'utf-8');
  }

  console.log(`MOCs written to ${mocOutputPath}`);
}

if (require.main === module) {
  main().catch(console.error);
}
