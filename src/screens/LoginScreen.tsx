import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import { Button } from "react-native-paper";
import { useAppSnackbar } from "../components/AppSnackbar";
import { InputPassword } from "../components/inputs/PasswordInput";
import { InputText } from "../components/inputs/TextInput";
import { LogoWithText } from "../components/logotext";
import { useAuth } from "../context/AuthContext";
import { entrar, mensagemErroAuth } from "../services/authApi";
import { colors } from "../theme/theme";
import { useAppNavigation } from "../types/general";
import { loginSchema, type LoginFormData } from "../validation/schemas";

export function LoginScreen() {
  const navigation = useAppNavigation();
  const { signIn } = useAuth();
  const { showSnackbar } = useAppSnackbar();

  const onSubmit = async (data: LoginFormData) => {
    try {
      const user = await entrar(data);
      await signIn(user);
    } catch (error) {
      showSnackbar(
        mensagemErroAuth(error, "Não foi possível concluir o login."),
      );
    }
  };

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      senha: "",
    },
  });

  return (
    <FormProvider {...form}>
      <View
        style={{
          flex: 1,
          alignContent: "center",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
          padding: 30,
          gap: 60,
        }}
      >
        <LogoWithText text1="Cidade" text2="em" text3="Foco" />
        <View
          style={{
            flexDirection: "column",
            width: "100%",
            display: "flex",
            gap: 80,
          }}
        >
          <View
            style={{
              flexDirection: "column",
              width: "100%",
              display: "flex",
              gap: 20,
            }}
          >
            <Button
              mode="outlined"
              onPress={() => {
                showSnackbar("Login com Google não implementado ainda.");
              }}
            >
              Entrar com Google
            </Button>

            <InputText
              name="email"
              label="E-mail"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <InputPassword name="senha" label="Senha" />
          </View>
          <View style={{ flexDirection: "column", width: "100%", gap: 12 }}>
            <Button
              mode="contained"
              loading={form.formState.isSubmitting}
              disabled={form.formState.isSubmitting}
              onPress={form.handleSubmit(onSubmit)}
              labelStyle={{
                fontSize: 20,
                fontWeight: "bold",
                letterSpacing: 1.5,
              }}
            >
              Entrar
            </Button>

            <Button mode="text" onPress={() => navigation.navigate("Cadastro")}>
              Criar conta
            </Button>
          </View>
        </View>
      </View>
    </FormProvider>
  );
}
