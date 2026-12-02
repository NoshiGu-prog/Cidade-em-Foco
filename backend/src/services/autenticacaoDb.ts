import { randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { sql } from "../database/connection.js";

export type UsuarioAutenticado = {
  id: string;
  nome: string;
  email: string;
  role: "administrador" | "cidadão";
};

type DadosCadastro = {
  nome: string;
  cpf: string;
  cidade: string;
  email: string;
  senha: string;
};

type UsuarioBanco = {
  id: string;
  nome: string;
  email: string;
  role: string;
  senha_hash: string;
  senha_salt: string;
};

type PerfilBanco = Pick<UsuarioBanco, "id" | "nome" | "email" | "role">;

export class AuthServiceError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

let tabelaUsuariosReady: Promise<void> | null = null;

function garantirTabelaUsuarios(): Promise<void> {
  if (!tabelaUsuariosReady) {
    tabelaUsuariosReady = sql`
      create table if not exists usuarios (
        id uuid primary key,
        nome text not null,
        cpf text not null unique,
        cidade text not null,
        email text not null unique,
        senha_hash text not null,
        senha_salt text not null,
        role text not null default 'cidadão'
          check (role in ('administrador', 'cidadão')),
        criado_em timestamptz not null default now()
      )
    `
      .then(() => undefined)
      .catch((error: unknown) => {
        tabelaUsuariosReady = null;
        throw error;
      });
  }

  return tabelaUsuariosReady;
}

function derivarHash(senha: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(senha, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey);
    });
  });
}

function criarPerfil(usuario: PerfilBanco): UsuarioAutenticado {
  if (usuario.role !== "administrador" && usuario.role !== "cidadão") {
    throw new Error("O papel do usuário armazenado no banco é inválido.");
  }

  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    role: usuario.role,
  };
}

export async function cadastrarUsuario(
  dados: DadosCadastro,
): Promise<UsuarioAutenticado> {
  await garantirTabelaUsuarios();

  const salt = randomBytes(16).toString("hex");
  const senhaHash = (await derivarHash(dados.senha, salt)).toString("hex");
  const email = dados.email.trim().toLowerCase();
  const cpf = dados.cpf.replace(/\D/g, "");

  const [usuario] = await sql<PerfilBanco[]>`
    insert into usuarios (
      id, nome, cpf, cidade, email, senha_hash, senha_salt
    )
    values (
      ${randomUUID()},
      ${dados.nome.trim()},
      ${cpf},
      ${dados.cidade.trim()},
      ${email},
      ${senhaHash},
      ${salt}
    )
    on conflict do nothing
    returning id, nome, email, role
  `;

  if (!usuario) {
    throw new AuthServiceError("E-mail ou CPF já cadastrado.", 409);
  }

  return criarPerfil(usuario);
}

export async function autenticarUsuario(
  emailInformado: string,
  senha: string,
): Promise<UsuarioAutenticado> {
  await garantirTabelaUsuarios();

  const email = emailInformado.trim().toLowerCase();
  const [usuario] = await sql<UsuarioBanco[]>`
    select id, nome, email, role, senha_hash, senha_salt
    from usuarios
    where email = ${email}
    limit 1
  `;

  if (!usuario) {
    throw new AuthServiceError("E-mail ou senha inválidos.", 401);
  }

  const senhaHash = await derivarHash(senha, usuario.senha_salt);
  const senhaHashSalva = Buffer.from(usuario.senha_hash, "hex");
  const senhaValida =
    senhaHashSalva.length === senhaHash.length &&
    timingSafeEqual(senhaHashSalva, senhaHash);

  if (!senhaValida) {
    throw new AuthServiceError("E-mail ou senha inválidos.", 401);
  }

  return criarPerfil(usuario);
}
