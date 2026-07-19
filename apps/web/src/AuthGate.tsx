import React from "react";
import { useAuth } from "./AuthContext";

type Mode = "signIn" | "signUp";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, initializing, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = React.useState<Mode>("signIn");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  if (initializing) {
    return <p style={{ padding: 24 }}>Loading…</p>;
  }

  if (!user) {
    async function onSubmit(e: React.FormEvent) {
      e.preventDefault();
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        setError("Enter email and password.");
        return;
      }
      if (mode === "signUp" && password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setError(null);
      setSubmitting(true);
      try {
        if (mode === "signIn") {
          await signIn(trimmedEmail, password);
        } else {
          await signUp(trimmedEmail, password);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setSubmitting(false);
      }
    }

    return (
      <div style={{ maxWidth: 360, margin: "48px auto", padding: 16 }}>
        <h1 style={{ marginBottom: 8 }}>Flash Cards</h1>
        <p style={{ marginBottom: 24 }}>{mode === "signIn" ? "Sign in" : "Create account"}</p>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 4 }}>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
          </label>
          <label style={{ display: "grid", gap: 4 }}>
            Password
            <input
              type="password"
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
          </label>
          {mode === "signUp" ? (
            <label style={{ display: "grid", gap: 4 }}>
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
              />
            </label>
          ) : null}
          {error ? <p style={{ color: "#c62828", margin: 0 }}>{error}</p> : null}
          <button type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : mode === "signIn" ? "Sign in" : "Create account"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "signIn" ? "signUp" : "signIn"));
            setError(null);
            setConfirmPassword("");
          }}
          disabled={submitting}
          style={{ marginTop: 16, background: "none", border: "none", color: "#1565c0", cursor: "pointer" }}
        >
          {mode === "signIn" ? "Need an account? Create one" : "Already have an account? Sign in"}
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        style={{
          maxWidth: 480,
          margin: "0 auto",
          padding: "8px 16px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          fontSize: 14
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</span>
        <button type="button" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
      {children}
    </>
  );
}
