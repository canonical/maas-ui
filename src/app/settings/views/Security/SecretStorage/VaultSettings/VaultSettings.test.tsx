import VaultSettings, { Labels as VaultSettingsLabels } from "./VaultSettings";

import type { Controller } from "@/app/store/controller/types";
import type { RootState } from "@/app/store/root/types";
import { NodeType } from "@/app/store/types/node";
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

describe("VaultSettings", () => {
  let controllers: Controller[];
  let state: RootState;
  beforeEach(() => {
    controllers = [
      factory.controller({
        fqdn: "testcontroller1",
        node_type: NodeType.REGION_AND_RACK_CONTROLLER,
        system_id: "abc123",
        vault_configured: false,
      }),
      factory.controller({
        fqdn: "testcontroller2",
        node_type: NodeType.REGION_CONTROLLER,
        system_id: "def456",
        vault_configured: false,
      }),
    ];
    state = factory.rootState({
      controller: factory.controllerState({
        loaded: true,
        loading: false,
        items: controllers,
      }),
    });
  });

  it("displays a spinner while loading", () => {
    mockIsPending();

    renderWithProviders(<VaultSettings />, { state });

    expect(screen.getByText(VaultSettingsLabels.Loading)).toBeInTheDocument();
  });

  it("displays the vault setup instructions if Vault is not configured on any controllers", async () => {
    renderWithProviders(<VaultSettings />, { state });

    expect(
      await screen.findByText(VaultSettingsLabels.IntegrateWithVault)
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(VaultSettingsLabels.IntegrateWithVault)
    ).toBeInTheDocument();
  });

  it("displays the vault setup instructions a warning if vault is not configured on all controllers", async () => {
    controllers[0].vault_configured = true;
    state.controller.items = controllers;

    renderWithProviders(<VaultSettings />, { state });

    expect(
      await screen.findByText(
        /Incomplete Vault integration, configure 1 other controller with Vault to complete this operation./
      )
    );
    expect(
      screen.getByLabelText(
        /Incomplete Vault integration, configure 1 other controller with Vault to complete this operation./
      )
    ).toBeInTheDocument();
  });

  it("displays only the secret migration instruction if all controllers are set up but secrets are not migrated", async () => {
    controllers[0].vault_configured = true;
    controllers[1].vault_configured = true;
    state.controller.items = controllers;

    renderWithProviders(<VaultSettings />, { state });

    expect(
      await screen.findByText(VaultSettingsLabels.SecretMigrationInstructions)
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(VaultSettingsLabels.SecretMigrationInstructions)
    ).toBeInTheDocument();
    expect(
      screen.getByText("sudo maas config-vault migrate")
    ).toBeInTheDocument();
  });

  it("displays 'Vault enabled' and hides setup instructions if Vault is configured on all controllers", async () => {
    controllers[0].vault_configured = true;
    controllers[1].vault_configured = true;
    state.controller.items = controllers;
    mockServer.use(
      systemResolvers.getSystemInfo.handler(
        factory.systemInfo({ vault_enabled: true })
      )
    );

    renderWithProviders(<VaultSettings />, { state });

    expect(
      await screen.findByText(VaultSettingsLabels.VaultEnabled)
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText(VaultSettingsLabels.SetupInstructions)
    ).not.toBeInTheDocument();
  });
});
