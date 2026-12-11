import VaultNotification from "./VaultNotification";

import { NodeType } from "@/app/store/types/node";
import * as factory from "@/testing/factories";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  mockIsPending,
  renderWithProviders,
  screen,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  systemResolvers.getSystemInfo.handler(
    factory.systemInfo({ vault_enabled: false })
  )
);

it("does not display a notification when controllers have not loaded", async () => {
  const state = factory.rootState();
  state.controller.loaded = false;
  state.controller.items = [
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  await waitFor(() => {
    expect(systemResolvers.getSystemInfo.resolved).toBe(true);
  });
  expect(
    screen.queryByText(/Incomplete Vault integration/)
  ).not.toBeInTheDocument();
});

it("does not display a notification when Vault status has not loaded", () => {
  mockIsPending();
  const state = factory.rootState();
  state.controller.loaded = true;
  state.controller.items = [
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  expect(
    screen.queryByText(/Incomplete Vault integration/)
  ).not.toBeInTheDocument();
});

it("displays a notification when data has loaded and not all controllers are configured", async () => {
  const state = factory.rootState();
  state.controller.loaded = true;
  state.controller.items = [
    factory.controller({
      vault_configured: false,
      node_type: NodeType.REGION_AND_RACK_CONTROLLER,
    }),
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  expect(
    await screen.findByText(/Incomplete Vault integration/)
  ).toBeInTheDocument();
});

it("displays a notification when data has loaded and secrets are not migrated to Vault", async () => {
  const state = factory.rootState();
  state.controller.loaded = true;
  state.controller.items = [
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_AND_RACK_CONTROLLER,
    }),
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  expect(
    await screen.findByText(/Incomplete Vault integration/)
  ).toBeInTheDocument();
});

it("doesn't display a notification if vault setup is complete", async () => {
  const state = factory.rootState();
  state.controller.loaded = true;
  mockServer.use(
    systemResolvers.getSystemInfo.handler(
      factory.systemInfo({ vault_enabled: true })
    )
  );
  state.controller.items = [
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_AND_RACK_CONTROLLER,
    }),
    factory.controller({
      vault_configured: true,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  await waitFor(() => {
    expect(systemResolvers.getSystemInfo.resolved).toBe(true);
  });
  expect(
    screen.queryByText(/Incomplete Vault integration/)
  ).not.toBeInTheDocument();
});

it("doesn't display a notification if vault setup has not been started", async () => {
  const state = factory.rootState();
  state.controller.loaded = true;
  state.controller.items = [
    factory.controller({
      vault_configured: false,
      node_type: NodeType.REGION_AND_RACK_CONTROLLER,
    }),
    factory.controller({
      vault_configured: false,
      node_type: NodeType.REGION_CONTROLLER,
    }),
  ];
  renderWithProviders(<VaultNotification />, {
    state,
  });
  await waitFor(() => {
    expect(systemResolvers.getSystemInfo.resolved).toBe(true);
  });
  expect(
    screen.queryByText(/Incomplete Vault integration/)
  ).not.toBeInTheDocument();
});
