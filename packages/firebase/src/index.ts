import { initializeApp } from "firebase/app";

function env(name: string): string {
  const value =
    (typeof process !== "undefined" &&
      (process.env[`EXPO_PUBLIC_${name}`] ?? process.env[`VITE_${name}`])) ||
    undefined;
  if (!value) {
    throw new Error(
      `Missing Firebase config "${name}". Set EXPO_PUBLIC_${name} (or VITE_${name}) in your .env file.`
    );
  }
  return value;
}

const firebaseConfig = {
  apiKey: env("FIREBASE_API_KEY"),
  authDomain: env("FIREBASE_AUTH_DOMAIN"),
  projectId: env("FIREBASE_PROJECT_ID"),
  storageBucket: env("FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: env("FIREBASE_MESSAGING_SENDER_ID"),
  appId: env("FIREBASE_APP_ID")
};

export const app = initializeApp(firebaseConfig);

export { getAuthErrorMessage } from "./authErrors";
export { signInWithEmail, signUpWithEmail, signOutUser } from "./authApi";
