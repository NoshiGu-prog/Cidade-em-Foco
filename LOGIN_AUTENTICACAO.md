# Cadastro e autenticação

## Descrição

O cadastro e o login validam os dados no aplicativo e enviam as credenciais ao
backend. O acesso só é liberado após o backend confirmar a conta no PostgreSQL.

## Funcionamento

1. O cadastro envia nome, CPF, cidade, e-mail e senha para `POST /auth/register`.
2. O backend cria a tabela `usuarios` se necessário e salva os dados. A senha é
   armazenada como hash `scrypt` com salt aleatório; o cadastro público cria
   usuários com papel `cidadão`.
3. O login envia e-mail e senha para `POST /auth/login`.
4. O backend busca o e-mail e compara a senha com o hash salvo. Conta inexistente
   ou senha incorreta retorna a mesma mensagem de erro.
5. A sessão local só é gravada após o backend retornar o perfil confirmado.

## Configuração

Defina `DATABASE_URL` no arquivo `backend/.env` usando o formato indicado em
`backend/.env.example`. Inicie o backend com `npm run start:backend` e o app com
`npm start`, em terminais separados.

## Papel do usuário

O cadastro público não permite escolher papel administrativo. Para contas
administrativas, o papel deve ser atribuído diretamente no banco por uma pessoa
autorizada.
