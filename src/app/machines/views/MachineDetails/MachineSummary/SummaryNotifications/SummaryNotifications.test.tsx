import SummaryNotifications from "./SummaryNotifications";

import urls from "@/app/base/urls";
import type { RootState } from "@/app/store/root/types";
import { PowerState } from "@/app/store/types/enum";
import { NodeStatus } from "@/app/store/types/node";
import * as factory from "@/testing/factories";
import { architecturesResolvers } from "@/testing/resolvers/architectures";
import {
  screen,
  within,
  renderWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  architecturesResolvers.listArchitectures.handler(
    factory.architecturesFactory.build({ items: ["amd64"] })
  )
);

const machineRoutePattern = `${urls.machines.machine.index(null)}/*`;
const summaryUrl = urls.machines.machine.summary({ id: "abc123" });

describe("SummaryNotifications", () => {
  let state: RootState;
  beforeEach(() => {
    state = factory.rootState({
      general: factory.generalState({
        powerTypes: factory.powerTypesState({
          data: [factory.powerType()],
        }),
      }),
      machine: factory.machineState({
        items: [
          factory.machineDetails({
            architecture: "amd64",
            events: [factory.machineEvent()],
            system_id: "abc123",
          }),
        ],
      }),
    });
  });

  it("handles no notifications", async () => {
    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });
    expect(
      await screen.findByTestId("machine-notifications-list")
    ).toBeEmptyDOMElement();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("can display a power error", async () => {
    state.machine.items = [
      factory.machineDetails({
        architecture: "amd64",
        events: [
          factory.machineEvent({
            description: "machine timed out",
          }),
        ],
        power_state: PowerState.ERROR,
        system_id: "abc123",
      }),
    ];

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Script - machine timed out/i
    );
  });

  it("can display a rack connection error", async () => {
    state.general.powerTypes.data = [];

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no rack controller is currently connected/i
    );
  });

  it("can display an architecture error", async () => {
    state.machine.items[0].architecture = "";

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /This machine currently has an invalid architecture/i
    );
  });

  it("can display a boot images error", async () => {
    mockServer.use(
      architecturesResolvers.listArchitectures.handler(
        factory.architecturesFactory.build({ items: [] })
      )
    );

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /No boot images have been imported/i
    );
  });

  it("can display a hardware status", async () => {
    state.machine.items[0].cpu_count = 0;

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /Commission this machine to get CPU/i
    );
  });

  it("can display a failed hardware sync notification", async () => {
    state.machine.items = [
      factory.machineDetails({
        architecture: "amd64",
        system_id: "abc123",
        status: NodeStatus.DEPLOYED,
        is_sync_healthy: false,
      }),
    ];

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /This machine was not synced when it was scheduled./i
    );
    expect(
      within(screen.getByRole("status")).getByRole("link", {
        name: "machine logs",
      })
    ).toBeInTheDocument();
  });

  it("does not display architecture errors if architectures fail to load", async () => {
    mockServer.use(architecturesResolvers.listArchitectures.error());
    state.machine.items = [
      factory.machineDetails({
        architecture: "",
        cpu_count: 0,
        system_id: "abc123",
      }),
    ];

    renderWithProviders(<SummaryNotifications />, {
      state,
      initialEntries: [summaryUrl],
      pattern: machineRoutePattern,
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      /Commission this machine to get CPU/i
    );
    await waitFor(() => {
      expect(architecturesResolvers.listArchitectures.resolved).toBe(true);
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
