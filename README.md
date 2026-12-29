# Mealify

[![CI](https://github.com/j1705/mealify/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/j1705/mealify/actions/workflows/ci.yml)

Aplicação web para registrar refeições e acompanhar calorias e macronutrientes. O usuário cadastra os alimentos (itens), monta as refeições com eles e vê o resumo do dia.

## Partes do projeto

| Pasta                       | O que é                                     | Tecnologias                                           |
| --------------------------- | ------------------------------------------- | ----------------------------------------------------- |
| [`api/`](api/README.md)     | API HTTP com as regras de negócio e o banco | Node, TypeScript, Express 5, PostgreSQL, dbmate, Jest |
| [`front/`](front/README.md) | Interface web                               | React 19, TypeScript, Vite, React Router, Vitest      |
| [`e2e/`](e2e/README.md)     | Testes ponta a ponta                        | Playwright                                            |

## Subindo tudo

Pré-requisitos: Node 24 e Docker com Compose v2.

```bash
npm run docker:start                 # Postgres na porta 5432

cd api
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed                      # 595 alimentos reais
npm run dev                          # API em http://localhost:3000

cd ../front                          # em outro terminal
npm install
npm run dev                          # app em http://localhost:5173
```

| Serviço  | Porta  |
| -------- | ------ |
| Postgres | `5432` |
| API      | `3000` |
| Front    | `5173` |

Para os testes e2e, veja [`e2e/README.md`](e2e/README.md). Eles sobem servidores e um banco próprios (`3100`, `5174` e `mealify_test`), separados dos de desenvolvimento.

## Scripts da raiz

| Comando                | O que faz                                      |
| ---------------------- | ---------------------------------------------- |
| `npm run docker:start` | Sobe o Postgres                                |
| `npm run docker:stop`  | Derruba o container (os dados ficam no volume) |
| `npm run docker:ps`    | Mostra o estado do container                   |
| `npm run docker:log`   | Acompanha os logs do Postgres                  |

## Produção

O front e a API ficam atrás de um Caddy que só escuta em `127.0.0.1:8080`. O acesso externo chega por um Cloudflare Tunnel protegido pelo Cloudflare Access, sem abrir portas na rede. Crie a aplicação e a política no Access **antes** de publicar a rota do túnel.

A produção usa um clone próprio em `/opt/mealify`, a API na porta `3001` e o banco `mealify_prod`, separados dos de desenvolvimento.

| Arquivo em `deploy/`                             | Instalar em                        | O que faz                                              |
| ------------------------------------------------ | ---------------------------------- | ------------------------------------------------------ |
| `Caddyfile`                                      | `/etc/caddy/Caddyfile`             | Serve o build do front e repassa `/api` para a API     |
| `mealify-api.service`                            | `/etc/systemd/system/`             | Mantém a API no ar, com o usuário de sistema `mealify` |
| `mealify-backup.service`, `mealify-backup.timer` | `/etc/systemd/system/`             | Agendam o backup diário                                |
| `backup.sh`                                      | `/usr/local/lib/mealify/backup.sh` | Salva o banco em `/var/backups/mealify` (14 cópias)    |
| `update.sh`                                      | fica em `/opt/mealify/deploy`      | Atualiza a produção para a última versão da `main`     |

O serviço da API usa o Node 24 em `/usr/local/lib/mealify/node`. Em `/opt/mealify/api/.env`, use `PORT=3001`, `COOKIE_SECURE=true`, o endereço público em `CORS_ORIGIN` e uma senha própria para o banco.

Para atualizar:

```bash
/opt/mealify/deploy/update.sh
```

O `update.sh` não reinstala os arquivos copiados para `/etc` e `/usr/local`; copie-os de novo quando mudarem.

O Postgres é o mesmo container do desenvolvimento, então `npm run docker:stop` também tira a produção do ar.

## Verificação antes de concluir uma mudança

```bash
(cd api && npm run check)            # tipos, lint, formatação, testes unitários e de integração
(cd front && npm run check)          # tipos, lint, formatação e testes
(cd e2e && npm test)                 # fluxos no navegador
```
