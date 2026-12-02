import { API_URL } from "../config/api";

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getErrorMessage(body: unknown): string | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  if ("error" in body && typeof body.error === "string") {
    return body.error;
  }

  if ("erro" in body && typeof body.erro === "string") {
    return body.erro;
  }

  return null;
}

export async function apiRequest<T>(
  path: string,
  method: ApiMethod,
  payload?: unknown,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers:
        payload === undefined
          ? undefined
          : { "Content-Type": "application/json" },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
  } catch {
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique se o backend está ativo.",
    );
  }

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    throw new ApiError(
      "O servidor retornou uma resposta inválida.",
      response.status,
    );
  }

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(responseBody) ?? "Não foi possível concluir a solicitação.",
      response.status,
    );
  }

  return responseBody as T;
}
