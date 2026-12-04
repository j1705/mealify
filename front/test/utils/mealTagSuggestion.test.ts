import { describe, expect, test } from "vitest";
import { suggestSystemTag } from "../../src/utils/mealTagSuggestion";
import { visibleTags } from "../tagFixtures";

describe("suggestSystemTag", () => {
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
  ])("suggests at %i hours the tag %p", (hour, expected) => {
    expect(suggestSystemTag(hour, visibleTags)?.name).toBe(expected);
  });

  test("suggests nothing when the system tags are not loaded", () => {
    expect(suggestSystemTag(12, [])).toBeUndefined();
  });
});
