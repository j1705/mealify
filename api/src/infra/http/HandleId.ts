import BadRequestError from "./BadRequestError";
import { parseResourceId } from "./resourceId";

export default class HandleId {
  private value: number;

  constructor(id: string | undefined) {
    const parsed = parseResourceId(id);
    if (parsed === null) throw new BadRequestError("Id invalid");
    this.value = parsed;
  }

  getValue() {
    return this.value;
  }
}
