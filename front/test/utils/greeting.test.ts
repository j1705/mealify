import { describe, expect, test } from "vitest";
import { firstName, greeting } from "../../src/utils/greeting";

describe("firstName", () => {
  test("takes the first word of the full name", () => {
    expect(firstName("Julio Calheiros")).toBe("Julio");
  });

  test("uses a single-word name whole", () => {
    expect(firstName("Julio")).toBe("Julio");
  });

  test("ignores spaces around and between the words", () => {
    expect(firstName("  Julio   Calheiros ")).toBe("Julio");
  });
});

describe("greeting", () => {
  test.each([
    [0, "Bom dia, Julio!"],
    [11, "Bom dia, Julio!"],
    [12, "Boa tarde, Julio!"],
    [17, "Boa tarde, Julio!"],
    [18, "Boa noite, Julio!"],
    [23, "Boa noite, Julio!"],
  ])("greets at %i hours with %p", (hour, expected) => {
    expect(greeting(hour, "Julio")).toBe(expected);
  });
});
