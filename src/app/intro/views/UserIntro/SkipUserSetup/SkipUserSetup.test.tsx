import SkipUserSetup, { Labels } from "./SkipUserSetup";

import { authResolvers } from "@/testing/resolvers/auth";
import {
  mockModal,
  renderWithProviders,
  screen,
  setupMockServer,
  userEvent,
  waitFor,
} from "@/testing/utils";

setupMockServer(authResolvers.completeIntro.handler());

const { mockClose } = await mockModal();

describe("SkipUserSetup", () => {
  beforeEach(() => {
    authResolvers.completeIntro.resolved = false;
  });

  it("closes the modal when cancelled", async () => {
    renderWithProviders(<SkipUserSetup />);

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(mockClose).toHaveBeenCalled();
  });

  it("completes the intro and closes the modal", async () => {
    renderWithProviders(<SkipUserSetup />);

    await userEvent.click(screen.getByRole("button", { name: Labels.Skip }));

    await waitFor(() => {
      expect(authResolvers.completeIntro.resolved).toBe(true);
    });
    await waitFor(() => {
      expect(mockClose).toHaveBeenCalled();
    });
  });
});
