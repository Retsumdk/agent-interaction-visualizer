import { describe, it, expect } from "bun:test";
import { LogParser } from "../src/parser";
import { InteractionGraph } from "../src/graph";
import { Visualizer } from "../src/exporter";

describe("InteractionGraph", () => {
  it("should add interactions and update nodes/edges", () => {
    const graph = new InteractionGraph();
    graph.addInteraction({
      id: "1",
      timestamp: new Date().toISOString(),
      source: "agent-alpha",
      target: "tool-bravo",
      type: "call",
    });

    const data = graph.getGraphData();
    expect(data.nodes.length).toBe(2);
    expect(data.edges.length).toBe(1);
    expect(data.nodes.find(n => n.id === "agent-alpha")?.type).toBe("agent");
    expect(data.nodes.find(n => n.id === "tool-bravo")?.type).toBe("tool");
  });

  it("should increment edge weights on multiple interactions", () => {
    const graph = new InteractionGraph();
    const interaction = {
      id: "1",
      timestamp: new Date().toISOString(),
      source: "a",
      target: "b",
      type: "call" as const,
    };
    graph.addInteraction(interaction);
    graph.addInteraction({ ...interaction, id: "2" });

    const data = graph.getGraphData();
    expect(data.edges[0].weight).toBe(2);
  });
});

describe("LogParser", () => {
  it("should parse JSON array strings", () => {
    const parser = new LogParser();
    const json = JSON.stringify([
      { source: "a", target: "b", type: "call", timestamp: "2024-01-01T00:00:00Z" }
    ]);
    const interactions = parser.parseString(json);
    expect(interactions.length).toBe(1);
    expect(interactions[0].source).toBe("a");
  });

  it("should parse line-delimited JSON", () => {
    const parser = new LogParser();
    const ndjson = '{"source": "a", "target": "b", "type": "call"}\n{"source": "b", "target": "c", "type": "response"}';
    const interactions = parser.parseString(ndjson);
    expect(interactions.length).toBe(2);
  });
});

describe("Visualizer", () => {
  it("should generate Mermaid diagrams", () => {
    const visualizer = new Visualizer();
    const data = {
      nodes: [
        { id: "a", label: "A", type: "agent" as const },
        { id: "b", label: "B", type: "tool" as const }
      ],
      edges: [
        { source: "a", target: "b", type: "call", weight: 1, lastTimestamp: "..." }
      ]
    };
    const mermaid = visualizer.toMermaid(data);
    expect(mermaid).toContain("graph TB");
    expect(mermaid).toContain("a((\"A\"))");
    expect(mermaid).toContain("b{{\"B\"}}");
    expect(mermaid).toContain("a --> b");
  });
});
