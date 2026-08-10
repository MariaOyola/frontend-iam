import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as api from "../api";
import { ApiError } from "../api";
import { Card, Input, PasswordInput, Button, Alert } from "../ui";
import { colors, spacing, fontFamily } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "ResetPassword">;

function passwordStrength(pw: string): { label: string; color: string } {
  if (pw.length === 0) return { label: "", color: colors.textSecondary };
  if (pw.length < 8) return { label: "Débil", color: colors.error };
  const hasNumber = /\d/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const score = [hasNumber, hasUpper, hasSymbol].filter(Boolean).length;
  if (score >= 2) return { label: "Fuerte", color: colors.success };
  return { label: "Media", color: colors.warning };
}

export default function ResetPasswordScreen({ route, navigation }: Props) {
  const [token, setToken] = useState(route.params?.token ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const strength = passwordStrength(password);

  async function handleSubmit() {
    setError(null);
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    setLoading(true);
    try {
      await api.confirmPasswordReset(token.trim(), password);
      setDone(true);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(
          e.code === "RESET_TOKEN_EXPIRED"
            ? "El enlace expiró o ya fue usado. Solicita uno nuevo."
            : e.message
        );
      } else {
        setError("No se pudo conectar con el servidor");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Card style={styles.card}>
        <Text style={styles.title}>Definir nueva contraseña</Text>

        {!!error && <Alert kind="error" message={error} />}
        {done && (
          <Alert kind="success" message="Tu contraseña se actualizó. Ya puedes ingresar." />
        )}

        {!done && (
          <>
            <Input
              label="Token recibido por correo"
              value={token}
              onChangeText={setToken}
              autoCapitalize="none"
              placeholder="Pega aquí el token del correo"
            />
            <PasswordInput label="Nueva contraseña" value={password} onChangeText={setPassword} />
            {!!strength.label && (
              <Text style={[styles.strength, { color: strength.color }]}>
                Fortaleza: {strength.label}
              </Text>
            )}
            <PasswordInput label="Confirmar contraseña" value={confirm} onChangeText={setConfirm} />

            <Button title="Guardar" onPress={handleSubmit} loading={loading} fullWidth />
          </>
        )}

        {done && (
          <Button title="Ir a ingresar" onPress={() => navigation.navigate("Login")} fullWidth />
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.brandSoftBg,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  card: { width: "100%", maxWidth: 420 },
  title: { fontFamily, fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: spacing.lg },
  strength: { fontFamily, fontSize: 12, marginTop: -8, marginBottom: spacing.md },
});
