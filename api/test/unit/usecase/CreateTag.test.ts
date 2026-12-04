import CreateTagUseCase from "../../../src/application/usecase/tag/CreateTag";
import { TagAlreadyRegisteredError, ValidationError } from "../../../src/domain/error/DomainError";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("CreateTagUseCase", () => {
  let tagRepository: TagRepositoryMemory;
  let createTag: CreateTagUseCase;

  beforeEach(() => {
    tagRepository = new TagRepositoryMemory();
    createTag = new CreateTagUseCase(tagRepository);
  });

  test("Should create a tag of the user and answer it", async () => {
    const output = await createTag.execute(USER_ID, { name: "  Pré-treino " });

    expect(output).toEqual({
      id: expect.any(Number),
      name: "Pré-treino",
      system: false,
      position: null,
    });
    expect((await tagRepository.getVisibleTag(USER_ID, output.id))?.getName()).toBe("Pré-treino");
    expect(await tagRepository.getVisibleTag(OTHER_USER_ID, output.id)).toBeNull();
  });

  test("Should refuse a name already visible to the user", async () => {
    await expect(createTag.execute(USER_ID, { name: "jantar" })).rejects.toThrow(
      TagAlreadyRegisteredError,
    );
  });

  test("Should refuse an invalid name", async () => {
    await expect(createTag.execute(USER_ID, { name: "A" })).rejects.toThrow(ValidationError);
  });
});
