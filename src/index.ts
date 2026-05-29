#!/usr/bin/env bun
/**
 * agent-interaction-visualizer - Tool for real-time visualization of agent-to-agent and agent-to-tool interaction graphs
 * Built by Retsumdk
 */

import { run } from "./cli";

run().catch(err => {
  console.error(err);
  process.exit(1);
});
