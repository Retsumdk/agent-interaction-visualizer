import { Interaction, Node, Edge, GraphData } from "./types";

export class InteractionGraph {
  private nodes: Map<string, Node> = new Map();
  private edges: Map<string, Edge> = new Map();

  constructor() {}

  /**
   * Adds an interaction to the graph, updating nodes and edges.
   */
  public addInteraction(interaction: Interaction): void {
    this.ensureNode(interaction.source);
    this.ensureNode(interaction.target);

    const edgeId = `${interaction.source}->${interaction.target}`;
    const existingEdge = this.edges.get(edgeId);

    if (existingEdge) {
      existingEdge.weight += 1;
      if (new Date(interaction.timestamp) > new Date(existingEdge.lastTimestamp)) {
        existingEdge.lastTimestamp = interaction.timestamp;
      }
      // Update metadata if provided
      if (interaction.metadata) {
        existingEdge.metadata = { ...existingEdge.metadata, ...interaction.metadata };
      }
    } else {
      this.edges.set(edgeId, {
        source: interaction.source,
        target: interaction.target,
        type: interaction.type,
        weight: 1,
        lastTimestamp: interaction.timestamp,
        metadata: interaction.metadata || {},
      });
    }

    // Update node types if we have more info
    this.updateNodeInfo(interaction);
  }

  private ensureNode(id: string): void {
    if (!this.nodes.has(id)) {
      this.nodes.set(id, {
        id,
        label: id,
        type: "unknown",
        metadata: {},
      });
    }
  }

  private updateNodeInfo(interaction: Interaction): void {
    const sourceNode = this.nodes.get(interaction.source);
    const targetNode = this.nodes.get(interaction.target);

    if (sourceNode && sourceNode.type === "unknown") {
      if (interaction.source.toLowerCase().includes("agent")) sourceNode.type = "agent";
      else if (interaction.source.toLowerCase().includes("tool")) sourceNode.type = "tool";
      else if (interaction.source.toLowerCase().includes("user") || interaction.source.toLowerCase().includes("human")) sourceNode.type = "human";
    }

    if (targetNode && targetNode.type === "unknown") {
      if (interaction.target.toLowerCase().includes("agent")) targetNode.type = "agent";
      else if (interaction.target.toLowerCase().includes("tool")) targetNode.type = "tool";
      else if (interaction.target.toLowerCase().includes("user") || interaction.target.toLowerCase().includes("human")) targetNode.type = "human";
    }
  }

  public getGraphData(): GraphData {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: Array.from(this.edges.values()),
    };
  }

  public clear(): void {
    this.nodes.clear();
    this.edges.clear();
  }

  /**
   * Filter graph by time range
   */
  public filterByTime(start: Date, end: Date): InteractionGraph {
    const filtered = new InteractionGraph();
    // This requires keeping the raw interactions, let's keep it simple for now
    // or we could have stored them.
    return filtered;
  }

  /**
   * Get total interaction count
   */
  public get interactionCount(): number {
    let count = 0;
    for (const edge of this.edges.values()) {
      count += edge.weight;
    }
    return count;
  }
}
