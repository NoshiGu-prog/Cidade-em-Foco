import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Camera, MapPin, Sparkles } from "lucide-react-native";
import { useRef, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { Image, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Button, Switch, Text } from "react-native-paper";
import { useAppSnackbar } from "../components/AppSnackbar";
import { InputText } from "../components/inputs/TextInput";
import { gerarDescricaoComIa } from "../services/descricaoIa";
import { colors } from "../theme/theme";
import type { OcorrenciaType } from "../types/ocorrencia";
import { TIPOS_OCORRENCIA } from "../types/ocorrencia";
import {
  ocorrenciaSchema,
  type OcorrenciaFormData,
} from "../validation/schemas";
import { criarOcorrenciaApi } from "../services/ocorrenciasApi";

export function RegistroOcorrenciaScreen({
  onRegister,
}: {
  // Item 10: o cadastro aguarda a gravação no armazenamento local.
  onRegister: (ocorrencia: OcorrenciaType) => Promise<void>;
}) {
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [fotoBase64, setFotoBase64] = useState<string | null>(null);
  const [fotoMimeType, setFotoMimeType] = useState<string | null>(null);
  const [localizacao, setLocalizacao] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [obtendoLocalizacao, setObtendoLocalizacao] = useState(false);
  const [erroLocalizacao, setErroLocalizacao] = useState<string | null>(null);
  const [endereco, setEndereco] = useState<string | null>(null);
  const [gerandoDescricao, setGerandoDescricao] = useState(false);

  const form = useForm<OcorrenciaFormData>({
    resolver: zodResolver(ocorrenciaSchema),
    defaultValues: {
      descricao: "",
      tipo: "OUTROS",
      perigosa: false,
    },
  });

  // Item 10: acompanha o envio e bloqueia gravações simultâneas.
  const {
    control,
    formState: { isSubmitting },
  } = form;
  const salvamentoEmCurso = useRef(false);
  const { showSnackbar } = useAppSnackbar();

  const selecionarFoto = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });

    if (!resultado.canceled) {
      const foto = resultado.assets[0];
      setFotoUri(foto.uri);
      setFotoBase64(foto.base64 ?? null);
      setFotoMimeType(foto.mimeType ?? "image/jpeg");
    }
  };

  const buscarEndereco = async (
    latitude: number,
    longitude: number,
  ): Promise<string | null> => {
    try {
      if (Platform.OS === "web") {
        const resposta = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
        );

        const dados = await resposta.json();
        const address = dados.address;

        const rua =
          address?.road ?? address?.pedestrian ?? address?.residential;

        const bairro =
          address?.suburb ?? address?.neighbourhood ?? address?.quarter;

        const cidade =
          address?.city ??
          address?.town ??
          address?.municipality ??
          address?.village;

        const partes = [rua, bairro, cidade].filter(Boolean);

        return partes.length > 0
          ? partes.join(", ")
          : (dados.display_name ?? null);
      }

      const enderecos = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (enderecos.length === 0) {
        return null;
      }

      const local = enderecos[0];

      const partes = [local.street, local.district, local.city].filter(Boolean);

      return partes.join(", ");
    } catch (erro) {
      console.log("Erro ao buscar endereço:", erro);
      return null;
    }
  };

  const obterLocalizacao = async () => {
    try {
      setObtendoLocalizacao(true);
      setErroLocalizacao(null);

      const permissao = await Location.requestForegroundPermissionsAsync();

      if (permissao.status !== "granted") {
        setErroLocalizacao("Permissão de localização não concedida.");
        return;
      }

      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = posicao.coords.latitude;
      const longitude = posicao.coords.longitude;

      setLocalizacao({
        latitude,
        longitude,
      });

      const enderecoEncontrado = await buscarEndereco(latitude, longitude);

      setEndereco(enderecoEncontrado);
    } catch (erro) {
      console.log("Erro ao obter localização:", erro);
      setErroLocalizacao("Não foi possível obter a localização.");
    } finally {
      setObtendoLocalizacao(false);
    }
  };

  const melhorarDescricao = async () => {
    const descricaoAtual = form.getValues("descricao");

    if (!fotoUri || !fotoBase64) {
      showSnackbar("Adicione uma foto antes de usar a IA.");
      return;
    }

    try {
      setGerandoDescricao(true);

      const sugestao = await gerarDescricaoComIa(
        descricaoAtual,
        fotoBase64,
        fotoMimeType ?? "image/jpeg",
      );

      form.setValue("descricao", sugestao, {
        shouldValidate: true,
        shouldDirty: true,
      });

      showSnackbar("Sugestão aplicada. Revise o texto antes de registrar.");
    } catch (erro) {
      console.log("Erro ao gerar descrição:", erro);
      showSnackbar("Não foi possível gerar uma sugestão.");
    } finally {
      setGerandoDescricao(false);
    }
  };

  const onSubmit = async (data: OcorrenciaFormData) => {
    if (salvamentoEmCurso.current) return;

    if (!fotoUri) {
      showSnackbar("Adicione uma foto antes de registrar a ocorrência.");
      return;
    }

    if (!localizacao) {
      showSnackbar("Obtenha a localização antes de registrar a ocorrência.");
      return;
    }

    const ocorrencia: OcorrenciaType = {
      id: `local-${Date.now()}`,
      ...data,
      historicoStatus: [
        {
          statusAnterior: null,
          novoStatus: "ENVIADA",
          alteradoEm: new Date(),
        },
      ],
      criadaEm: new Date(),
      imagem: fotoBase64
       ? `data:${fotoMimeType ?? "image/jpeg"};base64,${fotoBase64}`
       : fotoUri,
      fotoUrl: fotoUri,
      latitude: localizacao.latitude,
      longitude: localizacao.longitude,
      endereco: endereco ?? "Endereço não informado",
    };

    console.log("Ocorrência válida", ocorrencia);

    // Item 10: confirma o registro somente após a gravação.
    salvamentoEmCurso.current = true;

try {
  await criarOcorrenciaApi({
    descricao: ocorrencia.descricao,
    tipo: ocorrencia.tipo,
    fotoUrl: ocorrencia.fotoUrl,
    latitude: ocorrencia.latitude,
    longitude: ocorrencia.longitude,
    perigosa: ocorrencia.perigosa,
    imagem: ocorrencia.imagem,
    endereco: ocorrencia.endereco,
  });

  await onRegister(ocorrencia);

  form.reset({
  descricao: "",
  tipo: "OUTROS",
  perigosa: false,
});

setFotoUri(null);
setFotoBase64(null);
setFotoMimeType(null);
setLocalizacao(null);
setEndereco(null);
setErroLocalizacao(null);

  showSnackbar("Ocorrência registrada com sucesso!");
} catch (erro) {
  console.error("Erro ao salvar ocorrência:", erro);
  showSnackbar("Não foi possível salvar a ocorrência. Tente novamente.");
} finally {
  salvamentoEmCurso.current = false;
}
  };

  return (
    <FormProvider {...form}>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Nova ocorrência
            </Text>

            <Text style={styles.subtitle}>
              Informe os dados do problema encontrado.
            </Text>
          </View>

          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Foto da ocorrência
            </Text>

            <Button
              mode="outlined"
              onPress={selecionarFoto}
              icon={({ color, size }) => <Camera color={color} size={size} />}
            >
              {fotoUri ? "Trocar foto" : "Adicionar foto"}
            </Button>

            {fotoUri && (
              <Image
                source={{ uri: fotoUri }}
                style={styles.image}
                resizeMode="cover"
              />
            )}
          </View>

          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Localização
            </Text>

            <Button
              mode="outlined"
              onPress={obterLocalizacao}
              loading={obtendoLocalizacao}
              disabled={obtendoLocalizacao}
              icon={({ color, size }) => <MapPin color={color} size={size} />}
            >
              {localizacao ? "Atualizar localização" : "Obter localização"}
            </Button>

            {endereco && (
              <View style={styles.locationCard}>
                <MapPin color={colors.brandBlue} size={22} />

                <View style={styles.locationText}>
                  <Text style={styles.locationLabel}>Endereço aproximado</Text>

                  <Text>{endereco}</Text>

                  {localizacao && (
                    <Text style={styles.coordinates}>
                      {localizacao.latitude.toFixed(6)},{" "}
                      {localizacao.longitude.toFixed(6)}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {erroLocalizacao && (
              <Text style={styles.errorText}>{erroLocalizacao}</Text>
            )}
          </View>

          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Detalhes
            </Text>

            <Text style={styles.fieldLabel}>Tipo do problema</Text>
            <Controller
              control={control}
              name="tipo"
              render={({ field, fieldState }) => (
                <>
                  <View style={styles.typeOptions}>
                    {TIPOS_OCORRENCIA.map((tipo) => (
                      <Button
                        key={tipo.value}
                        mode={
                          field.value === tipo.value ? "contained" : "outlined"
                        }
                        compact
                        onPress={() => field.onChange(tipo.value)}
                        accessibilityState={{
                          selected: field.value === tipo.value,
                        }}
                      >
                        {tipo.label}
                      </Button>
                    ))}
                  </View>
                  {fieldState.error && (
                    <Text style={styles.errorText}>
                      {fieldState.error.message}
                    </Text>
                  )}
                </>
              )}
            />

            <InputText
              name="descricao"
              label="Descrição"
              multiline
              numberOfLines={5}
            />

            <Button
              mode="outlined"
              onPress={melhorarDescricao}
              loading={gerandoDescricao}
              disabled={gerandoDescricao}
              icon={({ color, size }) => <Sparkles color={color} size={size} />}
            >
              {gerandoDescricao
                ? "Gerando sugestão..."
                : "Melhorar descrição com IA"}
            </Button>

            <View style={styles.dangerRow}>
              <View>
                <Text style={styles.dangerTitle}>Ocorrência perigosa</Text>

                <Text style={styles.dangerDescription}>
                  Marque se houver risco para pessoas ou veículos.
                </Text>
              </View>

              <Controller
                control={control}
                name="perigosa"
                render={({ field }) => (
                  <Switch value={field.value} onValueChange={field.onChange} />
                )}
              />
            </View>
          </View>

          {/* Item 10: mostra o envio em andamento no botão de registro. */}
          <Button
            mode="contained"
            onPress={form.handleSubmit(onSubmit)}
            loading={isSubmitting}
            disabled={isSubmitting}
            contentStyle={styles.registerButtonContent}
            labelStyle={styles.registerButtonLabel}
          >
            Registrar ocorrência
          </Button>
        </View>
      </ScrollView>
    </FormProvider>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: 20,
  },

  container: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    gap: 20,
  },

  header: {
    gap: 4,
  },

  title: {
    color: colors.brandBlue,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#5f6368",
  },

  section: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 16,
    gap: 14,
  },

  sectionTitle: {
    color: colors.brandBlue,
    fontWeight: "bold",
  },

  fieldLabel: {
    color: "#5f6368",
    fontWeight: "600",
  },

  typeOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  image: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
  },

  locationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f3f8fc",
  },

  locationText: {
    flex: 1,
    gap: 3,
  },

  locationLabel: {
    color: colors.brandBlue,
    fontWeight: "bold",
  },

  coordinates: {
    fontSize: 12,
    color: "#737373",
  },

  errorText: {
    color: "#b3261e",
  },

  dangerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 6,
  },

  dangerTitle: {
    fontWeight: "bold",
  },

  dangerDescription: {
    color: "#737373",
    fontSize: 12,
    marginTop: 2,
  },

  registerButtonContent: {
    height: 52,
  },

  registerButtonLabel: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
