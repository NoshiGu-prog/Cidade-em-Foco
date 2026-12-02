import { OcorrenciaType } from "../types/ocorrencia";
import { apiRequest } from "./api";

interface HistoricoStatusApi {
  status_anterior: OcorrenciaType["historicoStatus"][number]["statusAnterior"];
  novo_status: OcorrenciaType["historicoStatus"][number]["novoStatus"];
  alterado_em: string;
}

interface OcorrenciaApi {
  id: string;
  usuario_id: string | null;
  descricao: string;
  tipo: OcorrenciaType["tipo"];
  foto_url: string | null;
  latitude: number | null;
  longitude: number | null;
  perigosa: boolean;
  imagem: string | null;
  endereco: string;
  criada_em: string;
  historico_status: HistoricoStatusApi[];
}

export async function listarOcorrenciasApi(): Promise<OcorrenciaType[]> {
  const dados = await apiRequest<OcorrenciaApi[]>("/ocorrencias", "GET");

  return dados.map((item) => ({
    id: item.id,
    descricao: item.descricao,
    tipo: item.tipo,
    fotoUrl: item.foto_url ?? undefined,
    latitude: item.latitude ?? undefined,
    longitude: item.longitude ?? undefined,
    perigosa: item.perigosa,
    criadaEm: item.criada_em,
    imagem: item.imagem ?? "",
    endereco: item.endereco,

    historicoStatus: item.historico_status.map((historico) => ({
      statusAnterior: historico.status_anterior,
      novoStatus: historico.novo_status,
      alteradoEm: historico.alterado_em,
    })),
  }));
}

export interface NovaOcorrenciaApi {
  usuarioId?: string | null;
  descricao: string;
  tipo: OcorrenciaType["tipo"];
  fotoUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  perigosa?: boolean;
  imagem?: string | null;
  endereco: string;
}

export async function criarOcorrenciaApi(dados: NovaOcorrenciaApi) {
  return apiRequest("/ocorrencias", "POST", dados);
}

export async function atualizarStatusOcorrenciaApi(
  ocorrenciaId: string,
  status: "ENVIADA" | "EM_ANALISE" | "EM_ANDAMENTO" | "RESOLVIDA",
) {
  return apiRequest(`/ocorrencias/${ocorrenciaId}/status`, "PATCH", {
    status,
  });
}