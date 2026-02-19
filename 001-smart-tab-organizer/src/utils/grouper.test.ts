import { describe, it, expect } from "vitest";
import { groupTabsByDomain, type Tab } from "./grouper";

describe("groupTabsByDomain", () => {
  it("should group tabs by domain", () => {
    const tabs: Tab[] = [
      { id: 1, url: "https://www.google.com/search?q=test" },
      { id: 2, url: "https://github.com/plasmo-corp/plasmo" },
      { id: 3, url: "https://www.google.com/mail" },
      { id: 4, url: "https://github.com/issues" },
      { id: 5, url: "http://localhost:3000" },
    ];

    const groups = groupTabsByDomain(tabs);

    expect(groups).toEqual({
      "google.com": [1, 3],
      "github.com": [2, 4],
      "localhost": [5],
    });
  });

  it("should handle special protocols", () => {
    const tabs: Tab[] = [
      { id: 6, url: "chrome://extensions" },
      { id: 7, url: "about:blank" },
    ];

    const groups = groupTabsByDomain(tabs);

    expect(groups).toEqual({
      "chrome": [6],
      "about": [7],
    });
  });

  it("should ignore tabs without URLs", () => {
    const tabs: Tab[] = [
      { id: 8, url: "" },
      { id: 9 }, // undefined url
    ];

    const groups = groupTabsByDomain(tabs);

    expect(groups).toEqual({});
  });
});
