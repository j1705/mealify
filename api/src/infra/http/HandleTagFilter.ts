import BadRequestError from "./BadRequestError";
import { parseResourceId } from "./resourceId";

export default class HandleTagFilter {
  private value: number | undefined;

  constructor(tagId: string | undefined) {
    if (!tagId) {
      this.value = undefined;
      return;
    }
    const parsed = parseResourceId(tagId);
    if (parsed === null) throw new BadRequestError("Invalid tag filter");
    this.value = parsed;
  }

  getValue() {
    return this.value;
  }
}
