# Deploy da API no Neon Functions

A [API da demonstração](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs) usa a função `pedidos` e o PostgreSQL 17 na mesma região. Para consultar a API, siga as instruções do [README](../README.md). Os passos abaixo são para quem administra o deploy.

## 1. Vincule o projeto

Use Node.js 24, npm, Git Bash e a [CLI do Neon](https://neon.com/docs/cli/install). Escolha um projeto com [Functions disponível](https://neon.com/docs/compute/functions/overview). A demonstração usa a região AWS Virgínia e a branch `main`.

```bash
npm ci
npm install -g neon
neon login
neon link --project-id SEU_PROJETO --branch main --no-env-pull
neon env pull --file .env.neon
```

Confira o projeto e a branch antes de continuar. A CLI grava o vínculo em `.neon`. O arquivo `.env.neon` guarda as URLs privadas do banco e permanece separado do `.env` local.

## 2. Configure as credenciais

No primeiro deploy, adicione as variáveis abaixo a `.env.neon`. Para gerar dois valores independentes, execute duas vezes `openssl rand -hex 32`.

| Variável | Uso |
| --- | --- |
| `JWT_SECRET` | Segredo de pelo menos 32 caracteres para assinar e validar o JWT. A CLI o envia ao Neon como segredo da função. |
| `DEMO_PASSWORD` | Senha de 12 a 128 caracteres usada pelo seed. Somente o hash fica no banco. |
| `DATABASE_URL` | Conexão com pool, fornecida pelo Neon à função. |
| `DATABASE_URL_UNPOOLED` | Conexão direta usada nas migrations. |

Guarde os valores em um gerenciador de senhas. Em outra máquina, recupere o mesmo segredo antes de republicar. Alterar `JWT_SECRET` invalida os tokens anteriores. Repetir o seed preserva a senha do operador existente. Compartilhe somente a senha de demonstração em particular.

## 3. Prepare o banco e publique

```bash
npm run build
node --env-file=.env.neon dist/src/database/migrate.js
node --env-file=.env.neon dist/src/database/seed.js
npm run deploy:neon
neon functions get pedidos
```

O deploy compila o TypeScript, empacota a aplicação e envia a função configurada em `neon.ts`. Abra `/docs` na URL da função para acessar o Swagger. Crie uma conta em `POST /auth/register`, faça login em `POST /auth/login` e consulte `GET /orders` com o token. A conta nova começa sem pedidos. Os 12 pedidos do seed pertencem a `demo@example.com`.

## 4. Atualize a aplicação

Antes de publicar alterações, execute `npm run lint`, `npm test` e `npm run test:e2e` com o banco local de testes. Se houver novas migrations, compile o projeto e aplique-as no banco de destino. Para atualizar a função, execute `npm run deploy:neon`. O envio ao GitHub executa as verificações do projeto e o deploy é manual.
