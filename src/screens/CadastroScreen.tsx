import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  AtSign,
  Building2,
  IdCard,
  KeyRound,
  UserRound,
} from "lucide-react-native";
import { FormProvider, useForm } from "react-hook-form";
import { Pressable, ScrollView, View } from "react-native";
import { Button, TextInput } from "react-native-paper";
import { useAppSnackbar } from "../components/AppSnackbar";
import { InputCheckbox } from "../components/inputs/CheckboxInput";
import { cpfMask, InputMask } from "../components/inputs/MaskInput";
import { InputPassword } from "../components/inputs/PasswordInput";
import { InputText } from "../components/inputs/TextInput";
import { LogoWithText } from "../components/logotext";
import { useAuth } from "../context/AuthContext";
import { cadastrar, mensagemErroAuth } from "../services/authApi";
import { colors } from "../theme/theme";
import { useAppNavigation } from "../types/general";
import { cadastroSchema, type CadastroFormData } from "../validation/schemas";

export function CadastroScreen() {
  const navigation = useAppNavigation();
  const { signIn } = useAuth();
  const { showSnackbar } = useAppSnackbar();

  const form = useForm<CadastroFormData>({
    resolver: zodResolver(cadastroSchema),
    defaultValues: {
      nome: "",
      cpf: "",
      cidade: "",
      email: "",
      senha: "",
      confirmarSenha: "",
      termos: false,
    },
  });

  const onSubmit = async (data: CadastroFormData) => {
    try {
      const user = await cadastrar(data);
      await signIn(user);
      showSnackbar("Conta criada com sucesso!");
    } catch (error) {
      showSnackbar(mensagemErroAuth(error, "Não foi possível criar a conta."));
    }
  };

  return (
    <FormProvider {...form}>
      <ScrollView
        contentContainerStyle={{
          padding: 24,
          gap: 16,
          flexGrow: 1,
          backgroundColor: colors.background,
        }}
      >
        <View
          style={{
            flex: 1,
            gap: 16,
            justifyContent: "center",
          }}
        >
          <Pressable
            onPress={() => navigation.navigate("Login")}
            accessibilityRole="button"
            accessibilityLabel="Voltar para o login"
            style={{ alignSelf: "flex-start", padding: 1, marginTop: -30 }}
          >
            <ArrowLeft
              color={colors.brandBlue}
              style={{ width: 24, height: 24 }}
            />
          </Pressable>
          <LogoWithText text1="Crie" text2="sua" text3="Conta" />
          <View style={{ width: "100%", gap: 8 }}>
            <InputText
              name="nome"
              label="Nome completo"
              left={
                <TextInput.Icon
                  icon={() => <UserRound color={colors.brandBlue} />}
                />
              }
            />
            <InputMask
              name="cpf"
              label="CPF"
              mask={cpfMask}
              left={
                <TextInput.Icon
                  icon={() => <IdCard color={colors.brandBlue} />}
                />
              }
            />
            <InputText
              name="cidade"
              label="Cidade"
              left={
                <TextInput.Icon
                  icon={() => <Building2 color={colors.brandBlue} />}
                />
              }
            />
            <InputText
              name="email"
              label="E-mail"
              keyboardType="email-address"
              autoCapitalize="none"
              left={
                <TextInput.Icon
                  icon={() => <AtSign color={colors.brandBlue} />}
                />
              }
            />
            <InputPassword
              name="senha"
              label="Senha"
              left={
                <TextInput.Icon
                  icon={() => <KeyRound color={colors.brandBlue} />}
                />
              }
            />
            <InputPassword
              name="confirmarSenha"
              label="Confirme sua senha"
              left={
                <TextInput.Icon
                  icon={() => <KeyRound color={colors.brandBlue} />}
                />
              }
            />
            <InputCheckbox
              name="termos"
              label="Declaro que as informações fornecidas são verdadeiras"
            />
            <Button
              mode="contained"
              loading={form.formState.isSubmitting}
              disabled={form.formState.isSubmitting}
              style={{ height: 48, justifyContent: "center" }}
              labelStyle={{
                fontSize: 20,
                fontWeight: "bold",
                letterSpacing: 1.5,
              }}
              onPress={form.handleSubmit(onSubmit, (err) =>
                console.log("erro", err),
              )}
            >
              Criar conta
            </Button>
          </View>
        </View>
      </ScrollView>
    </FormProvider>
  );
}
