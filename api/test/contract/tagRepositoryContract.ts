import TagRepository from "../../src/application/repository/TagRepository";
import Tag from "../../src/domain/entity/Tag";
import { TagAlreadyRegisteredError, TagInUseError } from "../../src/domain/error/DomainError";
import { SYSTEM_TAG_NAMES } from "../doubles/systemTags";

export type TagRepositoryHarness = {
  repository: TagRepository;
  createUser(): Promise<number>;
  createUserTag(userId: number, name: string): Promise<Tag>;
  markAsUsedInMeal(tagId: number, userId: number): Promise<void>;
  dispose(): Promise<void>;
};

const UNKNOWN_TAG_ID = 2_000_000_000;

export function describeTagRepositoryContract(createHarness: () => Promise<TagRepositoryHarness>) {
  describe("TagRepository contract", () => {
    let harness: TagRepositoryHarness;
    let repository: TagRepository;
    let ownerId: number;
    let otherUserId: number;

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
      ownerId = await harness.createUser();
      otherUserId = await harness.createUser();
    });

    afterAll(async () => {
      await harness.dispose();
    });

    test("Should list the system tags in the order of the day", async () => {
      const tags = await repository.getVisibleTags(ownerId);

      expect(tags.map((tag) => tag.getName())).toEqual(SYSTEM_TAG_NAMES);
      expect(tags.map((tag) => tag.getPosition())).toEqual([1, 2, 3, 4, 5, 6]);
      expect(tags.every((tag) => tag.isSystem())).toBe(true);
    });

    describe("saving a tag of the user", () => {
      let userId: number;

      beforeAll(async () => {
        userId = await harness.createUser();
      });

      test("Should save a tag and find it among the user's tags", async () => {
        const { tagId } = await repository.saveTag(Tag.create(userId, "Pós-treino"));

        const found = await repository.getVisibleTag(userId, tagId);
        expect(found?.getName()).toBe("Pós-treino");
        expect(found?.getUserId()).toBe(userId);
        expect(found?.getPosition()).toBeNull();
        expect((await repository.getVisibleTags(userId)).at(-1)?.getId()).toBe(tagId);
      });

      test.each(["pós-treino", "POS-TREINO"])(
        "Should refuse a name the user already has, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.saveTag(Tag.create(userId, name))).rejects.toThrow(
            TagAlreadyRegisteredError,
          );
        },
      );

      test.each(["almoço", "Almoco"])(
        "Should refuse the name of a system tag, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.saveTag(Tag.create(userId, name))).rejects.toThrow(
            TagAlreadyRegisteredError,
          );
        },
      );

      test("Should accept a name that another user already has", async () => {
        const otherUserId = await harness.createUser();
        await repository.saveTag(Tag.create(otherUserId, "Madrugada"));

        const { tagId } = await repository.saveTag(Tag.create(userId, "Madrugada"));

        expect((await repository.getVisibleTag(userId, tagId))?.getName()).toBe("Madrugada");
      });
    });

    describe("renaming a tag of the user", () => {
      let userId: number;
      let snack: Tag;

      beforeAll(async () => {
        userId = await harness.createUser();
        snack = await harness.createUserTag(userId, "Lanchinho");
        await harness.createUserTag(userId, "Pré-treino");
      });

      test("Should rename the tag, finding it by the new name", async () => {
        const { tagId } = await repository.updateTag(snack.rename("Merenda"));

        expect(tagId).toBe(snack.getId());
        expect((await repository.getVisibleTag(userId, tagId))?.getName()).toBe("Merenda");
      });

      test("Should accept the tag's own name in another case", async () => {
        await repository.updateTag(snack.rename("MERENDA"));

        expect((await repository.getVisibleTag(userId, snack.getId()!))?.getName()).toBe("MERENDA");
      });

      test.each(["pre-treino", "almoco"])(
        "Should refuse a name of another visible tag, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.updateTag(snack.rename(name))).rejects.toThrow(
            TagAlreadyRegisteredError,
          );
        },
      );
    });

    describe("deleting a tag of the user", () => {
      let userId: number;

      beforeAll(async () => {
        userId = await harness.createUser();
      });

      test("Should delete the tag", async () => {
        const tag = await harness.createUserTag(userId, "Descartável");

        await repository.deleteTag(userId, tag.getId()!);

        expect(await repository.getVisibleTag(userId, tag.getId()!)).toBeNull();
      });

      test("Should not delete a tag of another user", async () => {
        const othersTag = await harness.createUserTag(otherUserId, "Alheia");

        await repository.deleteTag(userId, othersTag.getId()!);

        expect(await repository.getVisibleTag(otherUserId, othersTag.getId()!)).not.toBeNull();
      });

      test("Should tell whether a tag is used in a meal", async () => {
        const tag = await harness.createUserTag(userId, "Usada");
        expect(await repository.isTagInUse(tag.getId()!)).toBe(false);

        await harness.markAsUsedInMeal(tag.getId()!, userId);

        expect(await repository.isTagInUse(tag.getId()!)).toBe(true);
      });

      test("Should refuse to delete a tag used in a meal, keeping it", async () => {
        const tag = await harness.createUserTag(userId, "Em uso");
        await harness.markAsUsedInMeal(tag.getId()!, userId);

        await expect(repository.deleteTag(userId, tag.getId()!)).rejects.toThrow(TagInUseError);
        expect(await repository.getVisibleTag(userId, tag.getId()!)).not.toBeNull();
      });
    });

    describe("with tags of users", () => {
      let preWorkout: Tag;
      let othersTag: Tag;

      beforeAll(async () => {
        preWorkout = await harness.createUserTag(ownerId, "Pré-treino");
        await harness.createUserTag(ownerId, "abacate");
        await harness.createUserTag(ownerId, "Ômega");
        othersTag = await harness.createUserTag(otherUserId, "Madrugada");
      });

      test("Should list the user's own tags after the system ones, ignoring case and accents", async () => {
        const tags = await repository.getVisibleTags(ownerId);

        expect(tags.map((tag) => tag.getName())).toEqual([
          ...SYSTEM_TAG_NAMES,
          "abacate",
          "Ômega",
          "Pré-treino",
        ]);
        expect(tags.at(-1)?.getUserId()).toBe(ownerId);
        expect(tags.at(-1)?.getPosition()).toBeNull();
      });

      test("Should find a system tag by id for any user", async () => {
        const [breakfast] = await repository.getVisibleTags(ownerId);

        const found = await repository.getVisibleTag(otherUserId, breakfast!.getId()!);

        expect(found?.getName()).toBe("Café da manhã");
        expect(found?.isSystem()).toBe(true);
      });

      test("Should find the user's own tag by id", async () => {
        const found = await repository.getVisibleTag(ownerId, preWorkout.getId()!);

        expect(found?.getName()).toBe("Pré-treino");
        expect(found?.getUserId()).toBe(ownerId);
      });

      test("Should not find a tag of another user", async () => {
        expect(await repository.getVisibleTag(ownerId, othersTag.getId()!)).toBeNull();
      });

      test("Should return null for an unknown id", async () => {
        expect(await repository.getVisibleTag(ownerId, UNKNOWN_TAG_ID)).toBeNull();
      });
    });
  });
}
