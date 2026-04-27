/// <reference types="node" />

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const sourceRoot = "src";
const productionFilePattern = /\.(ts|tsx)$/;
const testFilePattern = /\.(test|spec)\.(ts|tsx)$/;

function listProductionFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry: string) => {
    const path = join(directory, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      return listProductionFiles(path);
    }

    if (!productionFilePattern.test(path) || testFilePattern.test(path)) {
      return [];
    }

    return [path];
  });
}

function toProjectPath(path: string) {
  return relative(process.cwd(), path).split(sep).join("/");
}

function toSourcePath(path: string) {
  return toProjectPath(path);
}

function listFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry: string) => {
    const path = join(directory, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      return listFiles(path);
    }

    return [path];
  });
}

function getKpiSlicePath(path: string) {
  const parts = toSourcePath(path).split("/");

  if (parts[0] !== "src" || parts[1] !== "kpi" || !parts[2]) {
    return null;
  }

  return parts[2];
}

function exportsReactComponent(source: string) {
  return /export\s+(?:default\s+)?function\s+[A-Z][a-z][A-Za-z0-9]*/.test(source) ||
    /export\s+const\s+[A-Z][a-z][A-Za-z0-9]*/.test(source);
}

function isPascalCaseComponentFile(projectPath: string) {
  const fileName = projectPath.split("/").at(-1) ?? "";

  return /^[A-Z][A-Za-z0-9]+\.tsx$/.test(fileName);
}

function isKebabCaseSourceFile(projectPath: string) {
  const fileName = projectPath.split("/").at(-1) ?? "";

  return /^(?:[a-z0-9]+-)*[a-z0-9]+(?:\.d)?\.tsx?$/.test(fileName);
}

function isConventionalSourceFile(projectPath: string) {
  const fileName = projectPath.split("/").at(-1) ?? "";

  return [
    "index.ts",
    "main.tsx",
    "module.ts",
    "page.tsx",
    "setup.ts",
    "types.ts",
    "vite-env.d.ts",
  ].includes(fileName);
}

function findOffenders(pattern: RegExp) {
  return listProductionFiles(sourceRoot)
    .map((path) => ({
      path: toProjectPath(path),
      source: readFileSync(path, "utf8"),
    }))
    .filter(({ source }) => pattern.test(source))
    .map(({ path }) => path);
}

describe("architecture import boundaries", () => {
  it("keeps application composition inside the app layer", () => {
    const rootProductionFiles = readdirSync(sourceRoot)
      .map((entry) => join(sourceRoot, entry))
      .filter((path) => statSync(path).isFile())
      .filter((path) => productionFilePattern.test(path) && !testFilePattern.test(path))
      .map(toProjectPath);

    expect(rootProductionFiles).toEqual([
      "src/main.tsx",
      "src/vite-env.d.ts",
    ]);
  });

  it("does not import deprecated dashboard architecture hubs", () => {
    expect(
      findOffenders(
        /from\s+["']@\/(?:types\/dashboard|modules\/|entities\/module(?:\/|["'])|pages\/dashboard\/module-registry|widgets\/module-stack)/,
      ),
    ).toEqual([]);
  });

  it("does not import from the deprecated loose lib layer", () => {
    expect(findOffenders(/from\s+["']@\/lib\//)).toEqual([]);
  });

  it("keeps shared independent from upper UI layers", () => {
    const offenders = listProductionFiles(join(sourceRoot, "shared"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const source = readFileSync(path, "utf8");
        const importsUpperLayer =
          /from\s+["']@\/(?:app|pages|widgets|features|entities|kpi)\//.test(
            source,
          );

        return importsUpperLayer ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("keeps shared reporting contracts React-free", () => {
    const offenders = listProductionFiles(join(sourceRoot, "shared", "reporting"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const source = readFileSync(path, "utf8");
        const importsReact =
          /from\s+["']react["']/.test(source) ||
          /from\s+["']react-dom/.test(source) ||
          /import\s+\*\s+as\s+React\s+from\s+["']react["']/.test(source);

        return importsReact ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("keeps shared reporting contracts free of explicit any", () => {
    const offenders = listProductionFiles(join(sourceRoot, "shared", "reporting"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const source = readFileSync(path, "utf8");
        const usesExplicitAny = /\bany\b/.test(source);

        return usesExplicitAny ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("keeps external KPI consumers on slice public APIs", () => {
    const offenders = listProductionFiles(sourceRoot)
      .map((path) => {
        const projectPath = toProjectPath(path);
        const source = readFileSync(path, "utf8");
        const importerSlice = getKpiSlicePath(path);
        const deepKpiImports = Array.from(
          source.matchAll(
            /from\s+["']@\/kpi\/([^/"']+)\/(?:api|config|model|ui)(?:\/|["'])/g,
          ),
        );
        const importsOtherSliceInternals = deepKpiImports.some(
          (match) => match[1] !== importerSlice,
        );

        return importsOtherSliceInternals ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("keeps KPI api and model files free of React imports", () => {
    const offenders = listProductionFiles(join(sourceRoot, "kpi"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const parts = projectPath.split("/");
        const area = parts[3];
        const source = readFileSync(path, "utf8");
        const importsReact =
          /from\s+["']react["']/.test(source) ||
          /from\s+["']react-dom/.test(source) ||
          /import\s+\*\s+as\s+React\s+from\s+["']react["']/.test(source);

        return (area === "api" || area === "model") && importsReact
          ? projectPath
          : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("keeps KPI model files independent from entities", () => {
    const offenders = listProductionFiles(join(sourceRoot, "kpi"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const parts = projectPath.split("/");
        const area = parts[3];
        const source = readFileSync(path, "utf8");
        const importsEntities = /from\s+["']@\/entities\//.test(source);

        return area === "model" && importsEntities ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });

  it("uses consistent source file names", () => {
    const offenders = listFiles(sourceRoot)
      .map((path) => ({
        path: toProjectPath(path),
        source: readFileSync(path, "utf8"),
      }))
      .filter(({ path }) => /\.(ts|tsx)$/.test(path))
      .filter(({ path }) => !/\.(test|spec)\.(ts|tsx)$/.test(path))
      .filter(({ path }) => !isConventionalSourceFile(path))
      .filter(({ path, source }) => {
        if (exportsReactComponent(source)) {
          return !isPascalCaseComponentFile(path);
        }

        return !isKebabCaseSourceFile(path);
      })
      .map(({ path }) => path);

    expect(offenders).toEqual([]);
  });

  it("keeps dashboard filter shell focused", () => {
    const path = join(
      sourceRoot,
      "widgets",
      "dashboard-filters",
      "DashboardFiltersBar.tsx",
    );
    const source = readFileSync(path, "utf8");
    const lineCount = source.split(/\r?\n/).length;

    expect(lineCount).toBeLessThanOrEqual(220);
  });

  it("keeps KPI slices independent from other slices and upper layers", () => {
    const offenders = listProductionFiles(join(sourceRoot, "kpi"))
      .map((path) => {
        const projectPath = toProjectPath(path);
        const slice = projectPath.split("/")[2];
        const source = readFileSync(path, "utf8");
        const importsOtherSlice = Array.from(
          source.matchAll(/from\s+["']@\/kpi\/([^/"']+)/g),
        ).some((match) => match[1] !== slice);
        const importsUpperLayer = /from\s+["']@\/(?:app|pages|widgets)\//.test(
          source,
        );

        return importsOtherSlice || importsUpperLayer ? projectPath : null;
      })
      .filter((path): path is string => path !== null);

    expect(offenders).toEqual([]);
  });
});
