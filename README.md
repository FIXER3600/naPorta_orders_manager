# 📦 naPorta · API de pedidos

Crie, filtre e acompanhe pedidos de entrega. Edite endereços e itens sem perder o histórico das alterações.

## Testar no navegador

**[Abrir o Swagger](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs)** · [Especificação OpenAPI](https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech/docs-json)

URL base · `https://br-sparkling-bar-bmkexou3-pedidos.compute.c-18.us-east-1.aws.neon.tech`

1. Em `POST /auth/login`, clique em **Try it out**, informe `demo@example.com` e a senha de demonstração recebida em particular. Clique em **Execute**.
2. Copie o valor de `accessToken` e cole em **Authorize**, sem o prefixo `Bearer`.
3. Execute `GET /orders` para listar os pedidos. Use apenas dados fictícios na demonstração.

## Rodar localmente

Com Node.js 24, npm e Docker Compose, execute no Git Bash na raiz do projeto.

```bash
npm ci
[ -e .env ] || cp .env.example .env
```

No `.env`, use a mesma senha em `POSTGRES_PASSWORD` e `DATABASE_URL`. Defina `JWT_SECRET` com pelo menos 32 caracteres aleatórios e `DEMO_PASSWORD` com 12 a 128 caracteres.

```bash
docker compose up -d --wait db
npm run migrate
npm run seed
npm start
```

Abra o [Swagger local](http://127.0.0.1:3000/docs). O primeiro seed cria 12 pedidos e o operador `demo@example.com` com a senha definida em `DEMO_PASSWORD`.

## Uso de IA

Usei IA como apoio na implementação, nos testes e na documentação da API.
