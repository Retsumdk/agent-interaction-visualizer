import { Command } from "commander";
import { LogParser } from "./parser";
import { InteractionGraph } from "./graph";
import { Visualizer } from "./exporter";
import { writeFileSync, watch } from "fs";
import { join, basename } from "path";

export async function run() {
  const program = new Command();

  program
    .name("agent-interaction-visualizer")
    .description("Visualize agent interactions from logs")
    .version("1.0.0");

  program
    .argument("<file>", "Log file to parse")
    .option("-o, --output <path>", "Output file path (default: stdout)")
    .option("-f, --format <format>", "Output format: mermaid, d2, dot, json", "mermaid")
    .option("-w, --watch", "Watch file for changes")
    .option("-d, --direction <dir>", "Diagram direction: TB, BT, LR, RL", "TB")
    .option("-m, --metadata", "Include metadata in visualization")
    .action(async (file, opts) => {
      const parser = new LogParser();
      const graph = new InteractionGraph();
      const visualizer = new Visualizer({
        direction: opts.direction,
        includeMetadata: opts.metadata
      });

      const processFile = () => {
        try {
          console.log(`[${new Date().toLocaleTimeString()}] Processing ${basename(file)}...`);
          const interactions = parser.parseFile(file);
          graph.clear();
          interactions.forEach(i => graph.addInteraction(i));
          
          const data = graph.getGraphData();
          let output: string;

          switch (opts.format.toLowerCase()) {
            case "d2": output = visualizer.toD2(data); break;
            case "dot": output = visualizer.toDot(data); break;
            case "json": output = JSON.stringify(data, null, 2); break;
            case "mermaid":
            default: output = visualizer.toMermaid(data); break;
          }

          if (opts.output) {
            writeFileSync(opts.output, output);
            console.log(`[Success] Visualized ${interactions.length} interactions to ${opts.output}`);
          } else {
            console.log(output);
          }
        } catch (e: any) {
          console.error(`[Error] ${e.message}`);
        }
      };

      // Initial run
      processFile();

      if (opts.watch) {
        console.log(`Watching ${file} for changes...`);
        watch(file, (eventType) => {
          if (eventType === "change") {
            processFile();
          }
        });
        // Keep process alive
        await new Promise(() => {});
      }
    });

  program.parse(process.argv);
}
