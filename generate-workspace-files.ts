#!/usr/bin/env npm exec tsx --

import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import type { CompilerOptions } from "typescript/sync";

const VERSION = "0.0.81";

const shaclmateVersion = "4.0.124";
const vitestVersion = "~4.1.5";

const externalDependencies = {
  "@biomejs/biome": "2.6.9",
  "@rdfjs/dataset": "~2.0.2",
  "@rdfjs/namespace": "~2.0.1",
  "@rdfjs/parser-jsonld": "~2.1.3",
  "@rdfjs/parser-n3": "~2.1.0",
  "@rdfjs/prefix-map": "~0.1.2",
  "@rdfjs/serializer-jsonld-ext": "~4.0.2",
  "@rdfjs/serializer-ntriples": "~2.0.1",
  "@rdfjs/serializer-rdfjs": "0.1.3",
  "@rdfjs/serializer-turtle": "~1.1.5",
  "@rdfjs/sink-map": "~2.0.1",
  "@rdfjs/term-map": "~2.0.2",
  "@rdfjs/term-set": "~2.0.3",
  "@rdfjs/to-ntriples": "~3.0.1",
  "@rdfjs/types": "~2.0.1",
  "@shaclmate/cli": shaclmateVersion,
  "@shaclmate/compiler": shaclmateVersion,
  "@shaclmate/validator": shaclmateVersion,
  "@tpluscode/rdf-ns-builders": "~7.0.0",
  "@tsconfig/node24": "^24",
  "@tsconfig/strictest": "~2.0.8",
  "@types/n3": "~1.26.0",
  "@types/node": "^24",
  "@types/rdfjs__dataset": "~2.0.7",
  "@types/rdfjs__namespace": "~2.0.10",
  "@types/rdfjs__parser-jsonld": "~2.1.7",
  "@types/rdfjs__parser-n3": "~2.0.6",
  "@types/rdfjs__prefix-map": "~0.1.5",
  "@types/rdfjs__serializer-jsonld-ext": "~4.0.1",
  "@types/rdfjs__serializer-ntriples": "~2.0.6",
  "@types/rdfjs__serializer-rdfjs": "0.1.6",
  "@types/rdfjs__serializer-turtle": "~1.1.0",
  "@types/rdfjs__sink-map": "~2.0.5",
  "@types/rdfjs__term-map": "~2.0.10",
  "@types/rdfjs__term-set": "~2.0.9",
  "@types/rdfjs__to-ntriples": "~3.0.0",
  "@types/readable-stream": "~4.0.23",
  "@types/unbzip2-stream": "~1.4.3",
  "@vitest/coverage-v8": vitestVersion,
  "change-case": "~5.4.4",
  "cmd-ts": "0.15.0",
  "decimal.js": "~10.6.0",
  depcheck: "~1.4.7",
  "fast-formula-parser": "1.0.19",
  housemd: "0.1.3",
  "isomorphic-git": "~1.38.3",
  "js-sha256": "~0.11.1",
  "libreoffice-convert": "~1.8.1",
  mime: "~4.1.0",
  n3: "~1.26.0",
  oxigraph: "0.5.8",
  pino: "~10.3.1",
  "purify-ts": "~2.1.4",
  "rdf-isomorphic": "~2.0.1", // For @rdfx/testing code adapted from jest-rdf
  "rdf-string": "~2.0.1", // For @rdfx/testing code adapted from jest-rdf
  "rdf-terms": "~2.0.0", // For @rdfx/testing code adapted from jest-rdf
  "readable-stream": "^4.7.0",
  rimraf: "~6.0.1",
  tinybase: "~9.4.0",
  "ts-invariant": "~0.10.3",
  tsx: "~4.16.2",
  typescript: "7.1.2",
  "typescript-memoize": "~1.1.1",
  "unbzip2-stream": "~1.4.3",
  xlsx: "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz",
  "validate-iri": "1.0.1",
  vitest: vitestVersion,
  "vitest-fetch-mock": "~0.4.5",
  zod: "~4.1.12",
};

type PackageName =
  | "builder"
  | "collection"
  | "data-factory"
  | "format"
  | "fs"
  | "git"
  | "graph-store"
  | "iri"
  | "literal"
  | "logger"
  | "parser"
  | "resource"
  | "serializer"
  | "sparql-client"
  | "stream"
  | "string"
  | "testing"
  | "tinybase"
  | "xlsx";

interface Tsconfig {
  compilerOptions?: CompilerOptions;
  // exclude?: string[];
  extends?: string | string[];
  // files?: string[];
  include?: string[];
  // references?: { path: string; prepend?: boolean }[];
}

