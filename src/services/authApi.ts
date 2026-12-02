import type { CadastroFormData, LoginFormData } from "../validation/schemas";
import { ApiError, apiRequest } from "./api";
import type { UserProfile } from "./session";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isUserProfile(value: unknown): value is UserProfile {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.nome === "string" &&
    typeof value.email === "string" &&
    (value.role === "administrador" || value.role === "cidadão")
  );
}

async function postAuth(
  endpoint: string,
  payload: Record<string, string>,
): Promise<UserProfile> {
  const body = await apiRequest(`/auth/${endpoint}`, "POST", payload);

  if (!isUserProfile(body)) {
    throw new ApiError("O servidor retornou os dados da conta inválidos.");
  }

  return body;
}

export function entrar(data: LoginFormData): Promise<UserProfile> {
  return postAuth("login", {
    email: data.email,
    senha: data.senha,
  });
}

export function cadastrar(data: CadastroFormData): Promise<UserProfile> {
  return postAuth("register", {
    nome: data.nome,
    cpf: data.cpf,
    cidade: data.cidade,
    email: data.email,
    senha: data.senha,
  });
}

export function mensagemErroAuth(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}
