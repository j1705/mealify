# Mealify — API

API HTTP do Mealify, feita com Node, TypeScript, Express 5 e PostgreSQL (pg-promise). Ela guarda os itens (alimentos com calorias e macronutrientes) e as refeições montadas com eles, e calcula os totais nutricionais.

## Como rodar

Pré-requisitos: Node 24 e Docker com Compose v2.

```bash
cp .env.example .env
npm install
npm run docker:start --prefix ..   # Postgres na porta 5432
npm run db:migrate                 # aplica as migrations (dbmate)
npm run db:seed                    # cadastra 595 alimentos reais; ignora os que já existem
npm run dev                        # http://localhost:3000, com reload automático
```

### Variáveis de ambiente

| Variável                                                  | Uso                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------ |
| `PORT`                                                    | Porta HTTP (padrão do exemplo: `3000`)                                   |
| `HOST`                                                    | Endereço em que a API escuta (padrão `127.0.0.1`, só esta máquina)       |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexão da aplicação com o Postgres                                      |
| `DATABASE_URL`                                            | Conexão usada pelo dbmate nas migrations                                 |
| `DBMATE_NO_DUMP_SCHEMA`                                   | Evita gerar `schema.sql` a cada migration                                |
| `CORS_ORIGIN`                                             | Origem do front liberada no CORS (padrão `http://localhost:5173`)        |
| `COOKIE_SECURE`                                           | `true` marca o cookie de sessão como `Secure` (só HTTPS); padrão `false` |

O `.env.test` (copie de `.env.test.example`) aponta para o banco `mealify_test` e a porta `3100`. Ele é usado pelos testes de integração e pelos testes e2e.

## Scripts

| Comando                                            | O que faz                                                                          |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`                                      | Servidor com reload automático (`tsx watch`)                                       |
| `npm run build` / `npm start`                      | Compila para `dist/` e roda a versão compilada                                     |
| `npm test`                                         | Testes unitários e de integração                                                   |
| `npm run test:unit`                                | Só os unitários (não precisam de banco)                                            |
| `npm run test:integration`                         | Prepara o `mealify_test` e roda os testes que usam o Postgres                      |
| `npm run test:coverage`                            | Cobertura em `coverage/`                                                           |
| `npm run lint` / `npm run format`                  | ESLint e Prettier                                                                  |
| `npm run check`                                    | Tipos, lint, formatação e testes; rode antes de concluir uma mudança               |
| `npm run db:migrate` / `db:rollback` / `db:status` | Migrations com o dbmate                                                            |
| `npm run db:new <nome>`                            | Cria uma migration nova em `db/migrations/`                                        |
| `npm run db:seed`                                  | Popula o banco de desenvolvimento: 35 itens de nome simples e os alimentos da TACO |
| `npm run db:taco`                                  | Importa só os alimentos da TACO                                                    |
| `npm run db:test:prepare`                          | Migra e popula o `mealify_test`                                                    |
| `npm run taco:convert -- <planilha.xlsx>`          | Gera `db/data/taco.csv` a partir da planilha oficial da TACO                       |

## Dados da TACO

`db/data/taco.csv` traz 592 alimentos por 100 g, com os valores arredondados como na tabela publicada. `npm run db:taco` importa os alimentos como itens comuns, medidos em gramas.

A importação pode rodar mais de uma vez: ela pula o alimento cujo código (`items.taco_code`) ou nome já existe e nunca altera um item. Um alimento importado e depois excluído volta na próxima importação. Dos 35 itens do seed, 32 são alimentos da TACO com nome mais simples e já têm o código, então não se repetem.

- **Fonte:** Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição revisada e ampliada, NEPA/UNICAMP, 2011. A reprodução é permitida desde que citada a fonte. [Planilha oficial](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/Taco-4a-Edicao.xlsx).
- **`Tr` (traço) e `NA` (não aplicável)** viram 0.
- **Fibra sem análise** fica vazia: é desconhecida, não zero.
- **Alimento sem calorias, proteína, carboidrato ou gordura** fica de fora. São 5: iogurte de abacaxi (#450), leite desnatado (#457), leite integral (#458), aguardente de cana (#472) e coco verde (#591).
- **Itens do seed que não vêm da TACO:** os leites são da TBCA, da USP (BRC0044G e BRC0036G), e o ovo foi preenchido à mão.
- **Nomes com erro na planilha** são corrigidos em `db/taco/parseTacoRow.ts`. O #540, por exemplo, está como "L" e é a Feijoada.

## Endpoints

### Autenticação

A sessão fica no banco (tabela `sessions`, que guarda só o hash SHA-256 do token). O token viaja no cookie `mealify_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, 30 dias). As senhas são guardadas com `scrypt`.

