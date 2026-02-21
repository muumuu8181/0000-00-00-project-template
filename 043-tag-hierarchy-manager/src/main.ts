import { Plugin, WorkspaceLeaf, ItemView } from 'obsidian';
import { TagHierarchyView } from './ui/TagHierarchyView';
import { ObsidianTagService } from './ObsidianTagService';
import React from 'react';
import { createRoot, Root } from 'react-dom/client';

const VIEW_TYPE_TAG_HIERARCHY = 'tag-hierarchy-view';

export default class TagHierarchyManagerPlugin extends Plugin {
  async onload() {
    this.registerView(
      VIEW_TYPE_TAG_HIERARCHY,
      (leaf) => new TagHierarchyViewLeaf(leaf, this)
    );

    this.addRibbonIcon('tag', 'Tag Hierarchy', () => {
      this.activateView();
    });

    this.addCommand({
      id: 'open-tag-hierarchy-view',
      name: 'Open Tag Hierarchy View',
      callback: () => {
        this.activateView();
      }
    });
  }

  async activateView() {
    const { workspace } = this.app;

    let leaf: WorkspaceLeaf | null = null;
    const leaves = workspace.getLeavesOfType(VIEW_TYPE_TAG_HIERARCHY);

    if (leaves.length > 0) {
      leaf = leaves[0];
    } else {
      const rightLeaf = workspace.getRightLeaf(false);
      if (rightLeaf) {
        leaf = rightLeaf;
        await leaf.setViewState({ type: VIEW_TYPE_TAG_HIERARCHY, active: true });
      }
    }

    if (leaf) {
      workspace.revealLeaf(leaf);
    }
  }
}

class TagHierarchyViewLeaf extends ItemView {
  service: ObsidianTagService;
  root: Root | null = null;
  plugin: TagHierarchyManagerPlugin;

  constructor(leaf: WorkspaceLeaf, plugin: TagHierarchyManagerPlugin) {
    super(leaf);
    this.plugin = plugin;
    this.service = new ObsidianTagService(plugin.app);
  }

  getViewType() {
    return VIEW_TYPE_TAG_HIERARCHY;
  }

  getDisplayText() {
    return 'Tag Hierarchy';
  }

  async onOpen() {
    const container = this.containerEl.children[1];
    container.empty();
    const reactRoot = container.createDiv();
    this.root = createRoot(reactRoot);
    this.root.render(React.createElement(TagHierarchyView, { service: this.service }));
  }

  async onClose() {
    if (this.root) {
      this.root.unmount();
    }
  }
}
