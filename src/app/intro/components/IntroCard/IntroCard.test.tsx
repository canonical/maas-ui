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

  it("exposes a success status when complete without errors", () => {
    renderWithProviders(
      <IntroCard complete={true} hasErrors={false} title="Setup MAAS">
        Card content
      </IntroCard>
    );

    expect(screen.getByRole("img", { name: "success" })).toBeVisible();
  });

  it("exposes an error status when complete with errors", () => {
    renderWithProviders(
      <IntroCard complete={true} hasErrors={true} title="Setup MAAS">
        Card content
      </IntroCard>
    );

    expect(screen.getByRole("img", { name: "error" })).toBeVisible();
  });

  it("exposes an incomplete success status when incomplete", () => {
    renderWithProviders(
      <IntroCard complete={false} hasErrors={false} title="Setup MAAS">
        Card content
      </IntroCard>
    );

    expect(screen.getByRole("img", { name: "success-grey" })).toBeVisible();
  });
});
