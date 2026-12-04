import Tag from "../../domain/entity/Tag";

export type TagOutput = {
  id: number;
  name: string;
  system: boolean;
  position: number | null;
};

export function toTagOutput(tag: Tag): TagOutput {
  return {
    id: tag.getId()!,
    name: tag.getName(),
    system: tag.isSystem(),
    position: tag.getPosition(),
  };
}
