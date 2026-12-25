import path from "node:path";
import url from "node:url";

const thisDirectoryPath = path.dirname(url.fileURLToPath(import.meta.url));
export const rootDirectoryPath = path.resolve(
  thisDirectoryPath,
  "..",
  "..",
  "..",
);
