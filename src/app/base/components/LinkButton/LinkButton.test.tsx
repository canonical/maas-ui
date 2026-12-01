import LinkButton from "./LinkButton";

import { renderWithProviders, screen, userEvent } from "@/testing/utils";

describe("LinkButton", () => {
  it("renders a link with Pragma button classes", () => {
    renderWithProviders(
      <LinkButton appearance="positive" to="/machines">
        Continue
      </LinkButton>
    );

    const link = screen.getByRole("link", { name: "Continue" });
    expect(link).toHaveAttribute("href", "/machines");
    expect(link).toHaveClass("ds", "button", "primary", "constructive");
  });

  it("does not navigate or call onClick when disabled", async () => {
    const onClick = vi.fn();
    const { router } = renderWithProviders(
      <LinkButton disabled onClick={onClick} to="/machines">
        Continue
      </LinkButton>,
      { initialEntries: ["/start"] }
    );

    const link = screen.getByRole("link", { name: "Continue" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(link);

    expect(onClick).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe("/start");
  });
});
