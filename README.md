# Agent Interaction Visualizer

A powerful tool for real-time visualization of agent-to-agent and agent-to-tool interaction graphs. Part of the SCIEL AI agent infrastructure.

## Features

- **Multi-format Log Parsing**: Supports standard JSON arrays, line-delimited JSON (NDJSON), and SCIEL-specific log formats.
- **Interaction Graph Management**: Tracks nodes (agents, tools, humans) and edges (calls, responses, events, errors) with weights and metadata.
- **Multiple Export Formats**:
  - **Mermaid.js**: Ideal for GitHub READMEs and documentation.
  - **D2**: Modern, flexible diagramming.
  - **Graphviz (DOT)**: Classic, highly configurable graph visualization.
  - **JSON**: Structured graph data for further processing.
- **Real-time Watching**: Watch log files for changes and update visualizations automatically.

## Installation

```bash
bun install
```

## Usage

### Basic Visualization

```bash
bun run src/index.ts examples/sample-logs.json -o diagram.mmd
```

### Real-time Watch Mode

```bash
bun run src/index.ts interactions.log --watch --format d2 -o diagram.d2
```

### Options

- `-o, --output <path>`: Output file path (defaults to stdout).
- `-f, --format <format>`: Output format (`mermaid`, `d2`, `dot`, `json`).
- `-w, --watch`: Watch file for changes.
- `-d, --direction <dir>`: Diagram direction (`TB`, `BT`, `LR`, `RL`).
- `-m, --metadata`: Include metadata in visualization (supported by D2).

## License

MIT - See [LICENSE](./LICENSE) for details.
