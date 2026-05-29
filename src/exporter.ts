import { GraphData, VisualizerOptions } from "./types";

export class Visualizer {
  constructor(private options: VisualizerOptions = {}) {
    this.options = {
      theme: "neutral",
      direction: "TB",
      includeMetadata: false,
      ...options,
    };
  }

  /**
   * Generates a Mermaid.js diagram definition.
   */
  public toMermaid(data: GraphData): string {
    const lines: string[] = [`graph ${this.options.direction || "TB"}`];

    // Add nodes with styling
    for (const node of data.nodes) {
      const label = node.label || node.id;
      let nodeDef = `${node.id}["${label}"]`;

      if (node.type === "agent") {
        nodeDef = `${node.id}(("${label}"))`;
      } else if (node.type === "tool") {
        nodeDef = `${node.id}{{"${label}"}}`;
      }

      lines.push(`  ${nodeDef}`);
    }

    // Add edges
    for (const edge of data.edges) {
      const label = edge.weight > 1 ? `|${edge.weight}x|` : "";
      const arrow = edge.type === "error" ? " --x " : " --> ";
      lines.push(`  ${edge.source}${arrow}${label}${edge.target}`);
    }

    // Add styling classes
    lines.push("  classDef agent fill:#f9f,stroke:#333,stroke-width:2px;");
    lines.push("  classDef tool fill:#bbf,stroke:#333,stroke-width:2px;");
    lines.push("  classDef human fill:#bfb,stroke:#333,stroke-width:2px;");

    for (const node of data.nodes) {
      if (node.type !== "unknown") {
        lines.push(`  class ${node.id} ${node.type};`);
      }
    }

    return lines.join("\n");
  }

  /**
   * Generates a D2 diagram definition.
   */
  public toD2(data: GraphData): string {
    const lines: string[] = [];

    lines.push(`direction: ${this.options.direction === "TB" ? "down" : "right"}`);

    // Nodes
    for (const node of data.nodes) {
      lines.push(`${node.id}: ${node.label || node.id} {`);
      lines.push(`  shape: ${this.getD2Shape(node.type)}`);
      if (this.options.includeMetadata && node.metadata) {
        lines.push(`  tooltip: "${JSON.stringify(node.metadata).replace(/"/g, "'")}"`);
      }
      lines.push(`}`);
    }

    // Edges
    for (const edge of data.edges) {
      const connection = `${edge.source} -> ${edge.target}`;
      lines.push(`${connection}: ${edge.type} {`);
      if (edge.weight > 1) {
        lines.push(`  label: "${edge.weight} calls"`);
      }
      if (edge.type === "error") {
        lines.push(`  style.stroke: red`);
      }
      lines.push(`}`);
    }

    return lines.join("\n");
  }

  /**
   * Generates a Graphviz DOT definition.
   */
  public toDot(data: GraphData): string {
    const lines: string[] = ["digraph G {"];
    lines.push(`  rankdir=${this.options.direction || "TB"};`);
    lines.push('  node [fontname="Helvetica",fontsize=12];');
    lines.push('  edge [fontname="Helvetica",fontsize=10];');

    for (const node of data.nodes) {
      const color = this.getDotColor(node.type);
      const shape = node.type === "agent" ? "circle" : "box";
      lines.push(`  "${node.id}" [label="${node.label || node.id}", shape=${shape}, style=filled, fillcolor="${color}"];`);
    }

    for (const edge of data.edges) {
      const label = edge.weight > 1 ? `label="${edge.weight}x"` : "";
      const color = edge.type === "error" ? "red" : "black";
      lines.push(`  "${edge.source}" -> "${edge.target}" [${label}, color=${color}];`);
    }

    lines.push("}");
    return lines.join("\n");
  }

  private getD2Shape(type: string): string {
    switch (type) {
      case "agent": return "circle";
      case "tool": return "hexagon";
      case "human": return "person";
      default: return "rectangle";
    }
  }

  private getDotColor(type: string): string {
    switch (type) {
      case "agent": return "#FFCCFF";
      case "tool": return "#CCCCFF";
      case "human": return "#CCFFCC";
      default: return "#EEEEEE";
    }
  }
}
