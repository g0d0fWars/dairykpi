import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const roots = ["src"];
const sourceFilePattern = /\.(ts|tsx|md|css)$/;
const mojibakePattern = /[\u00c2\u00c3\u00d0\u00d1]/u;

function listFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      return listFiles(path);
    }

    return sourceFilePattern.test(path) ? [path] : [];
  });
}

function toProjectPath(path) {
  return relative(process.cwd(), path).split(sep).join("/");
}

const offenders = roots
  .flatMap((root) => listFiles(root))
  .filter((path) => mojibakePattern.test(readFileSync(path, "utf8")))
  .map(toProjectPath);

if (offenders.length > 0) {
  console.error("Mojibake found:");
  for (const offender of offenders) {
    console.error(`- ${offender}`);
  }
  process.exit(1);
}

console.log("No mojibake found.");