Todas as rotas de `/items`, `/recipes`, `/meals` e `/meal-types` exigem sessão e respondem `401` sem ela. As refeições e as receitas são de cada usuário: as de outro usuário respondem `404`, não aparecem nas listas e não entram nos totais. O catálogo de itens é compartilhado.

| Método e rota         | Descrição                                                                                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/register` | Cadastra `{ email, password }` e já abre a sessão (`201`, `{ userId, email }` + cookie). Senha de 8 a 72 caracteres                                                                                                     |
| `POST /auth/login`    | Abre uma sessão nova (`{ userId, email }` + cookie); credenciais erradas respondem `401` com mensagem única. Aceita 10 tentativas por e-mail a cada 15 minutos; depois responde `429`. Um login correto zera a contagem |
| `POST /auth/logout`   | Encerra a sessão do cookie e limpa o cookie (`204`, mesmo sem sessão)                                                                                                                                                   |
| `GET /auth/me`        | Usuário da sessão (`{ userId, email }`); `401` sem sessão válida                                                                                                                                                        |

### Itens

| Método e rota           | Descrição                                                                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /items`           | Cria um item (`201`)                                                                                                                                                                              |
| `GET /items`            | Lista paginada. Query: `page`, `limit` (padrão 20, máx. 100), `search` (todas as palavras, em qualquer ordem, ignora acentos), `sort` (`name`, `calories`, `createdAt`) e `order` (`asc`, `desc`) |
| `GET /items/most-used`  | Itens mais usados nas refeições do usuário. Query: `limit` (padrão 5, máx. 20)                                                                                                                    |
| `GET /items/:itemId`    | Busca um item                                                                                                                                                                                     |
| `PUT /items/:itemId`    | Atualiza um item                                                                                                                                                                                  |
| `DELETE /items/:itemId` | Exclui um item; responde `409` se ele estiver em alguma refeição ou receita                                                                                                                       |

Corpo de criação e edição:

```json
{
  "name": "Arroz branco cozido",
  "unit": "g",
  "calories": 128,
  "protein": 2.5,
  "carbohydrate": 28.1,
  "fat": 0.2,
  "fiber": 1.6
}
```

`unit` aceita `g`, `ml` ou `unit`. Os valores nutricionais são por 100 g, por 100 ml ou por unidade. `fiber` é opcional: ausente ou `null` significa que a quantidade de fibras não é conhecida, o que é diferente de `0`.

### Receitas

Uma receita junta itens que costumam ser usados juntos, como os de um sanduíche. Só o dono a vê.

| Método e rota               | Descrição                                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `POST /recipes`             | Cria uma receita (`201`, `{ recipeId }`). Nome igual ao de outra receita do usuário, ignorando maiúsculas e acentos, responde `409` |
| `GET /recipes`              | Lista paginada, em ordem alfabética. Query: `page`, `limit` e `search`                                                              |
| `GET /recipes/:recipeId`    | Busca uma receita                                                                                                                   |
| `PUT /recipes/:recipeId`    | Atualiza uma receita. Nome repetido responde `409`                                                                                  |
| `DELETE /recipes/:recipeId` | Exclui uma receita                                                                                                                  |

