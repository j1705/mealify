import totalNutrients from "../../../src/domain/service/totalNutrients";

describe("totalNutrients", () => {
  test("Should sum each nutrient, counting the items without fiber data", () => {
    const totals = totalNutrients([
      { calories: 100, carbohydrate: 10, protein: 5, fat: 2, fiber: 3 },
      { calories: 50, carbohydrate: 1, protein: 2, fat: 4, fiber: null },
    ]);

    expect(totals).toEqual({
      calories: 150,
      carbohydrate: 11,
      protein: 7,
      fat: 6,
      fiber: { amount: 3, itemsWithoutData: 1 },
    });
  });
});
