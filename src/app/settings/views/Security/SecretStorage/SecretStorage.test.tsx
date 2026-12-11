import SecretStorage from "./SecretStorage";

import * as factory from "@/testing/factories";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  mockIsPending,
  renderWithProviders,
  screen,
  setupMockServer,
} from "@/testing/utils";

const mockServer = setupMockServer(
  systemResolvers.getSystemInfo.handler(
    factory.systemInfo({ vault_enabled: false })
  )
);

it("displays loading text if Vault status has not loaded", () => {
  mockIsPending();
  renderWithProviders(<SecretStorage />);

  expect(screen.getByText(/Loading.../)).toBeInTheDocument();
});

it("renders the Vault section", async () => {
  const state = factory.rootState({
    controller: factory.controllerState({
      loaded: true,
      items: [factory.controller({ vault_configured: false })],
    }),
  });

  renderWithProviders(<SecretStorage />, { state });

  expect(await screen.findByText(/Integrate with Vault/)).toBeInTheDocument();
});

it("renders an error if system information fails to load", async () => {
  mockServer.use(systemResolvers.getSystemInfo.error());
  renderWithProviders(<SecretStorage />);

  expect(
    await screen.findByText("Error while fetching system information")
  ).toBeInTheDocument();
  expect(screen.queryByText(/Integrate with Vault/)).not.toBeInTheDocument();
});
