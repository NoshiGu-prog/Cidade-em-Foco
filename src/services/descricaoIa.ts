import { apiRequest } from "./api";

export async function gerarDescricaoComIa(
  descricaoOriginal: string,
  imagemBase64: string,
  imagemMimeType = "image/jpeg",
): Promise<string> {
  const dados: unknown = await apiRequest(
    "/gerar-descricao",
    "POST",
    {
      descricao: descricaoOriginal,
      imagemBase64,
      imagemMimeType,
    },
  );

  if (
    typeof dados !== "object" ||
    dados === null ||
    !("sugestao" in dados) ||
    typeof dados.sugestao !== "string"
  ) {
    throw new Error("O servidor retornou uma sugestão inválida.");
  }

  return dados.sugestao;
}