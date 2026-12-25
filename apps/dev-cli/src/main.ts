#!/usr/bin/env npm exec tsx --

import { run, subcommands } from "cmd-ts";
import { generateSrcCommand } from "./commands/generateSrcCommand.js";

run(
  subcommands({
    cmds: {
      generate: subcommands({
        name: "generate",
        cmds: {
          src: generateSrcCommand,
        },
      }),
    },
    description: "rdfx development command line interface",
    name: "dev-cli",
  }),
  process.argv.slice(2),
);