interface Workspace {
  bin?: Record<string, string>;
  bundleDependencies?: {
    external?: readonly (keyof typeof externalDependencies)[];
  };
  dependencies?: {
    external?: readonly (keyof typeof externalDependencies)[];
    internal?: readonly PackageName[];
  };
  description?: string;
  devDependencies?: {
    external?: readonly (keyof typeof externalDependencies)[];
    internal?: readonly PackageName[];
  };
  keywords?: readonly string[];
  homepage?: string;
  scripts?: Record<string, string>;
  private?: boolean;
  tsconfig?: Tsconfig;
}

const tsconfigDefault: Tsconfig = {
  compilerOptions: {
    composite: true,
    declaration: true,
    declarationMap: true,
    lib: ["ES2024"],
    module: "NodeNext" as any,
    outDir: "dist" as any,
    rootDir: "src" as any,
    sourceMap: true,
    target: "ES2023" as any,
    types: [],
  } satisfies CompilerOptions,
  extends: ["../../tsconfig.base.json"],
  include: ["src/**/*.ts"],
};

const workspaces = {
  apps: {
    "dev-cli": {
      dependencies: {
        external: [
          "@rdfjs/types",
          "@shaclmate/compiler",
          "@shaclmate/validator",
          "@tpluscode/rdf-ns-builders",
          "change-case",
          "cmd-ts",
          "pino",
          "purify-ts",
        ],
        internal: ["collection", "fs", "logger", "testing"],
      },
      description: "developer command line interface",
      private: true,
    },
  } satisfies Record<string, Workspace>,
  packages: {
    builder: {
      dependencies: {
        external: ["@rdfjs/types", "change-case", "purify-ts"],
        internal: [
          "data-factory",
          "iri",
          "literal",
          "logger",
          "resource",
          "string",
        ],
      },
      description:
        "Builder pattern implementations for creating RDF in TypeScript for common shapes such as SHACL-SHACL and SKOS",
      devDependencies: {
        internal: ["testing"],
      },
    },
    collection: {
      dependencies: {
        external: [
          "@rdfjs/dataset",
          "@rdfjs/term-map",
          "@rdfjs/term-set",
          "@types/rdfjs__dataset",
          "@types/rdfjs__term-map",
          "@types/rdfjs__term-set",
        ],
      },
      description: "Collections for RDF/JS terms, such as term maps and sets",
    },
    "data-factory": {
      dependencies: {
        external: ["@rdfjs/types"],
        internal: ["string"],
      },
      description:
        "RDF/JS DataFactory implementation with .toJSON and .toString methods",
    },
    format: {
      dependencies: {
        external: ["mime", "purify-ts"],
      },
      description:
        "Metadata about RDF formats such as Turtle and utilities for inferring formats from file names",
      devDependencies: {
        internal: ["testing"],
      },
    },
    fs: {
      dependencies: {
        external: [
          "@rdfjs/types",
          "@types/node",
          "@types/unbzip2-stream",
          "purify-ts",
          "typescript-memoize",
          "unbzip2-stream",
        ],
        internal: [
          "collection",
          "data-factory",
          "format",
          "graph-store",
          "logger",
          "parser",
          "serializer",
          "stream",
          "string",
        ],
      },
      description: "Read and write RDF from and to the file system",
      devDependencies: {
        internal: ["testing"],
      },
      tsconfig: {
        ...tsconfigDefault,
        compilerOptions: {
          ...tsconfigDefault.compilerOptions,
          types: ["node"],
        },
      },
    },
    git: {
      dependencies: {
        external: [
          "@rdfjs/types",
          "isomorphic-git",
          "purify-ts",
          "typescript-memoize",
        ],
        internal: ["data-factory", "fs", "graph-store", "logger"],
      },
      description: "Git-backed versioned @rdfx/graph-store implementations",
    },
    "graph-store": {
      dependencies: {
        external: ["@rdfjs/types", "purify-ts"],
        internal: ["logger", "stream"],
      },
      devDependencies: {
        internal: ["collection", "data-factory", "testing"],
      },
      description:
        "Graph store abstraction modeled on the SPARQL 1.1 Graph Store HTTP Protocol",
    },
    iri: {
      dependencies: {
        external: [
          "@rdfjs/namespace",
          "@rdfjs/prefix-map",
          "@rdfjs/types",
          "@types/rdfjs__namespace",
          "@types/rdfjs__prefix-map",
          "purify-ts",
          "ts-invariant",
          "validate-iri",
        ],
      },
      devDependencies: {
        internal: ["data-factory", "testing"],
      },
      description: "Utilities for working with IRIs",
    },
    literal: {
      dependencies: {
        external: ["@rdfjs/types", "decimal.js", "purify-ts"],
      },
      devDependencies: {
        external: ["@tpluscode/rdf-ns-builders"],
        internal: ["data-factory", "testing"],
      },
      description:
        "Decoder and factory between RDF/JS Literals and TypeScript types",
    },
    logger: {
      devDependencies: {
        external: ["pino"],
      },
      description: "Logger abstraction / facade over common logging libraries",
    },
    parser: {
      dependencies: {
        external: [
          "@rdfjs/parser-jsonld",
          "@rdfjs/parser-n3",
          "@rdfjs/sink-map",
          "@rdfjs/types",
          "@types/n3",
          "@types/rdfjs__parser-jsonld",
          "@types/rdfjs__parser-n3",
          "@types/readable-stream",
          "n3",
          "purify-ts",
          "readable-stream",
        ],
        internal: ["format", "stream"],
      },
      description: "Parsers for RDF/JS streams",
    },
    resource: {
      dependencies: {
        external: ["@rdfjs/types", "decimal.js", "purify-ts"],
        internal: ["collection", "literal", "string"],
      },
      description: "Resource abstraction over RDF/JS datasets",
      devDependencies: {
        external: ["@tpluscode/rdf-ns-builders", "housemd", "ts-invariant"],
        internal: ["data-factory", "testing"],
      },
    },
    serializer: {
      dependencies: {
        external: [
          "@rdfjs/serializer-jsonld-ext",
          "@rdfjs/serializer-ntriples",
          "@rdfjs/serializer-rdfjs",
          "@rdfjs/serializer-turtle",
          "@rdfjs/sink-map",
          "@rdfjs/types",
          "@types/n3",
          "@types/rdfjs__serializer-jsonld-ext",
          "@types/rdfjs__serializer-ntriples",
          "@types/rdfjs__serializer-rdfjs",
          "@types/rdfjs__serializer-turtle",
          "@types/rdfjs__sink-map",
          "@types/readable-stream",
          "n3",
          "purify-ts",
        ],
        internal: ["format", "iri", "stream"],
      },
      description: "Serializers to RDF/JS streams",
    },
    "sparql-client": {
      dependencies: {
        external: ["@rdfjs/types", "@types/n3", "n3"],
      },
      description: "SPARQL 1.1 client",
      devDependencies: {
        external: ["oxigraph"],
        internal: ["testing"],
      },
    },
    stream: {
      dependencies: {
        external: [
          "@rdfjs/types",
          "@types/readable-stream",
          "readable-stream",
          "purify-ts",
        ],
      },
      description: "Utilities for working with RDF/JS streams",
    },
    string: {
      dependencies: {
        external: ["@rdfjs/to-ntriples", "@rdfjs/types", "purify-ts"],
      },
      devDependencies: {
        external: ["@types/rdfjs__to-ntriples"],
        // internal: ["data-factory"], // Don't declare a circular dependency
      },
      description: "Utilities for converting between strings and RDF/JS terms",
    },
    testing: {
      dependencies: {
        external: [
          "@rdfjs/types",
          "purify-ts",
          "rdf-isomorphic",
          "rdf-string",
          "rdf-terms",
          "vitest",
        ],
      },
      description: "Testing utilities for @rdfx libraries",
    },
    tinybase: {
      dependencies: {
        external: ["@rdfjs/types", "@types/n3", "n3", "purify-ts", "tinybase"],
        internal: ["graph-store", "logger", "stream", "string"],
      },
      devDependencies: {
        internal: ["collection", "data-factory"],
      },
      description: "TinyBase-backed @rdfx/graph-store implementation",
    },
    xlsx: {
      bundleDependencies: {
        external: ["xlsx"],
      },
      dependencies: {
        external: [
          "@rdfjs/types",
          "fast-formula-parser",
          "js-sha256",
          "purify-ts",
          "ts-invariant",
          "typescript-memoize",
          "xlsx",
          "zod",
        ],
        internal: ["collection", "iri", "logger", "resource"],
      },
      description: "Read and write RDF from and to spreadsheets",
      devDependencies: {
        external: [
          "@shaclmate/cli",
          "@tpluscode/rdf-ns-builders",
          "@types/node",
          "decimal.js",
          "libreoffice-convert",
          "zod",
        ],
        internal: ["data-factory", "literal", "string", "testing"],
      },
    },
  } satisfies Record<PackageName, Workspace>,
} as const;

