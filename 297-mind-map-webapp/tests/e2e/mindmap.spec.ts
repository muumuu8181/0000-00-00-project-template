import { test, expect } from '@playwright/test';

test.describe('Mind Map App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the mind map with initial nodes', async ({ page }) => {
    await expect(page.getByText('Central Idea')).toBeVisible();
    await expect(page.getByText('Topic 1')).toBeVisible();
  });

  test('should add a new node', async ({ page }) => {
    // Wait for initial nodes to load
    await expect(page.getByText('Central Idea')).toBeVisible();
    await expect(page.locator('.react-flow__node')).toHaveCount(2);

    const initialNodeCount = await page.locator('.react-flow__node').count();
    await page.getByLabel('add-node').click();
    // Wait for the new node to appear in the DOM
    await expect(page.locator('.react-flow__node')).toHaveCount(initialNodeCount + 1);
    await expect(page.getByText('New Node')).toBeVisible();
  });

  test('should change node color', async ({ page }) => {
    // Click the node "Topic 1"
    await page.getByText('Topic 1').click();

    // Check if color picker appears
    const colorButton = page.getByLabel('color-#ffcccc');
    await expect(colorButton).toBeVisible();

    // Click a color
    await colorButton.click();

    // Verify style change
    const node = page.locator('.react-flow__node').filter({ hasText: 'Topic 1' });
    await expect(node).toHaveCSS('background-color', 'rgb(255, 204, 204)'); // #ffcccc
  });

  test('should connect nodes', async ({ page }) => {
    // Wait for initial load
    await expect(page.getByText('Central Idea')).toBeVisible();

    // Add a new node first to connect to
    await page.getByLabel('add-node').click();

    // We want to connect Central Idea (Source) to New Node (Target)
    const sourceNode = page.locator('.react-flow__node').filter({ hasText: 'Central Idea' });
    const targetNode = page.locator('.react-flow__node').filter({ hasText: 'New Node' }).first();

    // Use simpler selectors for handles based on position/class usually found in ReactFlow
    // Central Idea is 'input' type, so it has a handle at the bottom (source)
    const sourceHandle = sourceNode.locator('.react-flow__handle-bottom');
    // New Node is 'default' type, it has a handle at top (target)
    const targetHandle = targetNode.locator('.react-flow__handle-top');

    // Ensure handles are visible
    // Note: Handles are often invisible (opacity 0) until hovered in some themes, but default theme usually shows them.
    // However, playwright checks for visibility (opacity > 0, visibility visible).
    // Let's force hover the node to ensure handles might appear if that's the case, though standard ReactFlow shows them.
    await sourceNode.hover();
    await sourceHandle.waitFor({ state: 'attached' });

    await targetNode.hover();
    await targetHandle.waitFor({ state: 'attached' });

    // Perform Drag and Drop
    const sourceBox = await sourceHandle.boundingBox();
    const targetBox = await targetHandle.boundingBox();

    if (sourceBox && targetBox) {
        await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
        await page.mouse.down();
        await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2);
        await page.mouse.up();
    }

    // Check if edge exists. Edges are .react-flow__edge
    // Initial edges: 1. After connect: 2.
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);
  });

  test('should export json', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByLabel('export-json').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('mindmap.json');
  });

  test('should delete a node', async ({ page }) => {
      await page.getByText('Topic 1').click();
      await page.getByLabel('delete-node').click();
      await expect(page.getByText('Topic 1')).not.toBeVisible();
  });
});
