import Item from "../../../domain/entity/Item";
import toNumberOrNull from "../../database/toNumberOrNull";

export type ItemRow = {
  id: number;
  name: string;
  unit: string;
  calories: string;
  protein: string;
  carbohydrate: string;
  fat: string;
  fiber: string | null;
  taco_code: number | null;
  created_at: Date;
};

export function toItem(row: ItemRow): Item {
  return new Item({
    id: row.id,
    name: row.name,
    unit: row.unit,
    calories: Number(row.calories),
    carbohydrate: Number(row.carbohydrate),
    protein: Number(row.protein),
    fat: Number(row.fat),
    fiber: toNumberOrNull(row.fiber),
    tacoCode: row.taco_code,
    createdAt: row.created_at,
  });
}
