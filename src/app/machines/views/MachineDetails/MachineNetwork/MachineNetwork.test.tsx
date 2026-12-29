import MachineNetwork from "./MachineNetwork";

import type { SetSelected } from "@/app/base/components/node/networking/types";
import urls from "@/app/base/urls";
import { NetworkInterfaceTypes } from "@/app/store/types/enum";
import * as factory from "@/testing/factories";
import { authResolvers } from "@/testing/resolvers/auth";
import {
  act,
  mockSidePanel,
  screen,
  renderWithProviders,
  setupMockServer,
  userEvent,
  waitFor,
} from "@/testing/utils";

setupMockServer(
  authResolvers.getCurrentUser.handler(),
  authResolvers.getMeEntitlements.handler()
);

const { mockOpen } = await mockSidePanel();

const machineRoutePattern = `${urls.machines.machine.index(null)}/*`;
const networkUrl = urls.machines.machine.network({ id: "abc123" });

it("displays a spinner if machine is loading", () => {
  const state = factory.rootState({
    machine: factory.machineState({
      items: [],
    }),
  });
  renderWithProviders(<MachineNetwork />, {
    state,
    initialEntries: [networkUrl],
    pattern: machineRoutePattern,
  });
  expect(screen.getByLabelText("Loading machine")).toBeInTheDocument();
  expect(screen.queryByLabelText("Machine network")).not.toBeInTheDocument();
});

it("displays the network tab when loaded", () => {
  const state = factory.rootState({
    machine: factory.machineState({
      items: [factory.machineDetails({ system_id: "abc123" })],
    }),
  });
  renderWithProviders(<MachineNetwork />, {
    state,
    initialEntries: [networkUrl],
    pattern: machineRoutePattern,
  });
  expect(screen.queryByLabelText("Loading machine")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Machine network")).toBeInTheDocument();
});

describe("interface selection", () => {
  const getState = () =>
    factory.rootState({
      fabric: factory.fabricState({ loaded: true }),
      machine: factory.machineState({
        items: [
          factory.machineDetails({
            system_id: "abc123",
            interfaces: [
              factory.machineInterface({
                id: 1,
                name: "eth0",
                type: NetworkInterfaceTypes.PHYSICAL,
                vlan_id: 5,
              }),
              factory.machineInterface({
                id: 2,
                name: "eth1",
                type: NetworkInterfaceTypes.PHYSICAL,
                vlan_id: 5,
              }),
            ],
          }),
        ],
        loaded: true,
        statuses: { abc123: factory.machineStatus() },
      }),
      subnet: factory.subnetState({ loaded: true }),
      vlan: factory.vlanState({ loaded: true }),
    });

  const selectBothInterfaces = async () => {
    await userEvent.click(screen.getByRole("checkbox", { name: /eth0/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /eth1/ }));
  };

  it("clears the checked rows when a form clears the selection", async () => {
    renderWithProviders(<MachineNetwork />, {
      state: getState(),
      initialEntries: [networkUrl],
      pattern: machineRoutePattern,
    });
    await selectBothInterfaces();
    const createBond = screen.getByRole("button", { name: "Create bond" });
    await waitFor(() => {
      expect(createBond).not.toBeAriaDisabled();
    });

    // Closing the bond form clears the selection through the setSelected prop.
    await userEvent.click(createBond);
    const { setSelected } = (
      mockOpen.mock.lastCall![0] as { props: { setSelected: SetSelected } }
    ).props;
    act(() => {
      setSelected([]);
    });

    expect(screen.getByRole("checkbox", { name: /eth0/ })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /eth1/ })).not.toBeChecked();

    // Selecting the interfaces again enables the action.
    await selectBothInterfaces();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Create bond" })
      ).not.toBeAriaDisabled();
    });
  });
});
