import Clock from "../../src/application/clock/Clock";
import ItemRepository from "../../src/application/repository/ItemRepository";
import Item from "../../src/domain/entity/Item";
import { TacoFood } from "../taco/parseTacoRow";
import registerItems from "./registerItems";

const TACO_UNIT = "g";

export default async function importTacoFoods(
  repository: ItemRepository,
  clock: Clock,
  foods: TacoFood[],
) {
  return registerItems(
    repository,
    foods.map((food) => toItem(food, clock.now())),
  );
}

function toItem(food: TacoFood, createdAt: Date): Item {
  const { name, calories, protein, carbohydrate, fat, fiber } = food;
  const props = { name, unit: TACO_UNIT, calories, protein, carbohydrate, fat, fiber };
  return Item.createFromTaco(props, food.code, createdAt);
}
