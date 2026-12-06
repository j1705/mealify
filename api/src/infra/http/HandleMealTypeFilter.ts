import BadRequestError from "./BadRequestError";
import { parseResourceId } from "./resourceId";

export default class HandleMealTypeFilter {
  private value: number | undefined;

  constructor(mealTypeId: string | undefined) {
    if (!mealTypeId) {
      this.value = undefined;
      return;
    }
    const parsed = parseResourceId(mealTypeId);
    if (parsed === null) throw new BadRequestError("Invalid meal type filter");
    this.value = parsed;
  }

  getValue() {
    return this.value;
  }
}
