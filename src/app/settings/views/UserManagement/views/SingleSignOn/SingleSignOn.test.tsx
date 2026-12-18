import SingleSignOn from "./SingleSignOn";
import ResetSingleSignOn from "./components/ResetSingleSignOn";

import { Entitlement } from "@/app/settings/views/UserManagement/views/Groups/constants";
import * as factory from "@/testing/factories";
import { authResolvers, mockOauthProvider } from "@/testing/resolvers/auth";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  mockIsPending,
  mockModal,
  renderWithProviders,
  screen,
  setupMockServer,
  userEvent,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  authResolvers.getActiveOauthProvider.handler(),
  authResolvers.getCurrentUser.handler(),
  authResolvers.getMeEntitlements.handler(),
  systemResolvers.getSystemInfo.handler(
    factory.systemInfo({ maas_url: "http://example.com/maas" })
  )
);

const { mockOpen } = await mockModal();

describe("Single sign-on", () => {
  it("displays a spinner while loading provider information", async () => {
    mockIsPending();

    renderWithProviders(<SingleSignOn />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("displays a pre-filled form when provider data loads", async () => {
    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    expect(screen.getByRole("textbox", { name: /Name/i })).toHaveValue(
      mockOauthProvider.name
    );
  });

  it("displays an empty form if no provider is found", async () => {
    mockServer.use(
      authResolvers.getActiveOauthProvider.error({
        message: "Not found",
        code: 404,
        kind: "Error",
      })
    );

    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    expect(screen.queryByText(/Error/)).not.toBeInTheDocument();

    expect(screen.getByRole("textbox", { name: /Name/i })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: /Redirect URI/i })).toHaveValue(
      "http://example.com/maas/r/login/oidc/callback"
    );
  });

  it("displays an error message for other kinds of errors", async () => {
    mockServer.use(
      authResolvers.getActiveOauthProvider.error({
        message: "Internal server error",
        code: 500,
        kind: "Error",
      })
    );

    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByText("Error while fetching OIDC provider")
      ).toBeInTheDocument();
    });

    expect(screen.getByText("Internal server error")).toBeInTheDocument();
  });

  it("disables the 'Reset' button and shows a tooltip when no OIDC configuration exists", async () => {
    mockServer.use(
      authResolvers.getActiveOauthProvider.error({
        message: "Not found",
        code: 404,
        kind: "Error",
      })
    );

    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    const resetButton = screen.getByRole("button", { name: /Reset/i });

    expect(resetButton).toBeAriaDisabled();

    await userEvent.hover(resetButton);

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveTextContent(
        "No single sign-on provider is configured."
      );
    });
  });

  it("enables the 'Reset' button and does not show a tooltip when OIDC is configured", async () => {
    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    const resetButton = screen.getByRole("button", { name: /Reset/i });

    expect(resetButton).not.toBeAriaDisabled();

    await userEvent.hover(resetButton);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("opens the modal when 'Reset' is clicked", async () => {
    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: /Reset/i }));

    expect(mockOpen).toHaveBeenCalledWith({
      component: ResetSingleSignOn,
      title: "Reset OIDC configuration",
      props: {
        id: mockOauthProvider.id,
      },
    });
  });

  it("disables the form fields and 'Reset' button without edit permissions", async () => {
    mockServer.use(
      authResolvers.getMeEntitlements.handler([
        factory.entitlement({
          entitlement: Entitlement.CAN_VIEW_IDENTITIES,
        }),
      ])
    );

    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    expect(screen.getByRole("textbox", { name: /Name/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Reset/i })).toBeAriaDisabled();
  });

  it("enables the form fields with edit permissions", async () => {
    mockServer.use(
      authResolvers.getMeEntitlements.handler([
        factory.entitlement({
          entitlement: Entitlement.CAN_EDIT_IDENTITIES,
        }),
      ])
    );

    renderWithProviders(<SingleSignOn />);

    await waitFor(() => {
      expect(
        screen.getByRole("form", { name: "Single sign-on form" })
      ).toBeInTheDocument();
    });

    expect(screen.getByRole("textbox", { name: /Name/i })).toBeEnabled();
    expect(
      screen.getByRole("button", { name: /Reset/i })
    ).not.toBeAriaDisabled();
  });

  it("displays an error if system information fails to load", async () => {
    mockServer.use(systemResolvers.getSystemInfo.error());

    renderWithProviders(<SingleSignOn />);

    expect(
      await screen.findByText("Error while fetching system information")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("form", { name: "Single sign-on form" })
    ).not.toBeInTheDocument();
  });
});
