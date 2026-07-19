import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAuth, initializeAuth } from "firebase/auth";
import { app } from "@flashcards/firebase";

// getReactNativePersistence exists in the React Native Auth bundle; public TS types often omit it.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getReactNativePersistence } = require("firebase/auth") as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => unknown;
};

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage) as never
    });
  } catch {
    // Hot reload / already initialized
    return getAuth(app);
  }
}

export const auth = createAuth();
