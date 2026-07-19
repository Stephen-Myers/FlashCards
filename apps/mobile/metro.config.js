const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const fs = require("fs");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

/** Keep EXPO_PUBLIC_* available when Metro starts without re-reading app.config. */
function loadRootEnv() {
  const envPath = path.resolve(workspaceRoot, ".env");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadRootEnv();

const config = getDefaultConfig(projectRoot);
/** Keep Expo defaults (required for expo-doctor) and add monorepo root for workspace packages. */
const defaultWatchFolders = config.watchFolders ?? [projectRoot];
config.watchFolders = [...defaultWatchFolders, workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules")
];
/** Avoid Firebase dual-package (ESM/CJS) auth registration failures on RN. */
config.resolver.unstable_enablePackageExports = false;

const coreEntry = path.resolve(workspaceRoot, "packages/core/src/index.ts");
const firebaseEntry = path.resolve(workspaceRoot, "packages/firebase/src/index.ts");

const upstreamResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform, ...rest) => {
  if (moduleName === "@flashcards/core") {
    return { filePath: coreEntry, type: "sourceFile" };
  }
  if (moduleName === "@flashcards/firebase") {
    return { filePath: firebaseEntry, type: "sourceFile" };
  }
  if (typeof upstreamResolveRequest === "function") {
    return upstreamResolveRequest(context, moduleName, platform, ...rest);
  }
  if (context != null && typeof context.resolveRequest === "function") {
    return context.resolveRequest(context, moduleName, platform);
  }
  throw new Error(
    `[metro.config] Cannot resolve "${moduleName}": no upstream resolveRequest (Metro / Expo version mismatch).`
  );
};

module.exports = config;
