import SkipMaasSetup, { Labels } from "./SkipMaasSetup";

import urls from "@/app/base/urls";
import { configActions } from "@/app/store/config";
import * as factory from "@/testing/factories";
import { authResolvers } from "@/testing/resolvers/auth";
import {
  mockModal,
  renderWithProviders,
  screen,
  setupMockServer,
  userEvent,
  waitFor,
} from "@/testing/utils";

setupMockServer(
  authResolvers.getCurrentUser.handler(factory.user()),
  authResolvers.getMeStatistics.handler(
    factory.userStatistics({ completed_intro: false })
  )
);

const { mockClose } = await mockModal();

describe("SkipMaasSetup", () => {
  it("closes the modal when cancelled", async () => {
    renderWithProviders(<SkipMaasSetup />);

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(mockClose).toHaveBeenCalled();
  });

  it("marks the intro as complete and continues to the user setup", async () => {
    const { store, router } = renderWithProviders(<SkipMaasSetup />, {
      initialEntries: [urls.intro.index],
    });

    await userEvent.click(
      await screen.findByRole("button", { name: Labels.SkipToUserSetup })
    );

    const expectedAction = configActions.update({ completed_intro: true });
    expect(
      store.getActions().find((action) => action.type === expectedAction.type)
    ).toStrictEqual(expectedAction);
    expect(mockClose).toHaveBeenCalled();
    await waitFor(() => {
      expect(router.state.location.pathname).toBe(urls.intro.user);
    });
  });
});
