import UpdateTagUseCase from "../../../src/application/usecase/tag/UpdateTag";
import {
  TagAlreadyRegisteredError,
  TagNotFoundError,
  ValidationError,
} from "../../../src/domain/error/DomainError";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";
import { LUNCH_TAG_ID } from "../../doubles/systemTags";

const USER_ID = 1;
const OTHER_USER_ID = 2;
const UNKNOWN_TAG_ID = 999;

describe("UpdateTagUseCase", () => {
  let tagRepository: TagRepositoryMemory;
  let updateTag: UpdateTagUseCase;

  beforeEach(() => {
    tagRepository = new TagRepositoryMemory();
    updateTag = new UpdateTagUseCase(tagRepository);
  });

  test("Should rename a tag of the user and answer it", async () => {
    const tag = tagRepository.addUserTag(USER_ID, "Pré-treino");

    const output = await updateTag.execute(USER_ID, tag.getId()!, { name: " Pós-treino " });

    expect(output).toEqual({ id: tag.getId(), name: "Pós-treino", system: false, position: null });
    expect((await tagRepository.getVisibleTag(USER_ID, tag.getId()!))?.getName()).toBe(
      "Pós-treino",
    );
  });

  test.each([
    ["a system tag", () => LUNCH_TAG_ID],
    [
      "a tag of another user",
      (repository: TagRepositoryMemory) =>
        repository.addUserTag(OTHER_USER_ID, "Madrugada").getId()!,
    ],
    ["an unknown tag", () => UNKNOWN_TAG_ID],
  ])("Should not find %s to rename", async (_case, tagIdIn) => {
    await expect(
      updateTag.execute(USER_ID, tagIdIn(tagRepository), { name: "Outro nome" }),
    ).rejects.toThrow(TagNotFoundError);
  });

  test("Should refuse a name already visible to the user", async () => {
    const tag = tagRepository.addUserTag(USER_ID, "Pré-treino");

    await expect(updateTag.execute(USER_ID, tag.getId()!, { name: "jantar" })).rejects.toThrow(
      TagAlreadyRegisteredError,
    );
  });

  test("Should refuse an invalid name", async () => {
    const tag = tagRepository.addUserTag(USER_ID, "Pré-treino");

    await expect(updateTag.execute(USER_ID, tag.getId()!, { name: "A" })).rejects.toThrow(
      ValidationError,
    );
  });
});
