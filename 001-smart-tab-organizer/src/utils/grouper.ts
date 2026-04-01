export interface Tab {
  id?: number;
  url?: string;
  [key: string]: unknown;
}

export const groupTabsByDomain = (tabs: Tab[]): Record<string, number[]> => {
  const groups: Record<string, number[]> = {};

  tabs.forEach((tab) => {
    if (!tab.url) return;

    try {
      const url = new URL(tab.url);
      let domain = url.hostname;

      // Clean up common subdomains like 'www.'
      if (domain.startsWith("www.")) {
        domain = domain.substring(4);
      }

      // Handle special protocols
      if (url.protocol === "chrome:") {
        domain = "chrome";
      } else if (url.protocol === "about:") { // URL api handles about:blank hostname as empty string usually or null?
        // For about:blank, hostname is empty string. protocol is about:
        domain = "about";
      } else if (url.protocol === "file:") {
        domain = "local file";
      }

      // If hostname is empty but protocol is set (e.g. strict about:blank)
      if (!domain && url.protocol) {
         if (url.protocol === "about:") domain = "about";
      }

      if (domain) {
        if (!groups[domain]) {
          groups[domain] = [];
        }
        if (tab.id !== undefined) {
          groups[domain].push(tab.id);
        }
      }
    } catch (e) {
      // Invalid URL, ignore
    }
  });

  return groups;
};