// @ts-expect-error: this script will never be built into CommonJS, can ignore this error
const myDirPath = path.dirname(url.fileURLToPath(import.meta.url));

for (const [workspacesDirectoryAny, workspaces_] of Object.entries(
  workspaces,
)) {
  const workspacesDirectoryName = workspacesDirectoryAny as "apps" | "packages";
  for (const [workspaceName, workspaceAny] of Object.entries(workspaces_)) {
    const workspace = workspaceAny as Workspace;

    const workspaceDirectoryPath = path.join(
      myDirPath,
      workspacesDirectoryName,
      workspaceName,
    );

    fs.mkdirSync(workspaceDirectoryPath, { recursive: true });

    const files = new Set<string>();
    files.add("LICENSE");
    if (fs.existsSync(path.join(workspaceDirectoryPath, "README.md"))) {
      files.add("README.md");
    }
    const srcDirectoryPath = path.join(workspaceDirectoryPath, "src");
    if (fs.existsSync(srcDirectoryPath)) {
      for (const dirent of fs.readdirSync(srcDirectoryPath, {
        withFileTypes: true,
        recursive: true,
      })) {
        if (!dirent.name.endsWith(".ts") || !dirent.isFile()) {
          continue;
        }
        for (const fileNameGlob of ["*.d.ts", "*.js", "*.js.map"]) {
          files.add(
            path.join(
              "dist",
              path.relative(srcDirectoryPath, dirent.parentPath),
              fileNameGlob,
            ),
          );
        }
      }
    }

    let testsDirectoryPath: string | null = path.join(
      workspaceDirectoryPath,
      "__tests__",
    );
    if (!fs.existsSync(testsDirectoryPath)) {
      testsDirectoryPath = null;
    }

    const packageName = `@rdfx/${workspaceName}`;

    fs.writeFileSync(
      path.join(workspaceDirectoryPath, "package.json"),
      `${JSON.stringify(
        {
          bin: workspace.bin,
          dependencies: {
            ...(workspace.dependencies?.internal ?? []).toSorted().reduce(
              (map, packageName) => {
                map[`@rdfx/${packageName}`] = VERSION;
                return map;
              },
              {} as Record<string, string>,
            ),
            ...(workspace.dependencies?.external ?? []).toSorted().reduce(
              (map, packageName) => {
                map[packageName] = externalDependencies[packageName];
                return map;
              },
              {} as Record<string, string>,
            ),
          },
          description: workspace.description,
          devDependencies: {
            ...(workspace.devDependencies?.internal ?? []).toSorted().reduce(
              (map, packageName) => {
                map[`@rdfx/${packageName}`] = VERSION;
                return map;
              },
              {} as Record<string, string>,
            ),
            ...(workspace.devDependencies?.external ?? []).toSorted().reduce(
              (map, packageName) => {
                map[packageName] = externalDependencies[packageName];
                return map;
              },
              {} as Record<string, string>,
            ),
          },
          files: files.size > 0 ? [...files].sort() : undefined,
          homepage: workspace.homepage,
          keywords: workspace.keywords,
          license: "Apache-2.0",
          main: files.size > 0 ? "./dist/index.js" : undefined,
          name: packageName,
          packageManager: "npm@11.11.0",
          private: workspace?.private,
          repository: {
            type: "git",
            url: "git+https://github.com/minorg/rdfx.git",
          },
          scripts: {
            build: `tsc -b${
              workspace.bin
                ? ` && ${Object.values(workspace.bin)
                    .map((bin) => `chmod +x ${bin}`)
                    .join(" && ")}`
                : ""
            }`,
            clean: `rimraf dist${testsDirectoryPath !== null ? "&& rimraf __tests__/dist" : ""}`,
            depcheck:
              'depcheck --ignores="@tsconfig/*,vitest,vitest-fetch-mock" .',
            dev: "tsc -w --preserveWatchOutput",
            ...(testsDirectoryPath !== null
              ? {
                  "dev:tests": "tsc -p __tests__ -w --preserveWatchOutput",
                }
              : {}),
            test:
              testsDirectoryPath !== null
                ? `cd ../.. && vitest run ${workspacesDirectoryName}/${workspaceName}/__tests__`
                : undefined,
            ...workspace.scripts,
          },
          type: "module",
          types: files.size > 0 ? "./dist/index.d.ts" : undefined,
          version: VERSION,
        },
        undefined,
        2,
      )}\n`,
    );

    for (const fileName of ["LICENSE"]) {
      const packageFilePath = path.resolve(workspaceDirectoryPath, fileName);
      if (fs.existsSync(packageFilePath)) {
        continue;
      }
      fs.symlinkSync(`../../${fileName}`, packageFilePath);
    }

    fs.writeFileSync(
      path.resolve(workspaceDirectoryPath, "tsconfig.json"),
      `${JSON.stringify(
        {
          ...(workspace.tsconfig ?? tsconfigDefault),
          references: workspace.dependencies?.internal
            ? workspace.dependencies.internal.map((internalDependency) => ({
                path: `../../packages/${internalDependency}`,
              }))
            : undefined,
        },
        undefined,
        2,
      )}\n`,
    );

    if (testsDirectoryPath !== null) {
      fs.writeFileSync(
        path.join(testsDirectoryPath, "tsconfig.json"),
        `${JSON.stringify(
          {
            compilerOptions: {
              composite: true,
              outDir: "dist",
              rootDir: ".",
            },
            extends: [
              "../../../tsconfig.base.json",
              "@tsconfig/node24/tsconfig.json",
            ],
            include: ["./**/*.ts"],
            references: [".."]
              .concat(
                (workspace.dependencies?.internal ?? []).map(
                  (internalDependency) =>
                    `../../../packages/${internalDependency}`,
                ),
              )
              .concat(
                (workspace.devDependencies?.internal ?? []).map(
                  (internalDependency) =>
                    `../../../packages/${internalDependency}`,
                ),
              )
              .map((reference) => ({ path: reference })),
            types: (workspace.dependencies?.external ?? [])
              .concat(workspace.devDependencies?.external ?? [])
              .includes("@types/node")
              ? ["node"]
              : undefined,
          },
          undefined,
          2,
        )}\n`,
      );
    }
  }
}

