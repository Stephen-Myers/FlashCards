import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const monorepoRoot = path.resolve(__dirname, "../..");

export default defineConfig(({ mode }) => {
  // Load root .env so EXPO_PUBLIC_* Firebase vars work for web too.
  const env = loadEnv(mode, monorepoRoot, ["EXPO_PUBLIC_", "VITE_"]);
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }

  return {
    plugins: [react()],
    envDir: monorepoRoot,
    envPrefix: ["EXPO_PUBLIC_", "VITE_"],
    resolve: {
      alias: {
        "@flashcards/core": path.resolve(__dirname, "../../packages/core/src/index.ts"),
        "@flashcards/firebase": path.resolve(__dirname, "../../packages/firebase/src/index.ts")
      }
    },
    define: {
      "process.env.EXPO_PUBLIC_FIREBASE_API_KEY": JSON.stringify(env.EXPO_PUBLIC_FIREBASE_API_KEY ?? ""),
      "process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN": JSON.stringify(
        env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? ""
      ),
      "process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID": JSON.stringify(
        env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? ""
      ),
      "process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET": JSON.stringify(
        env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? ""
      ),
      "process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": JSON.stringify(
        env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? ""
      ),
      "process.env.EXPO_PUBLIC_FIREBASE_APP_ID": JSON.stringify(env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "")
    },
    server: {
      port: 5173
    }
  };
});
