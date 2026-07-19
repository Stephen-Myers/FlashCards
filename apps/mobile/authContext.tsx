import React from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  getAuthErrorMessage,
  signInWithEmail,
  signOutUser,
  signUpWithEmail
} from "@flashcards/firebase";
import { auth } from "./firebaseAuth";

type AuthContextValue = {
  user: User | null;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [initializing, setInitializing] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      async signIn(email, password) {
        try {
          await signInWithEmail(auth, email, password);
        } catch (error) {
          throw new Error(getAuthErrorMessage(error));
        }
      },
      async signUp(email, password) {
        try {
          await signUpWithEmail(auth, email, password);
        } catch (error) {
          throw new Error(getAuthErrorMessage(error));
        }
      },
      async signOut() {
        try {
          await signOutUser(auth);
        } catch (error) {
          throw new Error(getAuthErrorMessage(error));
        }
      }
    }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
