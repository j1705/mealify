import { describe, expect, test } from "vitest";
import { translateApiMessage } from "../../src/services/apiErrorMessages";

describe("translateApiMessage", () => {
  test.each([
    ["Item already registered", "Já existe um item com esse nome."],
    ["Item is used in a meal", "Este item está em uso em uma refeição e não pode ser excluído."],
    ["Item is used in a recipe", "Este item está em uso em uma receita e não pode ser excluído."],
    ["Recipe already registered", "Você já tem uma receita com esse nome."],
    ["Recipe not found", "Receita não encontrada."],
    ["Recipe must have at least one item", "A receita precisa ter pelo menos um item."],
    ["Recipe must not repeat an item", "Cada item só pode aparecer uma vez na receita."],
    ["Invalid servings", "O rendimento deve ser maior que 0."],
    ["Item not found", "Item não encontrado."],
    ["Meal not found", "Refeição não encontrada."],
    ["Meal type not found", "Tipo de refeição não encontrado."],
    ["Invalid meal type id", "Selecione o tipo da refeição."],
    ["Meal type already registered", "Já existe um tipo com esse nome."],
    ["Meal type is used in a meal", "Esse tipo é usado por refeições e não pode ser excluído."],
    ["Meal type name is required.", "Informe o nome do tipo."],
    [
      "Meal type name must be at least 2 characters long.",
      "O tipo deve ter pelo menos 2 caracteres.",
    ],
    ["Meal type name must not exceed 50 characters.", "O tipo deve ter no máximo 50 caracteres."],
    ["Invalid portions", "As porções de cada receita devem ser maiores que 0."],
    ["Meal must have at least one item", "A refeição precisa ter pelo menos um item ou receita."],
    ["Invalid calories goal", "Meta de calorias inválida."],
    ["Invalid protein goal", "Meta de proteínas inválida."],
    ["Invalid carbohydrate goal", "Meta de carboidratos inválida."],
    ["Invalid fat goal", "Meta de gorduras inválida."],
    ["Invalid fiber goal", "Meta de fibras inválida."],
    ["Goals must be an object", "Não foi possível salvar as metas."],
    ["Invalid quantity", "A quantidade de cada item deve ser maior que 0."],
    ["Invalid date", "Data inválida."],
    ["Invalid Unit", "Unidade inválida."],
    ["Invalid Calories", "Calorias inválidas."],
    ["Invalid Protein", "Proteínas inválidas."],
    ["Invalid Carbohydrate", "Carboidratos inválidos."],
    ["Invalid Fat", "Gorduras inválidas."],
    ["Invalid Fiber", "Fibras inválidas."],
    ["Name is required.", "O nome é obrigatório."],
    ["Name must be at least 3 characters long.", "O nome deve ter pelo menos 3 caracteres."],
    ["Name must not exceed 100 characters.", "O nome deve ter no máximo 100 caracteres."],
    [
      "Description must be at least 3 characters long.",
      "A descrição deve ter pelo menos 3 caracteres.",
    ],
    [
      "Description must not exceed 500 characters.",
      "A descrição deve ter no máximo 500 caracteres.",
    ],
    ["Email already registered", "Já existe uma conta com esse e-mail."],
    ["Invalid email or password", "E-mail ou senha incorretos."],
    [
      "Too many login attempts",
      "Muitas tentativas de login. Aguarde 15 minutos e tente novamente.",
    ],
    ["Authentication required", "Sua sessão expirou. Entre novamente."],
    ["Email is required.", "Informe o e-mail."],
    ["Invalid email.", "E-mail inválido."],
    ["Email must not exceed 254 characters.", "O e-mail deve ter no máximo 254 caracteres."],
    ["Password is required.", "Informe a senha."],
    ["Password must be at least 8 characters long.", "A senha deve ter pelo menos 8 caracteres."],
    ["Password must not exceed 72 characters.", "A senha deve ter no máximo 72 caracteres."],
  ])("translates %p", (apiMessage, translated) => {
    expect(translateApiMessage(apiMessage, "Falhou")).toBe(translated);
  });

  test.each([
    ["Internal server error"],
    ["Routes must be registered before listen"],
    ["constructor"],
    [undefined],
    [42],
  ])("uses the fallback for %p", (apiMessage) => {
    expect(translateApiMessage(apiMessage, "Falhou")).toBe("Falhou");
  });
});
