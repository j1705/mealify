import { ItemQuantityInput } from "../../application/service/findItemsWithQuantity";
import BadRequestError from "./BadRequestError";
import { isResourceId } from "./resourceId";

export default function validateItemQuantities(
  items: unknown,
): asserts items is ItemQuantityInput[] {
  if (!Array.isArray(items)) throw new BadRequestError("Items must be an array");
  for (const item of items) {
    if (!isResourceId(item?.itemId)) throw new BadRequestError("Invalid item id");
    if (typeof item.quantity !== "number") throw new BadRequestError("Invalid item quantity");
  }
}
