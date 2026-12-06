import { describe, expect, test } from "vitest";
import { suggestSystemMealType } from "../../src/utils/mealTypeSuggestion";
import { visibleMealTypes } from "../mealTypeFixtures";

describe("suggestSystemMealType", () => {
  test.each([
    [0, "Café da manhã"],
    [9, "Café da manhã"],
    [10, "Lanche da manhã"],
    [11, "Lanche da manhã"],
    [12, "Almoço"],
    [14, "Almoço"],
    [15, "Lanche da tarde"],
    [17, "Lanche da tarde"],
    [18, "Jantar"],
    [20, "Jantar"],
    [21, "Ceia"],
    [23, "Ceia"],
  ])("suggests at %i hours the meal type %p", (hour, expected) => {
    expect(suggestSystemMealType(hour, visibleMealTypes)?.name).toBe(expected);
  });

  test("suggests nothing when the system meal types are not loaded", () => {
    expect(suggestSystemMealType(12, [])).toBeUndefined();
  });
});
