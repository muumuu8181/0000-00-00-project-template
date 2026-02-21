export interface Note {
  id: string; // The unique identifier for the note (typically the filename without extension)
  content: string;
  filepath: string;
  tags: string[];
  links: string[]; // List of Note IDs this note links to (outgoing)
  backlinks: string[]; // List of Note IDs that link to this note (incoming)
}

export interface Link {
  source: string; // Source Note ID
  target: string; // Target Note ID
}

export type ClusterType = "component" | "star" | "path";

export interface Cluster {
  id: string;
  centerNodeId?: string; // If it's a star cluster or has a central topic
  nodes: string[]; // List of Note IDs in this cluster
  type: ClusterType;
}

export interface Graph {
  notes: Map<string, Note>;
  edges: Link[];
}
