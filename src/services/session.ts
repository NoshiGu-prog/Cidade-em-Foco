import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const SESSION_KEY = "cidade-em-foco.session";

export type UserRole = "administrador" | "cidadão";

export type UserProfile = {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
};

export async function getStoredSession(): Promise<UserProfile | null> {
  const storedValue =
    Platform.OS === "web"
      ? window.localStorage.getItem(SESSION_KEY)
      : await AsyncStorage.getItem(SESSION_KEY);

  if (!storedValue) {
    return null;
  }

  if (storedValue === "authenticated") {
    return null;
  }

  const session: unknown = JSON.parse(storedValue);
  if (
    typeof session === "object" &&
    session !== null &&
    "user" in session &&
    typeof session.user === "object" &&
    session.user !== null &&
    "id" in session.user &&
    typeof session.user.id === "string" &&
    "nome" in session.user &&
    typeof session.user.nome === "string" &&
    "email" in session.user &&
    typeof session.user.email === "string" &&
    "role" in session.user &&
    (session.user.role === "administrador" || session.user.role === "cidadão")
  ) {
    return {
      id: session.user.id,
      nome: session.user.nome,
      email: session.user.email,
      role: session.user.role,
    };
  }

  return null;
}

export async function saveSession(user: UserProfile): Promise<void> {
  const session = JSON.stringify({ user });

  if (Platform.OS === "web") {
    window.localStorage.setItem(SESSION_KEY, session);
    return;
  }

  await AsyncStorage.setItem(SESSION_KEY, session);
}

export async function clearSession(): Promise<void> {
  if (Platform.OS === "web") {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }

  await AsyncStorage.removeItem(SESSION_KEY);
}