Corpo de criação e edição:

```json
{
  "name": "Sanduíche de queijo",
  "servings": 1,
  "items": [{ "itemId": 1, "quantity": 50 }]
}
```

`servings` é quantas porções a receita inteira rende. Cada item aparece no máximo uma vez. A resposta traz em `perServing` as calorias, os macronutrientes e as fibras de uma porção, calculados com os valores atuais dos itens: corrigir um item corrige as receitas que o usam.

### Tipos de refeição

Toda refeição tem exatamente um tipo. Os tipos do sistema valem para todos: Café da manhã, Lanche da manhã, Almoço, Lanche da tarde, Jantar e Ceia, com `position` de 1 a 6 na ordem do dia. Cada usuário pode ter também os próprios tipos, que só ele vê.

| Método e rota                    | Descrição                                                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /meal-types`                | Tipos que o usuário pode usar: os do sistema na ordem do dia e depois os dele em ordem alfabética (`[{ id, name, system, position }]`)                                       |
| `POST /meal-types`               | Cria um tipo do usuário com `{ name }` (2 a 50 caracteres) e responde o tipo (`201`). Nome igual ao de outro tipo que ele vê, ignorando maiúsculas e acentos, responde `409` |
| `PUT /meal-types/:mealTypeId`    | Renomeia um tipo do usuário com `{ name }` e responde o tipo. As refeições que o usam passam a mostrar o novo nome. Nome repetido responde `409`                             |
| `DELETE /meal-types/:mealTypeId` | Exclui um tipo do usuário. Um tipo usado por alguma refeição responde `409`                                                                                                  |

Tipos do sistema e de outro usuário não podem ser alterados nem excluídos e respondem `404`.

### Refeições

| Método e rota                                           | Descrição                                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `POST /meals`                                           | Cria uma refeição (`201`)                                                                                           |
| `GET /meals`                                            | Lista paginada. Query: `page`, `limit`, `mealTypeId` e `date` (`AAAA-MM-DD`)                                        |
| `GET /meals/totals?date=AAAA-MM-DD`                     | Totais de calorias e macronutrientes do dia                                                                         |
| `GET /meals/daily-totals?from=AAAA-MM-DD&to=AAAA-MM-DD` | Totais de cada dia do intervalo, um por dia e em ordem, inclusive os dias sem refeição. O intervalo vai até 31 dias |
| `GET /meals/:mealId`                                    | Busca uma refeição com seus itens e o tipo (`mealType: { id, name }`)                                               |
| `PUT /meals/:mealId`                                    | Atualiza uma refeição                                                                                               |
| `DELETE /meals/:mealId`                                 | Exclui uma refeição                                                                                                 |

Corpo de criação e edição (`mealTypeId` é um tipo do sistema ou do próprio usuário; outro responde `404`):

```json
{
  "mealTypeId": 3,
  "description": "Prato do dia",
  "date": "2026-11-22",
  "items": [{ "itemId": 1, "quantity": 150 }],
  "recipes": [
    {
      "recipeId": 1,
      "name": "Sanduíche de queijo",
      "portions": 1,
      "customized": false,
      "items": [{ "itemId": 2, "quantity": 50 }]
    }
  ]
}
```

`recipes` é opcional, e a refeição precisa de pelo menos um item ou uma receita. Cada receita entra como um bloco, com uma cópia do nome e dos itens: renomear, editar ou excluir a receita depois não muda a refeição.

- `quantity` já é a quantidade final do item. A API não multiplica pelas porções (`portions`).
- `customized` diz se os itens foram ajustados só nesta refeição.
- `recipeId` é uma receita do usuário; outra responde `404`. Ele é `null` quando a receita foi excluída.

Na resposta, `items` traz só os itens soltos, e cada bloco de `recipes` traz também as suas calorias, macronutrientes e fibras. Os totais da refeição somam os dois.

A refeição e os totais do dia respondem as fibras como `fiber: { amount, itemsWithoutData }`: `amount` soma os itens que têm o dado (`null` se nenhum tiver) e `itemsWithoutData` conta os que não têm. Em cada item da refeição, `fiber` é um número ou `null`.

### Metas diárias

| Método e rota | Descrição                                                                                                                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /goals`  | Metas diárias do usuário (`{ calories, protein, carbohydrate, fat, fiber }`). Cada uma é um número ou `null` (sem meta); quem nunca definiu metas recebe tudo `null`                                      |
| `PUT /goals`  | Substitui as metas com `{ calories, protein, carbohydrate, fat, fiber }` e responde as metas gravadas. Uma meta ausente ou `null` deixa de existir. Cada meta é maior que zero, até 20.000 kcal e 2.000 g |

