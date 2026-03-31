/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Jira Domain - e.g., your-company.atlassian.net */
  "domain": string,
  /** Email - For Basic Auth */
  "email"?: string,
  /** API Token - For Basic Auth */
  "apiToken"?: string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `search-issues` command */
  export type SearchIssues = ExtensionPreferences & {}
  /** Preferences accessible in the `my-issues` command */
  export type MyIssues = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `search-issues` command */
  export type SearchIssues = {}
  /** Arguments passed to the `my-issues` command */
  export type MyIssues = {}
}
