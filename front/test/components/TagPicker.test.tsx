import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import TagPicker from "../../src/components/meals/TagPicker";
import { lunchTag, visibleTags } from "../tagFixtures";

describe("TagPicker", () => {
  test("shows every tag as an option of a single choice", () => {
    render(<TagPicker id="tag" label="Tipo" tags={visibleTags} value={null} onChange={vi.fn()} />);

    const group = screen.getByRole("radiogroup", { name: "Tipo" });
    expect(group).toHaveAttribute("id", "tag");
    expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual(
      visibleTags.map((tag) => tag.name),
    );
  });

  test("marks the chosen tag", () => {
    render(
      <TagPicker id="tag" label="Tipo" tags={visibleTags} value={lunchTag.id} onChange={vi.fn()} />,
    );

    expect(screen.getByRole("radio", { name: "Almoço" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Jantar" })).toHaveAttribute("aria-checked", "false");
  });

  test("picks a tag when it is clicked", () => {
    const onChange = vi.fn();
    render(<TagPicker id="tag" label="Tipo" tags={visibleTags} value={null} onChange={onChange} />);

    fireEvent.click(screen.getByRole("radio", { name: "Jantar" }));

    expect(onChange).toHaveBeenCalledWith(5);
  });

  test("flags the group when invalid", () => {
    render(
      <TagPicker
        id="tag"
        label="Tipo"
        tags={visibleTags}
        value={null}
        onChange={vi.fn()}
        invalid
      />,
    );

    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
  });
});
