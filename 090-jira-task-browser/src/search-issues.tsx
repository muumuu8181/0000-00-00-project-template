import { showToast, Toast } from "@raycast/api";
import { useEffect, useState, useCallback } from "react";
import { JiraIssue } from "./types";
import { searchIssues } from "./api/jira";
import { IssueList } from "./components/IssueList";

export default function SearchIssues() {
  const [issues, setIssues] = useState<JiraIssue[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  const performSearch = useCallback(async () => {
    if (!searchText) {
      setIssues([]);
      return;
    }
    setIsLoading(true);
    try {
      // Basic text search
      const escapedText = searchText.replace(/"/g, '\\"');
      const jql = `summary ~ "${escapedText}" OR description ~ "${escapedText}" ORDER BY updated DESC`;
      const results = await searchIssues(jql);
      setIssues(results);
    } catch (error) {
      showToast(Toast.Style.Failure, "Failed to search issues", String(error));
    } finally {
      setIsLoading(false);
    }
  }, [searchText]);

  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch();
    }, 500); // Debounce
    return () => clearTimeout(timer);
  }, [performSearch]);

  return (
    <IssueList
      issues={issues}
      isLoading={isLoading}
      onSearchChange={setSearchText}
      searchBarPlaceholder="Search issues by summary or description..."
      refresh={performSearch}
    />
  );
}
