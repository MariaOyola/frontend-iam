// Componentes base reutilizables de todo el módulo IAM.
// Deliberadamente viven en un solo archivo (pediste "menos carpetas") —
// si el proyecto crece, esto es lo primero que se dividiría en /components.
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInputProps,
} from "react-native";
import { colors, radii, spacing, fontFamily } from "./theme";

// ---------- Card ----------
export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ---------- Button ----------
type ButtonVariant = "primary" | "secondary" | "danger";

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = false,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "primary" && styles.buttonPrimary,
        variant === "secondary" && styles.buttonSecondary,
        variant === "danger" && styles.buttonDanger,
        fullWidth && { alignSelf: "stretch" },
        pressed && !isDisabled && { opacity: 0.85 },
        isDisabled && { opacity: 0.6 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" ? colors.brand : "#fff"} />
      ) : (
        <Text
          style={[
            styles.buttonText,
            variant === "secondary" && { color: colors.brand },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

// ---------- Input ----------
export function Input({
  label,
  error,
  ...props
}: { label: string; error?: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label} nativeID={`${label}-label`}>
        {label}
      </Text>
      <TextInput
        style={[styles.input, error && { borderColor: colors.error }]}
        placeholderTextColor={colors.textSecondary}
        accessibilityLabelledBy={`${label}-label`}
        {...props}
      />
      {!!error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

// ---------- PasswordInput (con toggle mostrar/ocultar) ----------
export function PasswordInput({
  label,
  value,
  onChangeText,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label} nativeID={`${label}-label`}>
        {label}
      </Text>
      <View style={styles.passwordRow}>
        <TextInput
          style={[styles.input, { flex: 1, borderWidth: 0 }, error && { borderColor: colors.error }]}
          secureTextEntry={!visible}
          value={value}
          onChangeText={onChangeText}
          accessibilityLabelledBy={`${label}-label`}
          autoCapitalize="none"
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          style={styles.passwordToggle}
        >
          <Text style={{ color: colors.brand, fontFamily }}>{visible ? "Ocultar" : "Mostrar"}</Text>
        </Pressable>
      </View>
      {!!error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

// ---------- Alert ----------
type AlertKind = "success" | "error" | "warning" | "info";

export function Alert({ kind, message }: { kind: AlertKind; message: string }) {
  const map = {
    success: { bg: colors.successBg, fg: colors.success },
    error: { bg: colors.errorBg, fg: colors.error },
    warning: { bg: colors.warningBg, fg: colors.warning },
    info: { bg: colors.infoBg, fg: colors.info },
  }[kind];
  return (
    <View style={[styles.alert, { backgroundColor: map.bg }]}>
      <Text style={[styles.alertText, { color: map.fg }]}>{message}</Text>
    </View>
  );
}

// ---------- Badge ----------
export function Badge({ active }: { active: boolean }) {
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: active ? colors.successBg : colors.surfaceMuted },
      ]}
    >
      <Text style={{ color: active ? colors.success : colors.textSecondary, fontFamily, fontSize: 12 }}>
        {active ? "Activo" : "Inactivo"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    // sombra suave (web + native)
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  button: {
    borderRadius: radii.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: { backgroundColor: colors.brand },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonDanger: { backgroundColor: colors.error },
  buttonText: { color: "#fff", fontFamily, fontWeight: "600", fontSize: 15 },
  field: { marginBottom: spacing.md },
  label: {
    fontFamily,
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  passwordToggle: { paddingHorizontal: 12 },
  fieldError: { color: colors.error, fontSize: 12, marginTop: 4, fontFamily },
  alert: {
    borderRadius: radii.sm,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  alertText: { fontFamily, fontSize: 14 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
});
