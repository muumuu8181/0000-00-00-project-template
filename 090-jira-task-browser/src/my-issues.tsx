import { showToast, Toast } from "@raycast/api";
import { useEffect, useState, useCallback } from "react";
import { JiraIssue } from "./types";
import { getAssignedIssues } from "./api/jira";
import { IssueList } from "./components/IssueList";

export default function MyIssues() {
  const [issues, setIssues] = useState<JiraIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadIssues = useCallback(async () => {
    setIsLoading(true);
    try {
      const results = await getAssignedIssues();
      setIssues(results);
    } catch (error) {
      showToast(
        Toast.Style.Failure,
        "Failed to load assigned issues",
        String(error),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  return (
    <IssueList
      issues={issues}
      isLoading={isLoading}
      searchBarPlaceholder="Filter assigned issues..."
      refresh={loadIssues}
    />
  );
}
