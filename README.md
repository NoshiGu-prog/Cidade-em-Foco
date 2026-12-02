# Cidade em Foco

Aplicativo de apoio ao registro e à gestão de ocorrências urbanas, permitindo que cidadãos informem problemas encontrados na cidade com foto, descrição e localização.

## Integrantes

- Gustavo Brandão
- Eduarda Carvalho
- Mere Helen Bispo

## Objetivo

O Cidade em Foco busca facilitar a comunicação entre cidadãos e a gestão urbana, permitindo registrar ocorrências, acompanhar seu status e visualizar problemas registrados na cidade.

## Funcionalidades planejadas

1. Cadastro de usuário
2. Login e autenticação
3. Registro de ocorrência com foto, descrição e localização
4. Geração de descrição da ocorrência com apoio de IA
5. Visualização das ocorrências em lista
6. Visualização das ocorrências no mapa
7. Acompanhamento do status da ocorrência
8. Painel administrativo de ocorrências
9. Atualização e histórico do status das ocorrências
10. Identificação e agrupamento de ocorrências semelhantes
11. Priorização inteligente das ocorrências para atendimento

## Primeira entrega

Na primeira unidade foram desenvolvidos e integrados os fluxos iniciais do aplicativo:

- Cadastro de usuário com validação dos campos
- Login com validação e navegação para o registro de ocorrência
- Registro de ocorrência com seleção e pré-visualização de foto
- Obtenção de localização por latitude e longitude
- Exibição de endereço aproximado por geocodificação reversa
- Descrição da ocorrência
- Indicação de ocorrência perigosa
- Validações e mensagens de retorno ao usuário

Os fluxos da primeira entrega foram testados de forma integrada no front-end.

> O cadastro e o login agora usam o PostgreSQL pelo backend. O armazenamento de ocorrências e de imagens continua evoluindo separadamente.

## Tecnologias

O aplicativo está sendo desenvolvido com:

- TypeScript
- React Native
- Expo
- React Navigation
- React Native Paper
- React Hook Form
- Zod
- Expo Image Picker
- Expo Location
- Lucide React Native
- Node.js e npm para execução do ambiente de desenvolvimento e gerenciamento das dependências

## Estrutura de branches

O projeto utiliza uma organização baseada em GitFlow:

- `main`: versão estável do projeto
- `develop`: integração das funcionalidades em desenvolvimento
- `feature/*`: branches utilizadas para o desenvolvimento de funcionalidades específicas

As funcionalidades são desenvolvidas em branches próprias e integradas à `develop` antes de serem enviadas para a `main`.

## Como executar

Configure o banco copiando `backend/.env.example` para `backend/.env` e preenchendo
`DATABASE_URL` com a URL do PostgreSQL. Em seguida, inicie o backend e o Expo em
terminais separados:

```bash
npm run start:backend
```

```bash
npm start
```

O backend cria a tabela `usuarios` ao receber a primeira operação de cadastro ou login.

## Gerar APK para Android

O perfil `preview` do EAS gera um APK de instalação direta. Após vincular o projeto
a uma conta Expo/EAS, execute:

```bash
npx eas-cli login
npx eas-cli init
npm run build:apk
```

O EAS disponibilizará o APK gerado na página do build.

## Estado atual

A primeira etapa do front-end está integrada e testada. As próximas unidades avançarão para as demais funcionalidades planejadas, incluindo persistência de dados, acompanhamento das ocorrências, visualização em mapa e recursos inteligentes.
