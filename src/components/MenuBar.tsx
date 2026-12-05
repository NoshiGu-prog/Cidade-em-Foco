import {
  Bell,
  ChartColumnIncreasing,
  Map,
  Newspaper,
  Plus,
  UserRound,
} from "lucide-react-native";
import * as React from "react";
import { StyleSheet, View } from "react-native";
import { BottomNavigation, Button } from "react-native-paper";
import { FeedMapaScreen } from "../screens/FeedMapa/FeedMapaScreen";
// Mere Helen: importa a nova tela de lista de ocorrências.
import { DashboardScreen } from "../screens/Dashboard/DashboardScreen";
import { ListaOcorrenciasScreen } from "../screens/ListaOcorrenciasScreen";
import { RegistroOcorrenciaScreen } from "../screens/RegistroOcorrenciaScreen";
import { colors } from "../theme/theme";
import type { OcorrenciaType } from "../types/ocorrencia";
import { RouteType } from "../types/routes";
import { ocorrenciasMock } from "./mock";
import { AcompanhamentoStatusScreen } from "../screens/AcompanhamentoStatusScreen";
import { useAuth } from "../context/AuthContext";

// Mantém os registros locais sincronizados com a lista do Feed.
import {
  carregarOcorrencias,
  salvarOcorrencias,
} from "../services/ocorrenciasStorage";

const PerfilScreen = () => {
  const { signOut } = useAuth();

  return (
    <View style={styles.profileScreen}>
      <Button mode="contained" onPress={signOut}>
        Sair da conta
      </Button>
    </View>
  );
};

export const MenuBar = () => {
  const [index, setIndex] = React.useState(0);
  const [ocorrencias, setOcorrencias] =
    React.useState<OcorrenciaType[]>(ocorrenciasMock);

  // Item 10: permite que o Feed releia os dados depois de um cadastro.
  const [versaoFeed, setVersaoFeed] = React.useState(0);

  const adicionarOcorrencia = async (ocorrencia: OcorrenciaType) => {
    const listaSalva = await carregarOcorrencias();
    const novaLista = [ocorrencia, ...(listaSalva ?? ocorrenciasMock)];

    await salvarOcorrencias(novaLista);
    setOcorrencias(novaLista);

    // Item 10: atualiza o Feed e abre a primeira aba após gravar.
    setVersaoFeed((versaoAtual) => versaoAtual + 1);
    setIndex(0);
  };

  const routes = [
    {
      key: "feed",
      title: "Feed",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Newspaper color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Newspaper color={color} size={size} />
      ),
    },
    {
      key: "mapa",
      title: "Mapa",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Map color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Map color={color} size={size} />
      ),
    },
    {
      key: "registrar",
      title: "Registrar",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Plus color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Plus color={color} size={size} />
      ),
    },
    {
      key: "notifications",
      title: "Status",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Bell color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <Bell color={color} size={size} />
      ),
    },
    {
      key: "dashboard",
      title: "Dashboard",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <ChartColumnIncreasing color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <ChartColumnIncreasing color={color} size={size} />
      ),
    },
    {
      key: "perfil",
      title: "Perfil",
      focusedIcon: ({ color, size }: { color: string; size: number }) => (
        <UserRound color={color} size={size + 6} />
      ),
      unfocusedIcon: ({ color, size }: { color: string; size: number }) => (
        <UserRound color={color} size={size} />
      ),
    },
  ];

  const renderScene = ({ route }: { route: { key: RouteType } }) => {
    switch (route.key) {
      case "feed":
        // Item 10: a nova chave faz o Feed recarregar a lista e limpar a busca.
        return (
          <ListaOcorrenciasScreen
            key={versaoFeed}
            ocorrencias={ocorrencias}
          />
        );
      case "mapa":
        return <FeedMapaScreen />;
      case "registrar":
        return <RegistroOcorrenciaScreen onRegister={adicionarOcorrencia} />;
      case "notifications":
        return <AcompanhamentoStatusScreen ocorrencias={ocorrencias} />;
      case "dashboard":
        return <DashboardScreen />;
      case "perfil":
        return <PerfilScreen />;
      default:
        return <FeedMapaScreen />;
    }
  };

  return (
    <BottomNavigation
      theme={{
        colors: {
          secondaryContainer: "transparent",
          onSecondaryContainer: "white",
        },
      }}
      barStyle={styles.bottomBar}
      navigationState={{ index, routes: routes as never }}
      onIndexChange={setIndex}
      renderScene={renderScene}
    />
  );
};

const styles = StyleSheet.create({
  profileScreen: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  bottomBar: {
    backgroundColor: colors.brandBlue,
    elevation: 0,
    shadowOpacity: 0,
  },
});

export default MenuBar;
