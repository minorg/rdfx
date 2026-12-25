import { exec as execCallback } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { datasetFactory } from "@rdfx/collection";
import dataFactory from "@rdfx/data-factory";
import { RdfFile } from "@rdfx/fs";
import { PrefixMap } from "@rdfx/iri";
import { Compiler, ShapesGraph, TsGenerator } from "@shaclmate/compiler";
import { command } from "cmd-ts";
import { logger } from "../logger.js";
import { rootDirectoryPath } from "../paths.js";

const exec = promisify(execCallback);

async function formatTsFile(tsFilePath: string): Promise<void> {
  for (let i = 0; i < 2; i++) {
    await exec(`npm exec biome -- check --write ${tsFilePath}`, {
      cwd: rootDirectoryPath,
    });
  }
}

export const generateSrcCommand = command({
  name: "src",
  args: {},
  handler: async () => {
    const prefixMap = new PrefixMap(undefined, { factory: dataFactory });

    const inputDirectoryPath = path.join(
      rootDirectoryPath,
      "packages",
      "builder",
      "shapes",
    );
    const combinedInputDataset = datasetFactory.dataset();

    for (const inputDirent of await fs.readdir(inputDirectoryPath, {
      withFileTypes: true,
    })) {
      const inputDataset = datasetFactory.dataset();
      const inputDirentPath = path.join(inputDirectoryPath, inputDirent.name);

      if (inputDirent.isFile() || inputDirent.isSymbolicLink()) {
        if (inputDirent.name === "format.sh") {
          continue;
        }

        logger.debug("parsing %s", inputDirentPath);
        await RdfFile.fromPath(inputDirentPath, { logger })
          .unsafeCoerce()
          .parseInto(inputDataset, { prefixMap });
        logger.debug(
          "parsed %d quads from %s",
          inputDataset.size,
          inputDirentPath,
        );
      } else {
        logger.debug("skipping non-file, non-directory %s", inputDirentPath);
      }

      for (const quad of inputDataset) {
        combinedInputDataset.add(quad);
      }
    }

    const output = ShapesGraph.fromDataset(combinedInputDataset, { prefixMap })
      .chain((shapesGraph) =>
        new Compiler({
          generator: new TsGenerator({
            configuration: {
              features: new Set(["Object.create", "Object.toRdf"]),
              objectDiscriminantProperty: {
                jsonName: "!IRRELEVANT!",
                name: "termType",
              },
            },
            logger,
          }),
          logger,
        }).compile(shapesGraph),
      )
      .unsafeCoerce();

    const outputFilePath = path.join(
      rootDirectoryPath,
      "packages",
      "builder",
      "src",
      "shapes.ts",
    );
    await fs.writeFile(outputFilePath, output);

    await formatTsFile(outputFilePath);
  },
});
