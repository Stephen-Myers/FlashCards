import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { createWebStorageProvider } from "./storage";
import type { StorageProvider } from "@flashcards/core";
import { ThemeProvider } from "./ThemeContext";
import { AuthProvider, useAuth } from "./AuthContext";
import { AuthGate } from "./AuthGate";

export const StorageContext = React.createContext<StorageProvider | null>(null);

export function useStorage(): StorageProvider {
  const ctx = React.useContext(StorageContext);
  if (!ctx) {
    throw new Error("StorageContext not provided");
  }
  return ctx;
}

function AuthenticatedApp() {
  const { user } = useAuth();
  const storage = React.useMemo(
    () => (user ? createWebStorageProvider(user.uid) : null),
    [user]
  );

  if (!user || !storage) {
    return null;
  }

  return (
    <StorageContext.Provider value={storage} key={user.uid}>
      <App />
    </StorageContext.Provider>
  );
}

const rootElement = document.getElementById("root")!;
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <AuthGate>
          <AuthenticatedApp />
        </AuthGate>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
