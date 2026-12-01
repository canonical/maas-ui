import { act } from "react";

import ActionButton, {
  Label,
  LOADER_MIN_DURATION,
  SUCCESS_DURATION,
} from "./ActionButton";

import { renderWithProviders, screen } from "@/testing/utils";

describe("ActionButton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders a Pragma button with its label", () => {
    renderWithProviders(
      <ActionButton appearance="positive">Save</ActionButton>
    );

    expect(screen.getByRole("button", { name: "Save" })).toHaveClass(
      "ds",
      "button",
      "primary",
      "constructive",
      "p-action-button"
    );
  });

  it("shows a spinner and disables the button while loading", () => {
    renderWithProviders(<ActionButton loading>Save</ActionButton>);

    const button = screen.getByRole("button", { name: Label.WAITING });
    expect(button).toHaveClass("is-processing");
    expect(button).toHaveAttribute("aria-disabled", "true");
  });

  it("shows a success icon after loading, then the label again", () => {
    const { rerender } = renderWithProviders(
      <ActionButton loading success={false}>
        Save
      </ActionButton>
    );

    rerender(
      <ActionButton loading={false} success>
        Save
      </ActionButton>
    );
    // The spinner stays visible for a minimum duration to avoid flickering.
    expect(
      screen.getByRole("button", { name: Label.WAITING })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(LOADER_MIN_DURATION);
    });
    expect(screen.getByRole("button", { name: Label.SUCCESS })).toHaveClass(
      "is-processing"
    );

    act(() => {
      vi.advanceTimersByTime(SUCCESS_DURATION);
    });
    expect(screen.getByRole("button", { name: "Save" })).not.toHaveClass(
      "is-processing"
    );
  });
});
