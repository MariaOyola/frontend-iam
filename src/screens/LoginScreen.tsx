import React, { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../auth";
import { ApiError } from "../api";
import { Card, Input, PasswordInput, Button, Alert } from "../ui";
import { colors, spacing, fontFamily } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      // La navegación a la app autenticada la resuelve App.tsx automáticamente
      // (cambia el stack cuando isAuthenticated pasa a true).
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError("No se pudo conectar con el servidor");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>SENA — Gestión de Horarios</Text>
        <Text style={styles.subtitle}>Plataforma académica</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Ingresar</Text>
        <Text style={styles.cardSubtitle}>Ingresa con tu correo institucional</Text>

        {!!error && <Alert kind="error" message={error} />}

        <Input
          label="Correo"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="tucorreo@sena.edu.co"
        />
        <PasswordInput label="Contraseña" value={password} onChangeText={setPassword} />

        <Text
          style={styles.link}
          onPress={() => navigation.navigate("ForgotPassword")}
          accessibilityRole="link"
        >
          ¿Olvidó su contraseña?
        </Text>

        <Button title="Ingresar" onPress={handleSubmit} loading={loading} fullWidth />

        <Text style={styles.legal}>
          Al ingresar aceptas las políticas de uso de la plataforma del SENA.
        </Text>
      </Card>
    </KeyboardAvoidingView>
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
  header: { alignItems: "center", marginBottom: spacing.xl },
  title: { fontFamily, fontSize: 20, fontWeight: "700", color: colors.textPrimary },
  subtitle: { fontFamily, fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  card: { width: "100%", maxWidth: 400 },
  cardTitle: { fontFamily, fontSize: 22, fontWeight: "700", color: colors.textPrimary },
  cardSubtitle: {
    fontFamily,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  link: {
    fontFamily,
    color: colors.brand,
    fontSize: 13,
    marginBottom: spacing.md,
    textAlign: "right",
  },
  legal: {
    fontFamily,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: "center",
  },
});
