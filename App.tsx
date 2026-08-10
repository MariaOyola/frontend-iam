import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer, LinkingOptions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "./src/auth";
import { colors } from "./src/theme";

import LoginScreen from "./src/screens/LoginScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";
import ResetPasswordScreen from "./src/screens/ResetPasswordScreen";
import UsersListScreen from "./src/screens/UsersListScreen";
import UserFormScreen from "./src/screens/UserFormScreen";
import UserDetailScreen from "./src/screens/UserDetailScreen";

// Todas las rutas de la app en un solo lugar (así se ve el flujo completo
// del prompt de diseño de un vistazo, sin ir a buscar carpeta por carpeta).
export type RootStackParamList = {
  Login: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token?: string };
  UsersList: undefined;
  UserForm: undefined;
  UserDetail: { id: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Permite abrir /reset-password?token=xxx directo desde el navegador (web)
// o desde un deep link iam://reset-password?token=xxx en móvil.
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["iam://", "http://localhost:8081", "https://localhost:8081"],
  config: {
    screens: {
      Login: "login",
      ForgotPassword: "forgot-password",
      ResetPassword: "reset-password",
      UsersList: "users",
      UserForm: "users/new",
      UserDetail: "users/:id",
    },
  },
};

function Navigation() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) return null; // podría ser un splash simple

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerTintColor: colors.brand }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ title: "Recuperar contraseña" }}
            />
            <Stack.Screen
              name="ResetPassword"
              component={ResetPasswordScreen}
              options={{ title: "Nueva contraseña" }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="UsersList" component={UsersListScreen} options={{ title: "Usuarios" }} />
            <Stack.Screen name="UserForm" component={UserFormScreen} options={{ title: "Nuevo usuario" }} />
            <Stack.Screen name="UserDetail" component={UserDetailScreen} options={{ title: "Detalle de usuario" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Navigation />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