// Root package.json
fs.writeFileSync(
  path.join(myDirPath, "package.json"),
  `${JSON.stringify(
    {
      devDependencies: (
        [
          "@biomejs/biome",
          "@tsconfig/node24",
          "@tsconfig/strictest",
          "@types/node",
          "@vitest/coverage-v8",
          "depcheck",
          "rimraf",
          "tsx",
          "typescript",
          "vitest",
          "vitest-fetch-mock",
        ] satisfies readonly (keyof typeof externalDependencies)[]
      )
        .toSorted()
        .reduce(
          (map, packageName) => {
            map[packageName] = externalDependencies[packageName];
            return map;
          },
          {} as Record<string, string>,
        ),
      name: "rdfx",
      optionalDependencies: {
        "@biomejs/cli-linux-x64": externalDependencies["@biomejs/biome"],
      },
      packageManager: "npm@11.11.0",
      private: true,
      scripts: {
        build: "tsc -b",
        check: "biome check",
        "check:write": "biome check --write",
        "check:write:unsafe": "biome check --write --unsafe",
        clean: "npm run --workspaces clean",
        depcheck: "npm run --workspaces depcheck",
        dev: "tsc -b -w",
        test: "vitest run",
        "test:coverage": "vitest run --coverage",
      },
      workspaces: Object.entries(workspaces).flatMap(
        ([workspacesDirectoryName, workspaces_]) =>
          Object.keys(workspaces_).map(
            (workspaceName) => `${workspacesDirectoryName}/${workspaceName}`,
          ),
      ),
    },
    undefined,
    2,
  )}\n`,
);

// Root tsconfig.json
fs.writeFileSync(
  path.join(myDirPath, "tsconfig.json"),
  `${JSON.stringify(
    {
      compilerOptions: {
        noEmit: true,
        types: ["node"],
      },
      extends: ["./tsconfig.base.json", "@tsconfig/node24/tsconfig.json"],
      include: ["generate-workspace-files.ts"],
      references: Object.entries(workspaces)
        .flatMap(([workspacesDirectoryName, workspaces]) =>
          Object.keys(workspaces).flatMap((workspaceName) => {
            const workspaceDirectoryPath = path.join(
              workspacesDirectoryName,
              workspaceName,
            );

            const references: string[] = [workspaceDirectoryPath];

            const testsDirectoryPath = path.join(
              workspaceDirectoryPath,
              "__tests__",
            );
            if (fs.existsSync(testsDirectoryPath)) {
              references.push(testsDirectoryPath);
            }

            return references;
          }),
        )
        .map((path) => ({ path })),
    },
    undefined,
    2,
  )}\n`,
);