### Erros

Os erros respondem `{ "message": "..." }`, em inglês. O front traduz essas mensagens para o usuário em `front/src/services/apiErrorMessages.ts`.

| Status | Quando                                                                                             |
| ------ | -------------------------------------------------------------------------------------------------- |
| `400`  | Parâmetro ou corpo malformado (id, paginação, ordenação, data, JSON)                               |
| `401`  | Sem sessão válida ou credenciais erradas                                                           |
| `404`  | Item, receita, refeição, tipo de refeição ou rota não encontrados                                  |
| `409`  | Conflito: nome de item, de receita, de tipo de refeição ou e-mail repetido, ou item ou tipo em uso |
| `422`  | Regra de domínio violada (nome curto, quantidade inválida, refeição sem itens, meta inválida…)     |
| `429`  | Tentativas de login demais para o mesmo e-mail                                                     |
| `500`  | Erro inesperado                                                                                    |

## Arquitetura

O código segue uma arquitetura em camadas, e as dependências apontam sempre para dentro (`infra` → `application` → `domain`):

```
src/
  domain/        regras de negócio puras
    entity/      Item, Recipe, RecipeItem, Meal, MealItem, MealRecipe, MealType, User, UserGoals, Session
    vo/          value objects que se validam (Name, Quantity, Calories, Unit, MealDate, DailyGoal, Email, Password…)
    service/     cálculo de nutrientes
    error/       erros de domínio (NotFound, Conflict, Validation, Unauthorized)
  application/   casos de uso e as portas que eles usam
    usecase/     um caso de uso por arquivo (CreateItem, GetMeals, GetDailyTotals…)
    repository/  interfaces dos repositórios
    auth/        portas de hash de senha e de tokens de sessão
    service/     serviços compartilhados entre casos de uso (abrir sessão, montar itens da refeição e da receita)
    clock/       interface do relógio, para controlar o tempo nos testes
    query/       tipos de paginação, busca e ordenação
    mapper/      conversão das entidades para a saída da API
  infra/         detalhes técnicos
    http/        adaptador do Express, CORS, cookies, leitura e validação da query, mapeamento de erros para status
    auth/        hash de senha com scrypt e tokens de sessão com node:crypto
    controller/  ligação entre as rotas e os casos de uso
    repositoryDatabase/  implementação dos repositórios com Postgres
    database/    conexão (pg-promise) e configuração
  app.ts         monta as dependências
  server.ts      sobe o servidor
  main.ts        ponto de entrada
db/
  data/          alimentos da TACO em CSV
  migrations/    SQL do dbmate
  seeds/         itens de nome simples, com o código da TACO, e a importação da TACO
  taco/          conversão da planilha da TACO para CSV
```

## Testes

```
test/
  unit/          domínio, casos de uso e camada HTTP, com dublês em memória
  integration/   repositórios e API de ponta a ponta no banco mealify_test
  contract/      contratos que os repositórios em memória e os de banco precisam cumprir
  doubles/       repositórios em memória, relógio fixo, hasher e tokens falsos
```

Os mesmos testes de contrato rodam contra o repositório em memória e o de Postgres. Assim, o dublê usado nos testes unitários se comporta igual ao repositório real.
