import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../auth";
import * as api from "../api";
import { ApiError } from "../api";
import { Card, Input, Button, Alert } from "../ui";
import { colors, spacing, fontFamily } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "UserForm">;

const ACTOR_TYPES = ["USER", "INSTRUCTOR", "LEARNER"];
const ROLES = [
  "SYSTEM_ADMIN",
  "CENTER_DIRECTOR",
  "COORDINATOR",
  "AREA_LEADER",
  "INSTRUCTOR",
  "LEARNER",
  "ADMIN_STAFF",
];

export default function UserFormScreen({ navigation }: Props) {
  const { accessToken } = useAuth();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [actorType, setActorType] = useState("INSTRUCTOR");
  const [initialRole, setInitialRole] = useState("INSTRUCTOR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ email: string; temporaryPassword: string } | null>(null);

  async function handleSubmit() {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.createUser(accessToken, {
        email: email.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        actor_type: actorType,
        initial_role: initialRole,
      });
      setCreated({ email: res.email, temporaryPassword: res.temporary_password });
    } catch (e) {
      if (e instanceof ApiError) {
        setError(
          e.code === "EMAIL_ALREADY_EXISTS"
            ? "Este correo ya está registrado"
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
    <ScrollView contentContainerStyle={styles.screen}>
      <Card style={styles.card}>
        <Text style={styles.title}>Nuevo usuario</Text>

        {!!error && <Alert kind="error" message={error} />}
        {created && (
          <Alert
            kind="success"
            message={`Usuario creado. Contraseña temporal: ${created.temporaryPassword}`}
          />
        )}

        {!created && (
          <>
            <Input label="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <Input label="Nombre" value={firstName} onChangeText={setFirstName} />
            <Input label="Apellido" value={lastName} onChangeText={setLastName} />

            <Text style={styles.selectLabel}>Tipo de actor</Text>
            <View style={styles.chipsRow}>
              {ACTOR_TYPES.map((t) => (
                <Text
                  key={t}
                  onPress={() => setActorType(t)}
                  style={[styles.chip, actorType === t && styles.chipActive]}
                >
                  {t}
                </Text>
              ))}
            </View>

            <Text style={styles.selectLabel}>Rol inicial</Text>
            <View style={styles.chipsRow}>
              {ROLES.map((r) => (
                <Text
                  key={r}
                  onPress={() => setInitialRole(r)}
                  style={[styles.chip, initialRole === r && styles.chipActive]}
                >
                  {r}
                </Text>
              ))}
            </View>

            <Button title="Crear usuario" onPress={handleSubmit} loading={loading} fullWidth />
          </>
        )}

        <Button
          title={created ? "Volver a la lista" : "Cancelar"}
          variant="secondary"
          onPress={() => navigation.goBack()}
          fullWidth
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    alignItems: "center",
  },
  card: { width: "100%", maxWidth: 480, gap: spacing.sm as any },
  title: { fontFamily, fontSize: 20, fontWeight: "700", color: colors.textPrimary, marginBottom: spacing.md },
  selectLabel: { fontFamily, fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 6 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 as any, marginBottom: spacing.md },
  chip: {
    fontFamily,
    fontSize: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textSecondary,
  },
  chipActive: {
    backgroundColor: colors.brandSoftBg,
    borderColor: colors.brand,
    color: colors.brand,
    fontWeight: "600",
  },
});
