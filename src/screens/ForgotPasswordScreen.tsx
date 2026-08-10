import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as api from "../api";
import { Card, Input, Button, Alert } from "../ui";
import { colors, spacing, fontFamily } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      // El contrato SIEMPRE responde 202, exista o no el email — por diseño
      // de seguridad no revelamos si una cuenta existe.
      await api.requestPasswordReset(email.trim());
    } finally {
      setLoading(false);
      setSent(true);
    }
  }

  return (
    <View style={styles.screen}>
      <Card style={styles.card}>
        <Text style={styles.title}>Recuperar contraseña</Text>
        <Text style={styles.subtitle}>
          Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
        </Text>

        {sent && (
          <Alert
            kind="success"
            message="Si el correo está registrado, recibirás un enlace en unos minutos."
          />
        )}

        <Input
          label="Correo"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="tucorreo@sena.edu.co"
        />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <Button title="Volver a ingresar" variant="secondary" onPress={() => navigation.navigate("Login")} fullWidth />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Enviar enlace" onPress={handleSubmit} loading={loading} fullWidth />
          </View>
        </View>

        {sent && (
          <Text
            style={styles.link}
            onPress={() => navigation.navigate("ResetPassword", { token: "" })}
          >
            Ya tengo el token / código →
          </Text>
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
  title: { fontFamily, fontSize: 22, fontWeight: "700", color: colors.textPrimary },
  subtitle: {
    fontFamily,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  row: { flexDirection: "row", marginTop: spacing.sm },
  link: {
    fontFamily,
    color: colors.brand,
    fontSize: 13,
    marginTop: spacing.md,
    textAlign: "center",
  },
});
