import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../auth";
import * as api from "../api";
import { Card, Button, Badge, Alert, Input } from "../ui";
import { colors, spacing, fontFamily, radii } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "UserDetail">;
type Tab = "profile" | "roles" | "sessions";

const ASSIGNABLE_ROLES = [
  "SYSTEM_ADMIN",
  "CENTER_DIRECTOR",
  "COORDINATOR",
  "AREA_LEADER",
  "INSTRUCTOR",
  "LEARNER",
  "ADMIN_STAFF",
];

export default function UserDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { accessToken, hasFeature } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const [detail, setDetail] = useState<api.UserDetail | null>(null);
  const [sessions, setSessions] = useState<api.SessionItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [roleToAssign, setRoleToAssign] = useState(ASSIGNABLE_ROLES[4]);

  const canManage = hasFeature("IDENTITY_USER_MANAGE");
  const canAssignRole = hasFeature("IDENTITY_ROLE_ASSIGN");

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      const d = await api.getUser(accessToken, id);
      setDetail(d);
    } catch (e: any) {
      setError(e.message ?? "No se pudo cargar el usuario");
    }
  }, [accessToken, id]);

  const loadSessions = useCallback(async () => {
    if (!accessToken) return;
    try {
      const s = await api.listSessions(accessToken, id);
      setSessions(s ?? []);
    } catch {
      setSessions([]);
    }
  }, [accessToken, id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab === "sessions") loadSessions();
  }, [tab, loadSessions]);

  async function handleDeactivate() {
    if (!accessToken) return;
    await api.deactivateUser(accessToken, id);
    load();
  }

  async function handleAssignRole() {
    if (!accessToken) return;
    await api.assignRole(accessToken, id, { role_name: roleToAssign });
    load();
  }

  async function handleRevokeRole(roleName: string) {
    if (!accessToken) return;
    await api.revokeRole(accessToken, id, roleName);
    load();
  }

  if (!detail) {
    return (
      <View style={styles.screen}>
        {error ? <Alert kind="error" message={error} /> : <Text style={{ fontFamily }}>Cargando…</Text>}
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>
              {detail.first_name} {detail.last_name}
            </Text>
            <Text style={styles.email}>{detail.email}</Text>
          </View>
          <Badge active={detail.is_active} />
        </View>

        <View style={styles.tabs}>
          {(["profile", "roles", "sessions"] as Tab[]).map((t) => (
            <Text
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tab, tab === t && styles.tabActive]}
            >
              {t === "profile" ? "Perfil" : t === "roles" ? "Roles" : "Sesiones"}
            </Text>
          ))}
        </View>

        {tab === "profile" && (
          <View>
            <Text style={styles.row}>Tipo de actor: {detail.actor_type}</Text>
            <Text style={styles.row}>Sesiones activas: {detail.active_sessions}</Text>
            {canManage && detail.is_active && (
              <Button title="Desactivar usuario" variant="danger" onPress={handleDeactivate} />
            )}
          </View>
        )}

        {tab === "roles" && (
          <View>
            {detail.roles.length === 0 && <Text style={styles.empty}>Sin roles asignados</Text>}
            {detail.roles.map((r) => (
              <View key={r.role_name} style={styles.chipRow}>
                <Text style={styles.chip}>
                  {r.role_name}
                  {r.training_center_id ? ` · centro: ${r.training_center_id}` : ""}
                </Text>
                {canAssignRole && (
                  <Text style={styles.revoke} onPress={() => handleRevokeRole(r.role_name)}>
                    Revocar
                  </Text>
                )}
              </View>
            ))}

            {canAssignRole && (
              <View style={styles.assignBox}>
                <Text style={styles.selectLabel}>Asignar rol</Text>
                <View style={styles.chipsWrap}>
                  {ASSIGNABLE_ROLES.map((r) => (
                    <Text
                      key={r}
                      onPress={() => setRoleToAssign(r)}
                      style={[styles.roleOption, roleToAssign === r && styles.roleOptionActive]}
                    >
                      {r}
                    </Text>
                  ))}
                </View>
                <Button title="Asignar rol" onPress={handleAssignRole} />
              </View>
            )}
          </View>
        )}

        {tab === "sessions" && (
          <View>
            {sessions.length === 0 && <Text style={styles.empty}>Sin sesiones activas</Text>}
            {sessions.map((s) => (
              <View key={s.id} style={styles.sessionRow}>
                <Text style={styles.row}>Dispositivo: {s.device_hint ?? "—"}</Text>
                <Text style={styles.row}>IP: {s.ip_address ?? "—"}</Text>
                <Text style={styles.row}>Creada: {new Date(s.created_at).toLocaleString()}</Text>
                <Text style={styles.row}>Expira: {new Date(s.expires_at).toLocaleString()}</Text>
              </View>
            ))}
          </View>
        )}

        <Button title="Volver" variant="secondary" onPress={() => navigation.goBack()} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, backgroundColor: colors.background, padding: spacing.lg, alignItems: "center" },
  card: { width: "100%", maxWidth: 560, gap: spacing.sm as any },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  name: { fontFamily, fontSize: 20, fontWeight: "700", color: colors.textPrimary },
  email: { fontFamily, fontSize: 13, color: colors.textSecondary },
  tabs: { flexDirection: "row", borderBottomWidth: 1, borderColor: colors.border, marginVertical: spacing.md },
  tab: {
    fontFamily,
    fontSize: 14,
    color: colors.textSecondary,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tabActive: { color: colors.brand, borderBottomWidth: 2, borderColor: colors.brand, fontWeight: "600" },
  row: { fontFamily, fontSize: 14, color: colors.textPrimary, marginBottom: 6 },
  empty: { fontFamily, color: colors.textSecondary, marginBottom: spacing.md },
  chipRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  chip: { fontFamily, fontSize: 13, color: colors.textPrimary },
  revoke: { fontFamily, fontSize: 12, color: colors.error },
  assignBox: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderColor: colors.border },
  selectLabel: { fontFamily, fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 6 },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 as any, marginBottom: spacing.md },
  roleOption: {
    fontFamily,
    fontSize: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textSecondary,
  },
  roleOptionActive: { backgroundColor: colors.brandSoftBg, borderColor: colors.brand, color: colors.brand },
  sessionRow: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
});
