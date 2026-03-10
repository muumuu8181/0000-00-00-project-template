import { Plugin, TFile } from 'obsidian';
import { SmartLinkSuggesterSettingTab, DEFAULT_SETTINGS, SmartLinkSuggesterSettings } from './settings';
import { LinkSuggester } from './ui/LinkSuggester';
import { TfIdf } from './logic/TfIdf';
import { Graph } from './logic/Graph';
import { Similarity } from './logic/Similarity';
import { SimpleTokenizer } from './logic/Tokenizer';
import { Recommendation } from './types';

export default class SmartLinkSuggesterPlugin extends Plugin {
  settings: SmartLinkSuggesterSettings;
  tfidf: TfIdf;
  graph: Graph;
  tokenizer: SimpleTokenizer;

  async onload() {
    await this.loadSettings();

    this.tokenizer = new SimpleTokenizer();
    this.tfidf = new TfIdf(this.tokenizer);
    this.graph = new Graph();

    this.addSettingTab(new SmartLinkSuggesterSettingTab(this.app, this));

    this.registerEditorSuggest(new LinkSuggester(this.app, this));

    this.app.workspace.onLayoutReady(() => {
      return this.indexVault();
    });

    this.registerEvent(
      this.app.vault.on('modify', async (file) => {
        if (file instanceof TFile && file.extension === 'md') {
          await this.updateFileIndex(file);
        }
      })
    );

    this.registerEvent(
      this.app.vault.on('create', async (file) => {
        if (file instanceof TFile && file.extension === 'md') {
          await this.updateFileIndex(file);
        }
      })
    );

    this.registerEvent(
      this.app.vault.on('delete', (file) => {
        if (file instanceof TFile && file.extension === 'md') {
          this.tfidf.removeDocument(file.path);
          // Graph removal is harder without full rebuild or keeping track of links
        }
      })
    );
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  async indexVault() {
    const files = this.app.vault.getMarkdownFiles();
    for (const file of files) {
      await this.updateFileIndex(file);
    }
  }

  async updateFileIndex(file: TFile) {
    try {
      const content = await this.app.vault.read(file);
      this.tfidf.addDocument(file.path, content);

      // Update graph using MetadataCache
      // We need to wait for cache to be ready or just use what's available
      const cache = this.app.metadataCache.getFileCache(file);
      if (cache && cache.links) {
        for (const link of cache.links) {
          const targetFile = this.app.metadataCache.getFirstLinkpathDest(link.link, file.path);
          if (targetFile) {
            this.graph.addLink(file.path, targetFile.path);
          }
        }
      }
    } catch (e) {
      console.error(`Failed to index file ${file.path}:`, e);
    }
  }

  async getRecommendations(query: string, currentFile: TFile): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];
    const files = this.app.vault.getMarkdownFiles();

    // Get current file vector for context
    // We re-read content because it might have changed since last index (typing)
    // Actually, we should use the content from editor, but for now use indexed content
    // Optimally: update index with current editor content before suggesting?
    // That might be too slow. Let's use the last indexed state + query.

    const currentVector = this.tfidf.getDocumentVector(currentFile.path);

    for (const file of files) {
      if (file.path === currentFile.path) continue;

      // Filter by query if present (fuzzy match on path)
      if (query && !file.path.toLowerCase().includes(query.toLowerCase())) {
        continue;
      }

      const targetVector = this.tfidf.getDocumentVector(file.path);
      if (!targetVector) continue;

      let score = 0;
      let reason = '';

      // 1. Semantic Similarity
      let sim = 0;
      if (currentVector) {
        sim = Similarity.cosine(currentVector, targetVector);
      }

      // 2. Graph Proximity
      // Distance: 1 = direct link. 2 = friend of friend.
      // Score boost: 1/dist?
      // Or checking if linked.
      const dist = this.graph.getDistance(currentFile.path, file.path);
      let graphScore = 0;
      if (dist > 0) {
        graphScore = 1 / dist;
        reason += `Graph dist: ${dist}. `;
      }

      // Final Score Calculation
      // If query is empty, we rely heavily on similarity and graph.
      // If query matches, that's a hard filter, then sort by score.

      score = (sim * 0.7) + (graphScore * 0.3);

      if (score >= this.settings.minScore) {
        recommendations.push({
          path: file.path,
          score,
          reason: reason + `Similarity: ${(sim*100).toFixed(0)}%`
        });
      }
    }

    // Sort by score descending
    return recommendations.sort((a, b) => b.score - a.score).slice(0, 10);
  }
}
