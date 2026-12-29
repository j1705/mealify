# Mealify — Front

Interface web do Mealify, feita com React 19, TypeScript, Vite e React Router. O usuário cadastra os alimentos (itens), monta as refeições com eles e acompanha as calorias e os macronutrientes do dia.

## Telas

Todas as telas, menos `/login` e `/register`, exigem login. Quem não está logado vai para `/login?next=<rota>` e volta para a rota depois de entrar. Se a sessão acabar no meio do uso (a API responde `401`), o app leva de novo ao login.

| Rota                                      | Tela                                                                                                                                                                                                                                           |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                       | Início: resumo de um dia (hoje ou `?date=AAAA-MM-DD`), com a semana para trocar de dia, as refeições do dia e os itens mais usados, e o progresso das metas diárias                                                                            |
| `/items`                                  | Lista de itens, com busca, ordenação e paginação                                                                                                                                                                                               |
| `/items/new`, `/items/:itemId/edit`       | Cadastro e edição de item                                                                                                                                                                                                                      |
| `/meals`                                  | Lista de refeições, com filtro por tipo e paginação. `?date=AAAA-MM-DD` mostra só um dia                                                                                                                                                       |
| `/meals/new`, `/meals/:mealId/edit`       | Cadastro e edição de refeição. No cadastro, `?date=AAAA-MM-DD` já preenche a data. Um item que falta pode ser cadastrado ali mesmo, pela busca. Uma receita entra como um bloco, com porções e itens que podem ser ajustados só nesta refeição |
| `/meals/:mealId`                          | Detalhes da refeição. Os itens soltos podem ser salvos como uma receita                                                                                                                                                                        |
| `/recipes`                                | Receitas do usuário, com busca e paginação. Os valores são por porção                                                                                                                                                                          |
| `/recipes/new`, `/recipes/:recipeId/edit` | Cadastro e edição de receita: rendimento e itens, com o total por porção                                                                                                                                                                       |
| `/meal-types`                             | Tipos de refeição: renomear e excluir os do usuário                                                                                                                                                                                            |
| `/login`, `/register`                     | Login e criação de conta (aceitam `?next=` com a rota de volta)                                                                                                                                                                                |

## Como rodar

Pré-requisitos: Node 24 e a API do Mealify rodando (veja `../api`).

```bash
npm install
npm run dev        # http://localhost:5173
```

O front chama a API em `/api`, na mesma origem da página, e o Vite repassa essas chamadas para a API sem o prefixo (`/api/items` vira `/items`). Por padrão, o destino é `http://localhost:3000`. Para usar a API em outro endereço, defina `API_PROXY_TARGET` (na linha de comando ou num `.env.local`):

```bash
API_PROXY_TARGET=http://localhost:3100 npm run dev
```

### Acessar pelo celular

Com o celular na mesma rede Wi-Fi:

```bash
npm run dev:lan    # o Vite mostra o endereço em "Network", ex.: http://192.168.0.10:5173
```

Como o celular só fala com o Vite, não é preciso mudar o endereço da API nem o `CORS_ORIGIN`.

## Scripts

| Comando                                   | O que faz                                                            |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                             | Servidor de desenvolvimento com HMR                                  |
| `npm run dev:lan`                         | O mesmo, aberto para outros aparelhos da rede (ex.: o celular)       |
| `npm run build`                           | Checagem de tipos e build de produção em `dist/`                     |
| `npm run preview`                         | Serve o build de produção                                            |
| `npm test` / `npm run test:watch`         | Testes com Vitest e Testing Library                                  |
| `npm run lint`                            | ESLint                                                               |
| `npm run format` / `npm run format:check` | Prettier                                                             |
| `npm run check`                           | Tipos, lint, formatação e testes; rode antes de concluir uma mudança |

## Estrutura

```
src/
  pages/        telas, uma por rota (auth/, items/, meals/, mealTypes/, recipes/, HomePage)
  components/   componentes por domínio (auth/, goals/, home/, items/, meals/, mealTypes/, recipes/), layout/ e ui/ (base reutilizável)
  hooks/        estado e carregamento de dados (useAsync, usePagedList, usePagedSearch, useDateParam, useSelectedDate, useWeekTotals, useGoals, useSaveAction, useAuthRedirect…)
  services/     acesso à API (http.ts, authService, itemService, mealService, mealTypeService, recipeService) e tradução das mensagens de erro
  utils/        funções puras: datas, números decimais, nutrição, validação
  types/        tipos do domínio (Item, Meal, Nutrition, Pagination, MealType, Recipe, User)
  styles/       estilos globais; os componentes usam CSS Modules
test/           espelha src/ (components, hooks, pages, services, utils)
```

Os testes ponta a ponta ficam em `../e2e` (Playwright) e sobem uma API e um front próprios, sem mexer nos servidores de desenvolvimento.
