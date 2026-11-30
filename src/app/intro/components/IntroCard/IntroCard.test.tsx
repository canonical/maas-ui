import IntroCard from "./IntroCard";

import { screen, renderWithProviders, within } from "@/testing/utils";

describe("IntroCard", () => {
  it("exposes the help link separately from the card heading", () => {
    renderWithProviders(
      <IntroCard title="Setup MAAS" titleLink={<a href="#help">Help</a>}>
        Card content
      </IntroCard>
    );

    const card = within(screen.getByRole("group", { name: /Setup MAAS/ }));
    expect(
      card.getByRole("heading", { level: 1, name: /Setup MAAS/ })
    ).not.toHaveAccessibleName(/Help/);
    expect(card.getByRole("link", { name: "Help" })).toBeVisible();
  });

  it.each([
    { complete: true, hasErrors: false, status: "success" },
    { complete: true, hasErrors: true, status: "error" },
    { complete: false, hasErrors: false, status: "success-grey" },
  ])("exposes the $status status to assistive technology", (props) => {
    const { complete, hasErrors, status } = props;
    renderWithProviders(
      <IntroCard complete={complete} hasErrors={hasErrors} title="Setup MAAS">
        Card content
      </IntroCard>
    );

    expect(screen.getByRole("img", { name: status })).toBeVisible();
  });
});
