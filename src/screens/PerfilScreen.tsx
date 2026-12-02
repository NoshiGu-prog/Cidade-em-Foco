import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/theme";

export function PerfilScreen() {
  const { user, signOut } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <View style={styles.page}>
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          Minha conta
        </Text>

        <Card mode="contained" style={styles.card}>
          <Card.Content style={styles.cardContent}>
            <View style={styles.avatar}>
              <UserRound color={colors.brandBlue} size={34} />
            </View>
            <View style={styles.details}>
              <Text variant="titleLarge" style={styles.name}>
                {user.nome}
              </Text>
              <View style={styles.infoRow}>
                <Mail color="#64717b" size={18} />
                <Text style={styles.infoText}>{user.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <ShieldCheck color={colors.brandGreen} size={18} />
                <Text style={styles.roleText}>
                  {user.role === "administrador" ? "Administrador" : "Cidadão"}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          icon={({ size, color }) => <LogOut size={size} color={color} />}
          onPress={signOut}
          style={styles.logoutButton}
          textColor="#a33b32"
        >
          Deslogar
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 24,
    paddingTop: 32,
    gap: 20,
  },
  title: {
    color: colors.brandBlue,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingVertical: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#e6f1f1",
    alignItems: "center",
    justifyContent: "center",
  },
  details: {
    flex: 1,
    gap: 10,
  },
  name: {
    color: "#243d4d",
    fontWeight: "bold",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    color: "#52616a",
    flexShrink: 1,
  },
  roleText: {
    color: colors.brandGreen,
    fontWeight: "600",
  },
  logoutButton: {
    alignSelf: "flex-start",
    borderColor: "#a33b32",
  },
});
