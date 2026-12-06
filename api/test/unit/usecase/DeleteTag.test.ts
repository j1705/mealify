import DeleteTagUseCase from "../../../src/application/usecase/tag/DeleteTag";
import { TagInUseError, TagNotFoundError } from "../../../src/domain/error/DomainError";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";
import { LUNCH_TAG_ID } from "../../doubles/systemTags";

const USER_ID = 1;
const OTHER_USER_ID = 2;
const UNKNOWN_TAG_ID = 999;

describe("DeleteTagUseCase", () => {
  let tagRepository: TagRepositoryMemory;
  let deleteTag: DeleteTagUseCase;

  beforeEach(() => {
    tagRepository = new TagRepositoryMemory();
    deleteTag = new DeleteTagUseCase(tagRepository);
  });

  test("Should delete a tag of the user", async () => {
    const tag = tagRepository.addUserTag(USER_ID, "Pré-treino");

    const output = await deleteTag.execute(USER_ID, tag.getId()!);

    expect(output).toEqual({ message: "Tag deleted!" });
    expect(await tagRepository.getVisibleTag(USER_ID, tag.getId()!)).toBeNull();
  });

  test.each([
    ["a system tag", () => LUNCH_TAG_ID],
    [
      "a tag of another user",
      (repository: TagRepositoryMemory) =>
        repository.addUserTag(OTHER_USER_ID, "Madrugada").getId()!,
    ],
    ["an unknown tag", () => UNKNOWN_TAG_ID],
  ])("Should not find %s to delete", async (_case, tagIdIn) => {
    await expect(deleteTag.execute(USER_ID, tagIdIn(tagRepository))).rejects.toThrow(
      TagNotFoundError,
    );
  });

  test("Should refuse to delete a tag used in a meal, keeping it", async () => {
    const tag = tagRepository.addUserTag(USER_ID, "Pré-treino");
    tagRepository.markAsUsedInMeal(tag.getId()!);

    await expect(deleteTag.execute(USER_ID, tag.getId()!)).rejects.toThrow(TagInUseError);
    expect(await tagRepository.getVisibleTag(USER_ID, tag.getId()!)).not.toBeNull();
  });
});
