/**
 * Types and interfaces for agent-interaction-visualizer
 */

export interface Interaction {
  id: string;
  timestamp: string;
  source: string;
  target: string;
  type: "call" | "response" | "event" | "error";
  metadata?: Record<string, any>;
  duration?: number;
}

export interface Node {
  id: string;
  label: string;
  type: "agent" | "tool" | "human" | "unknown";
  metadata?: Record<string, any>;
}

export interface Edge {
  source: string;
  target: string;
  type: string;
  weight: number;
  lastTimestamp: string;
  metadata?: Record<string, any>;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface VisualizerOptions {
  theme?: "light" | "dark" | "forest" | "neutral";
  direction?: "TB" | "BT" | "LR" | "RL";
  includeMetadata?: boolean;
}
