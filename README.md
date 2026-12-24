# 📦 Backend - naPorta

API REST para gerenciar pedidos de entrega. O operador pode criar pedidos, filtrar a lista e corrigir um endereço ou item sem perder o histórico das alterações.

## 🌐 API publicada

**URL base** · [https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech)

A API roda no Neon Functions com PostgreSQL 17 na Virgínia (EUA). Para testar sem instalar o projeto, importe a [collection do Postman](postman/naPorta.postman_collection.json) e configure as variáveis abaixo.

| Variável no Postman | Valor local |
| --- | --- |
| `baseUrl` | `https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech` |
| `email` | `demo@example.com` |
| `demoPassword` | Senha de demonstração fornecida em particular |

Envie **01.01 Entrar** e depois **02.02 Listar pedidos**. A raiz `/` retorna 404. Para acessar os pedidos, use `GET /orders` com o token Bearer recebido no login. Use somente dados fictícios na demonstração compartilhada.

---

## 🚀 Tecnologias utilizadas

Node.js · TypeScript · NestJS · TypeORM · PostgreSQL 17 · Docker Compose · JWT · Neon Functions

## 📂 Estrutura principal

| Pasta | O que você encontra |
| --- | --- |
| `functions/` | Empacotamento e execução da API no Neon Functions |
| `src/auth/` | Login, senhas e proteção das rotas |
| `src/orders/` | Pedidos, filtros, validações, itens e histórico |
| `src/database/` | Conexão, migrations e dados de demonstração |
| `test/unit/` e `test/e2e/` | Testes de regras e do fluxo HTTP com PostgreSQL |
| `postman/` | Requisições e exemplos de respostas |

---

## ⚙️ Instalação e execução local

Use Node.js 24, npm e Docker Desktop com o Docker Compose. Abra o Git Bash na raiz do projeto.

### 1. Instale as dependências e crie o arquivo de configuração

```bash
npm ci
[ -e .env ] || cp .env.example .env
```

### 2. Preencha o `.env`

| Variável | Como preencher |
| --- | --- |
| `POSTGRES_PASSWORD` | Escolha uma senha local. Use letras e números para facilitar a configuração da URL. |
| `DATABASE_URL` | Substitua `troque_por_senha_local` pela mesma senha. Mantenha a porta `5440` e o banco `orders`. |
| `JWT_SECRET` | Use um segredo aleatório com pelo menos 32 caracteres. |
| `DEMO_PASSWORD` | Defina a senha do operador com 12 a 128 caracteres. Guarde-a para o Postman. |

Mantenha os demais valores do modelo para executar localmente. Deixe o `.env` fora do Git.

### 3. Inicie o PostgreSQL

```bash
docker compose up -d db
docker compose ps
```

### 4. Quando o banco estiver `healthy`, prepare os dados e inicie a API

```bash
npm run migrate
npm run seed
npm start
```

A API fica em `http://127.0.0.1:3000`. O seed cria o operador `demo@example.com` e 12 pedidos fictícios. Repeti-lo preserva a senha do primeiro cadastro e evita pedidos duplicados.

Para reiniciar após editar o código, use `npm run build` e depois `npm start`.

---

## 📖 Documentação da API no Postman

1. No Postman, clique em **Import** e selecione a [collection da naPorta](postman/naPorta.postman_collection.json).
2. Em **Variables**, preencha o valor local de `demoPassword` com a senha usada no primeiro seed. Para uma API publicada, ajuste também `baseUrl`.
3. Envie **01.01 Entrar**. A collection salva o token Bearer, válido por uma hora.
4. Envie **02.01 Criar pedido** para guardar os IDs ou use **02.02 Listar pedidos** para ver a demonstração.

Para percorrer o fluxo inteiro, use **Run collection** desde o início. A pasta 06 verifica erros esperados. A pasta 07 exclui logicamente o pedido criado no fluxo. Não compartilhe valores de senha e token.

## 🔑 Endpoints principais

| Método e rota | O que faz |
| --- | --- |
| `POST /auth/login` | Autentica o operador. É a única rota pública. |
| `POST /orders` | Cria um pedido com número automático e status `PENDING`. |
| `GET /orders` | Lista e filtra por `number`, `status`, `from` e `to`. Aceita `page` e `limit`. |
| `GET /orders/:id` | Consulta pelo UUID. |
| `PATCH /orders/:id` | Altera somente os campos enviados. Para itens, use `add`, `update` ou `remove` dentro de `items`. |
| `DELETE /orders/:id` | Retira o pedido das consultas e preserva o registro no banco. |

O período usa a **data de criação em UTC**, incluindo os dois dias (`AAAA-MM-DD`). Os status são `PENDING`, `IN_TRANSIT`, `DELIVERED` e `CANCELED`. Preços são informados em centavos.

---

## 🧪 Testes

Execute `npm run lint` e `npm test` para validar o código e rodar os testes unitários.

Os testes de ponta a ponta usam exclusivamente o banco local `orders_test`. Com o PostgreSQL do Docker em execução, crie esse banco uma vez e prepare o arquivo de teste no Git Bash.

```bash
docker compose exec db createdb -U aluno orders_test
[ -e .env.test ] || cp .env .env.test
```

No `.env.test`, altere o final da `DATABASE_URL` de `/orders` para `/orders_test` e mantenha o host `127.0.0.1`. Execute `npm run test:e2e`. A suíte aplica as migrations e cria os dados de teste.

## ☁️ Deploy serverless

O [guia de deploy](docs/deploy.md) explica como configurar o banco, preparar a demonstração e publicar o NestJS no Neon Functions. A API reutiliza a aplicação e o pool de conexões entre requisições da mesma instância. As migrations e o seed são executados separadamente.

## 🤖 Uso de IA

Usei IA como apoio na organização dos módulos, na implementação da edição parcial e do histórico, na criação de testes, na documentação e no deploy da API.
