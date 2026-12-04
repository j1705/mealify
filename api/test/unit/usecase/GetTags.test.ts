import GetTagsUseCase from "../../../src/application/usecase/tag/GetTags";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";
import { SYSTEM_TAG_NAMES } from "../../doubles/systemTags";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("GetTagsUseCase", () => {
  test("Should list the system tags followed by the user's own tags", async () => {
    const tagRepository = new TagRepositoryMemory();
    const preWorkout = tagRepository.addUserTag(USER_ID, "Pré-treino");
    tagRepository.addUserTag(OTHER_USER_ID, "Madrugada");

    const output = await new GetTagsUseCase(tagRepository).execute(USER_ID);

    expect(output.map((tag) => tag.name)).toEqual([...SYSTEM_TAG_NAMES, "Pré-treino"]);
    expect(output[0]).toEqual({ id: 1, name: "Café da manhã", system: true, position: 1 });
    expect(output.at(-1)).toEqual({
      id: preWorkout.getId(),
      name: "Pré-treino",
      system: false,
      position: null,
    });
  });
});
