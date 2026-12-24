# 📦 Backend - naPorta

API REST para gerenciar pedidos de entrega. Crie pedidos, filtre por período ou status e corrija endereços e itens sem perder o histórico das alterações.

**[Abrir o Swagger](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs)** · [Especificação OpenAPI](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs-json) · [Rodar localmente](#local)

**URL base** · `https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech`

## 🚀 Tecnologias utilizadas

Node.js 24 · TypeScript · NestJS · TypeORM · PostgreSQL 17 · Docker Compose · JWT · Swagger · Neon Functions

## 🔑 Endpoints principais

| Método e rota | O que faz | Sucesso |
| --- | --- | --- |
| `POST /auth/register` | Cria uma conta com nome, e-mail e senha | `201` |
| `POST /auth/login` | Autentica o usuário e gera um token | `200` |
| `POST /orders` | Cria um pedido com número automático | `201` |
| `GET /orders` | Lista, filtra e pagina os pedidos | `200` |
| `GET /orders/{id}` | Consulta o cliente, o endereço e os itens ativos | `200` |
| `PATCH /orders/{id}` | Altera apenas os campos enviados | `200` |
| `DELETE /orders/{id}` | Exclui o pedido das consultas e preserva o histórico | `204` |

## 🧭 Como testar no Swagger

Abra o [Swagger](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs). Em cada rota, clique em **Try it out**, preencha os campos e clique em **Execute**. Use dados fictícios e uma senha exclusiva para o teste. Cada conta começa com a lista vazia e acessa apenas os próprios pedidos.

### 1. 👤 Criar uma conta · `POST /auth/register`

Preencha apenas os três campos do exemplo. Substitua o e-mail e a senha antes de enviar.

```json
{
  "name": "Ana Silva",
  "email": "seu.email@example.com",
  "password": "SUA_SENHA_DE_TESTE"
}
```

O nome deve ter de 2 a 120 caracteres e a senha, de 12 a 128. A API retorna `201` com `id`, `name` e `email`. Dados inválidos retornam `400`. Um e-mail já cadastrado retorna `409`, mesmo que você troque maiúsculas por minúsculas.

### 2. 🔐 Entrar · `POST /auth/login`

Envie somente `email` e `password` com os valores usados no cadastro. Credenciais incorretas retornam `401`.

Copie o valor de `accessToken` da resposta e cole em **Authorize**, sem aspas e sem o prefixo `Bearer`. O token vale por **uma hora**. Todas as rotas de pedidos retornam `401` se o token estiver ausente, inválido ou expirado.

### 3. 📦 Criar um pedido · `POST /orders`

Execute o exemplo do Swagger. A resposta deve trazer o status `PENDING`. Guarde o **`id`** (UUID) para consultar, editar e excluir o pedido, e o **`number`** para filtrar a lista.

- Informe a data de entrega no formato `AAAA-MM-DD`, o cliente, o endereço e de 1 a 100 itens.
- O documento deve ter 11 ou 14 dígitos, sem pontuação. Se repetir o documento com outro nome na mesma conta, a API retorna `409`.
- Use duas letras maiúsculas para a UF e oito dígitos para o CEP. O número do imóvel aceita letras, como em `10A`.
- Informe `priceCents` em centavos inteiros, de 1 a 100.000.000. Por exemplo, `2550` representa R$ 25,50. A API retorna `400` se a lista estiver vazia ou o preço for zero.

### 4. 🔎 Filtrar pedidos · `GET /orders`

Preencha `number` com o número gerado e selecione `PENDING` em `status`. A resposta deve trazer apenas o seu pedido, com `total: 1`.

| Filtro | Regra |
| --- | --- |
| `status` | Aceita `PENDING`, `IN_TRANSIT`, `DELIVERED` ou `CANCELED`. |
| `from` e `to` | Filtram a **data de criação em UTC**. Use `AAAA-MM-DD`. Ambos os dias são incluídos. Para consultar um único dia, repita a data nos dois campos. |
| `page` e `limit` | A primeira página é `1`. O padrão é 20 pedidos por página e o máximo é 100. |

Para testar a validação, tente `limit=101` ou uma data inicial posterior à final. A API retorna `400`.

### 5. 📋 Consultar detalhes · `GET /orders/{id}`

Cole o UUID do pedido no campo `id`. Confira o cliente, o endereço e os itens. Cada item tem um `id` próprio, usado na edição. Um UUID malformado retorna `400`. Um UUID válido de um pedido inexistente ou excluído retorna `404`.

### 6. ✏️ Editar parcialmente · `PATCH /orders/{id}`

Use o mesmo UUID e substitua o corpo do exemplo pelo JSON abaixo.

```json
{
  "status": "IN_TRANSIT",
  "address": { "number": "50B", "complement": null },
  "items": { "add": [{ "description": "Caneta", "priceCents": 350 }] }
}
```

Consulte o pedido novamente. O status deve ser `IN_TRANSIT`, o número do imóvel deve ser `50B` e o complemento deve estar vazio. A caneta deve aparecer junto dos itens anteriores.

- Campos omitidos mantêm seus valores. Enviar `null` em `address.complement` limpa o complemento. Um corpo vazio ou uma tentativa de alterar `number` retorna `400`.
- Use `items.add` para incluir itens, `items.update` para enviar objetos com `id` e os campos alterados, e `items.remove` para enviar uma lista de UUIDs.
- Para editar ou remover, use o UUID de um item ativo desse pedido apenas uma vez por requisição. O pedido precisa manter de 1 a 100 itens ativos. Se uma alteração falhar, nenhuma das mudanças é aplicada.

### 7. 🗑️ Excluir · `DELETE /orders/{id}`

Informe o UUID do pedido criado no passo 3. A resposta é `204`, sem corpo. Repita a consulta pelo UUID e confira o `404`. Ao filtrar pelo número, a lista deve voltar vazia. A exclusão é lógica e preserva o histórico. Já um pedido com status `CANCELED` continua visível.

---

## 📂 Estrutura de pastas

| Pasta | Conteúdo |
| --- | --- |
| `src/auth/` | Cadastro, login, senhas e autenticação JWT |
| `src/orders/` | Rotas, validações, regras de negócio, itens e histórico |
| `src/database/` | Conexão, migrations e dados de demonstração |
| `functions/` | Integração da API com o Neon Functions |
| `test/unit/` | Testes das regras de negócio |
| `test/e2e/` | Testes HTTP com PostgreSQL e validação do Swagger |

<a id="local"></a>

## ⚙️ Instalação e execução local

Use Node.js 24, npm e Docker Desktop com Docker Compose. Abra o Git Bash na raiz do projeto.

### 1. Instale as dependências e crie o arquivo de configuração

```bash
npm ci
[ -e .env ] || cp .env.example .env
```

### 2. Preencha o `.env`

| Variável | Como preencher |
| --- | --- |
| `POSTGRES_PASSWORD` | Escolha uma senha local com letras e números. |
| `DATABASE_URL` | Substitua `troque_por_senha_local` pela mesma senha. Mantenha `127.0.0.1:5440/orders`. |
| `JWT_SECRET` | Use um segredo aleatório com pelo menos 32 caracteres. |
| `DEMO_PASSWORD` | Defina uma senha de 12 a 128 caracteres para o operador local. |

Mantenha os demais valores do modelo e deixe o `.env` fora do Git.

### 3. Inicie o PostgreSQL

```bash
docker compose up -d --wait db
docker compose ps
```

### 4. Quando o banco estiver `healthy`, prepare os dados e inicie a API

```bash
npm run migrate
npm run seed
npm start
```

A API fica em `http://127.0.0.1:3000`. Abra o [Swagger local](http://127.0.0.1:3000/docs) e siga o mesmo roteiro. Para consultar os 12 pedidos fictícios do seed, faça login com `demo@example.com` e a `DEMO_PASSWORD` do primeiro seed. Repeti-lo preserva a senha original e evita pedidos duplicados.

Após editar o código, pare a API e execute `npm run build` e `npm start`.

## 🧪 Testes automatizados

Execute `npm run lint` e `npm test` para verificar o código e rodar os testes unitários.

Para os testes de ponta a ponta, crie o banco local de testes uma única vez com o PostgreSQL em execução.

```bash
docker compose exec db createdb -U aluno orders_test
[ -e .env.test ] || cp .env .env.test
```

No `.env.test`, altere o final da `DATABASE_URL` de `/orders` para `/orders_test` e mantenha o host `127.0.0.1`. Execute `npm run test:e2e`.
