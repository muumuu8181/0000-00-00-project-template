import { getBlockList } from './storage';

export const updateBlockRules = async (isBlocking: boolean): Promise<void> => {
  try {
    const currentRules = await chrome.declarativeNetRequest.getDynamicRules();
    const ruleIds = currentRules.map((rule) => rule.id);

    // Always clear existing rules first to avoid conflicts or stale rules
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: ruleIds,
    });

    if (isBlocking) {
      const blockList = await getBlockList();

      const rules = blockList.map((domain, index) => ({
        id: index + 1,
        priority: 1,
        action: { type: chrome.declarativeNetRequest.RuleActionType.BLOCK },
        condition: {
          urlFilter: domain,
          resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
        },
      }));

      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: rules,
      });
      console.log('Blocking rules applied for:', blockList);
    } else {
      console.log('Blocking rules removed.');
    }
  } catch (error) {
    console.error('Failed to update block rules:', error);
    // In a real app, we might want to notify the user
  }
};
