import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, useWindowDimensions } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../auth";
import * as api from "../api";
import { Card, Button, Input, Badge, Alert } from "../ui";
import { colors, spacing, fontFamily, radii } from "../theme";
import type { RootStackParamList } from "../../App";

type Props = NativeStackScreenProps<RootStackParamList, "UsersList">;

export default function UsersListScreen({ navigation }: Props) {
  const { accessToken, user, logout, hasFeature } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 720; // por debajo de esto, se ve como lista de tarjetas

  const [items, setItems] = useState<api.UserListItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.listUsers(accessToken, { page: 1, page_size: 50 });
      setItems(res.items ?? []);
    } catch (e: any) {
      setError(e.message ?? "No se pudo cargar la lista de usuarios");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const canManage = hasFeature("IDENTITY_USER_MANAGE");

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Usuarios</Text>
          <Text style={styles.subtitle}>Hola, {user?.full_name}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm as any }}>
          {canManage && (
            <Button title="+ Nuevo usuario" onPress={() => navigation.navigate("UserForm")} />
          )}
          <Button title="Salir" variant="secondary" onPress={logout} />
        </View>
      </View>

      <Input label="Buscar" value={search} onChangeText={setSearch} placeholder="Nombre o correo" />

      {!!error && <Alert kind="error" message={error} />}

      {isWide && (
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 2 }]}>Nombre completo</Text>
          <Text style={[styles.th, { flex: 2 }]}>Correo</Text>
          <Text style={[styles.th, { flex: 1 }]}>Estado</Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(u) => u.id}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={{ gap: spacing.sm }}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate("UserDetail", { id: item.id })}>
            {isWide ? (
              <View style={styles.row}>
                <Text style={[styles.td, { flex: 2 }]}>{item.full_name}</Text>
                <Text style={[styles.td, { flex: 2 }]}>{item.email}</Text>
                <View style={{ flex: 1 }}>
                  <Badge active={item.is_active} />
                </View>
              </View>
            ) : (
              <Card style={styles.mobileCard}>
                <Text style={styles.mobileName}>{item.full_name}</Text>
                <Text style={styles.mobileEmail}>{item.email}</Text>
                <View style={{ marginTop: spacing.xs }}>
                  <Badge active={item.is_active} />
                </View>
              </Card>
            )}
          </Pressable>
        )}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No hay usuarios para mostrar</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: { fontFamily, fontSize: 22, fontWeight: "700", color: colors.textPrimary },
  subtitle: { fontFamily, fontSize: 13, color: colors.textSecondary },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
  },
  th: { fontFamily, fontSize: 12, fontWeight: "700", color: colors.textSecondary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  td: { fontFamily, fontSize: 14, color: colors.textPrimary },
  mobileCard: { padding: spacing.md },
  mobileName: { fontFamily, fontSize: 15, fontWeight: "600", color: colors.textPrimary },
  mobileEmail: { fontFamily, fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  empty: { fontFamily, color: colors.textSecondary, textAlign: "center", marginTop: spacing.xl },
});
