import type {
  OcorrenciaPrioritizada,
  OcorrenciaType,
} from "../types/ocorrencia";
import { apiRequest } from "./api";

export async function priorizarNoBackend(
  ocorrencias: OcorrenciaType[],
): Promise<OcorrenciaPrioritizada[]> {
  const dados: unknown = await apiRequest(
    "/ocorrencias/priorizadas",
    "POST",
    { ocorrencias },
  );

  if (
    typeof dados !== "object" ||
    dados === null ||
    !("ocorrencias" in dados) ||
    !Array.isArray(dados.ocorrencias)
  ) {
    throw new Error("O backend retornou dados de priorização inválidos.");
  }

  return dados.ocorrencias as OcorrenciaPrioritizada[];
}
