import { Interaction } from "./types";
import { readFileSync, existsSync } from "fs";

export class LogParser {
  constructor() {}

  /**
   * Parses a JSON log file and extracts interactions.
   */
  public parseFile(filePath: string): Interaction[] {
    if (!existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const content = readFileSync(filePath, "utf-8");
    return this.parseString(content);
  }

  /**
   * Parses a string (JSON array or line-delimited JSON).
   */
  public parseString(content: string): Interaction[] {
    const interactions: Interaction[] = [];
    
    // Try parsing as a single JSON array
    try {
      const data = JSON.parse(content);
      if (Array.isArray(data)) {
        return data.map(item => this.mapToInteraction(item)).filter(Boolean) as Interaction[];
      }
    } catch {
      // Not a JSON array, try line-delimited JSON
    }

    const lines = content.split("\n");
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const item = JSON.parse(line);
        const interaction = this.mapToInteraction(item);
        if (interaction) interactions.push(interaction);
      } catch {
        // Skip invalid JSON lines
      }
    }

    return interactions;
  }

  /**
   * Maps various log formats to the internal Interaction interface.
   */
  private mapToInteraction(item: any): Interaction | null {
    // Basic validation
    if (!item || typeof item !== "object") return null;

    // Detect format and map
    // Standard format: { id, timestamp, source, target, type, metadata }
    if (item.source && item.target && item.type) {
      return {
        id: item.id || Math.random().toString(36).substring(7),
        timestamp: item.timestamp || item.ts || new Date().toISOString(),
        source: item.source,
        target: item.target,
        type: this.normalizeType(item.type),
        metadata: item.metadata || item.data || {},
        duration: item.duration || item.latency,
      };
    }

    // SCIEL format: { agent_id, action, target_id, timestamp, ... }
    if (item.agent_id && item.target_id && item.action) {
      return {
        id: item.id || Math.random().toString(36).substring(7),
        timestamp: item.timestamp || new Date().toISOString(),
        source: item.agent_id,
        target: item.target_id,
        type: this.normalizeType(item.action),
        metadata: item,
        duration: item.latency,
      };
    }

    return null;
  }

  private normalizeType(type: string): "call" | "response" | "event" | "error" {
    const t = type.toLowerCase();
    if (t.includes("error") || t.includes("fail")) return "error";
    if (t.includes("response") || t.includes("result") || t.includes("output")) return "response";
    if (t.includes("call") || t.includes("request") || t.includes("invoke")) return "call";
    return "event";
  }
}
