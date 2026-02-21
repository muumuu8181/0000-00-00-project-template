import { List } from "@raycast/api";
import { useState } from "react";
import { usePromise } from "@raycast/utils";
import { JiraClient } from "./lib/jira";
import { IssueListItem } from "./components/IssueListItem";

export default function SearchIssues() {
  const [searchText, setSearchText] = useState("");
  const client = new JiraClient();

  const { data, isLoading, mutate } = usePromise(
    async (query: string) => {
      // If empty query, search for "assignee = currentUser() ORDER BY updated DESC"
      const jql = query
        ? `text ~ "${query}" ORDER BY updated DESC`
        : `assignee = currentUser() ORDER BY updated DESC`;
      return client.searchIssues(jql);
    },
    [searchText],
  );

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search by text or JQL..."
      throttle
    >
      {data?.issues?.map((issue) => (
        <IssueListItem key={issue.id} issue={issue} mutate={mutate} />
      ))}
    </List>
  );
}
