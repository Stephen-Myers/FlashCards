import React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme, type ThemeColors } from "../themeContext";
import { useAuth } from "../authContext";

type Mode = "signIn" | "signUp";

function labelStyle(color: string): TextStyle {
  return {
    fontSize: 13,
    fontWeight: "600",
    color,
    marginBottom: 6
  };
}

function inputStyle(colors: ThemeColors): TextStyle {
  return {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.inputSurface,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 17
  };
}

export function AuthScreen() {
  const { colors } = useAppTheme();
  const { signIn, signUp } = useAuth();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = React.useState<Mode>("signIn");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const title = mode === "signIn" ? "Sign in" : "Create account";
  const submitLabel = mode === "signIn" ? "Sign in" : "Create account";
  const switchLabel =
    mode === "signIn" ? "Need an account? Create one" : "Already have an account? Sign in";

  async function onSubmit() {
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
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setMode((m) => (m === "signIn" ? "signUp" : "signIn"));
    setError(null);
    setConfirmPassword("");
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 48,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
          justifyContent: "center"
        }}
      >
        <Text style={{ fontSize: 28, fontWeight: "700", color: colors.text, marginBottom: 8 }}>
          Flash Cards
        </Text>
        <Text style={{ fontSize: 17, color: colors.textSecondary, marginBottom: 28 }}>{title}</Text>

        <Text style={labelStyle(colors.textSecondary)}>Email</Text>
        <TextInput
          accessibilityLabel="Email"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          value={email}
          onChangeText={setEmail}
          editable={!submitting}
          placeholder="you@example.com"
          placeholderTextColor={colors.placeholder}
          style={inputStyle(colors)}
        />

        <Text style={[labelStyle(colors.textSecondary), { marginTop: 16 }]}>Password</Text>
        <TextInput
          accessibilityLabel="Password"
          autoCapitalize="none"
          autoComplete={mode === "signIn" ? "password" : "new-password"}
          textContentType={mode === "signIn" ? "password" : "newPassword"}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!submitting}
          placeholder="••••••••"
          placeholderTextColor={colors.placeholder}
          style={inputStyle(colors)}
        />

        {mode === "signUp" ? (
          <>
            <Text style={[labelStyle(colors.textSecondary), { marginTop: 16 }]}>Confirm password</Text>
            <TextInput
              accessibilityLabel="Confirm password"
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!submitting}
              placeholder="••••••••"
              placeholderTextColor={colors.placeholder}
              style={inputStyle(colors)}
            />
          </>
        ) : null}

        {error ? (
          <Text style={{ color: "#ff3b30", marginTop: 14, fontSize: 15 }}>{error}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
          onPress={onSubmit}
          disabled={submitting}
          style={({ pressed }) => ({
            marginTop: 24,
            backgroundColor: colors.accent,
            borderRadius: 10,
            paddingVertical: 14,
            alignItems: "center",
            opacity: submitting ? 0.7 : pressed ? 0.85 : 1
          })}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={{ color: "#ffffff", fontSize: 17, fontWeight: "600" }}>{submitLabel}</Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={switchMode}
          disabled={submitting}
          style={{ marginTop: 20, alignItems: "center", paddingVertical: 8 }}
        >
          <Text style={{ color: colors.accent, fontSize: 15 }}>{switchLabel}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
