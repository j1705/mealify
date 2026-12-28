import Clock from "../../src/application/clock/Clock";
import ItemRepository from "../../src/application/repository/ItemRepository";
import Item, { CreateItemProps } from "../../src/domain/entity/Item";
import registerItems from "./registerItems";
import runSeed from "./runSeed";

type SeedItem = [
  name: string,
  unit: string,
  calories: number,
  protein: number,
  carbohydrate: number,
  fat: number,
  fiber: number | null,
  tacoCode: number | null,
];

const TACO_CODE = 7;

export const ITEMS: SeedItem[] = [
  ["Arroz branco cozido", "g", 128, 2.5, 28.1, 0.2, 1.6, 3],
  ["Arroz integral cozido", "g", 124, 2.6, 25.8, 1.0, 2.7, 1],
  ["Feijão carioca cozido", "g", 76, 4.8, 13.6, 0.5, 8.5, 561],
  ["Feijão preto cozido", "g", 77, 4.5, 14.0, 0.5, 8.4, 567],
  ["Macarrão de trigo cru", "g", 371, 10.0, 77.9, 1.3, 2.9, 40],
  ["Batata inglesa cozida", "g", 52, 1.2, 11.9, 0.0, 1.3, 91],
  ["Batata doce cozida", "g", 77, 0.6, 18.4, 0.1, 2.2, 88],
  ["Mandioca cozida", "g", 125, 0.6, 30.1, 0.3, 1.6, 129],
  ["Peito de frango sem pele grelhado", "g", 159, 32.0, 0.0, 2.5, 0.0, 410],
  ["Patinho bovino grelhado", "g", 219, 35.9, 0.0, 7.3, 0.0, 377],
  ["Carne moída (acém) cozida", "g", 212, 26.7, 0.0, 10.9, 0.0, 326],
  ["Atum em conserva em óleo", "g", 166, 26.2, 0.0, 6.0, 0.0, 277],
  ["Ovo de galinha grande", "unit", 72, 6.3, 0.4, 4.8, 0.0, null],
  ["Leite integral", "ml", 65, 2.35, 7.16, 3.04, 0.0, null],
  ["Leite desnatado", "ml", 37, 3.12, 5.14, 0.4, 0.0, null],
  ["Iogurte natural", "g", 51, 4.1, 1.9, 3.0, 0.0, 448],
  ["Queijo minas frescal", "g", 264, 17.4, 3.2, 20.2, 0.0, 461],
  ["Queijo muçarela", "g", 330, 22.6, 3.0, 25.2, 0.0, 463],
  ["Requeijão cremoso", "g", 257, 9.6, 2.4, 23.4, 0.0, 468],
  ["Pão francês", "g", 300, 8.0, 58.6, 3.1, 2.3, 53],
  ["Pão de forma integral", "g", 253, 9.4, 49.9, 3.7, 6.9, 52],
  ["Aveia em flocos", "g", 394, 13.9, 66.6, 8.5, 9.1, 7],
  ["Banana prata", "g", 98, 1.3, 26.0, 0.1, 2.0, 182],
  ["Maçã fuji com casca", "g", 56, 0.3, 15.2, 0.0, 1.3, 222],
  ["Laranja pera", "g", 37, 1.0, 8.9, 0.1, 0.8, 214],
  ["Mamão papaia", "g", 40, 0.5, 10.4, 0.1, 1.0, 226],
  ["Abacate", "g", 96, 1.2, 6.0, 8.4, 6.3, 163],
  ["Alface crespa crua", "g", 11, 1.3, 1.7, 0.2, 1.8, 78],
  ["Tomate cru", "g", 15, 1.1, 3.1, 0.2, 1.2, 157],
  ["Cenoura crua", "g", 34, 1.3, 7.7, 0.2, 3.2, 110],
  ["Brócolis cozido", "g", 25, 2.1, 4.4, 0.5, 3.4, 100],
  ["Azeite de oliva extra virgem", "g", 884, 0.0, 0.0, 100.0, 0.0, 260],
  ["Manteiga com sal", "g", 726, 0.4, 0.1, 82.4, 0.0, 261],
  ["Amendoim torrado salgado", "g", 606, 22.5, 18.7, 54.0, 7.8, 558],
  ["Café coado sem açúcar", "ml", 9, 0.7, 1.5, 0.1, 0.0, 471],
];

export function toCreateItemProps([
  name,
  unit,
  calories,
  protein,
  carbohydrate,
  fat,
  fiber,
]: SeedItem): CreateItemProps {
  return { name, unit, calories, protein, carbohydrate, fat, fiber };
}

export async function seedItems(repository: ItemRepository, clock: Clock) {
  return registerItems(
    repository,
    ITEMS.map((seedItem) => toItem(seedItem, clock.now())),
  );
}

function toItem(seedItem: SeedItem, createdAt: Date): Item {
  const props = toCreateItemProps(seedItem);
  const tacoCode = seedItem[TACO_CODE];
  return tacoCode === null
    ? Item.create(props, createdAt)
    : Item.createFromTaco(props, tacoCode, createdAt);
}

if (require.main === module) runSeed(seedItems);
