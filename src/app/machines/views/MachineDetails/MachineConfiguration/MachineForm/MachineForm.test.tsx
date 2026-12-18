import MachineForm from "./MachineForm";

import { Labels } from "@/app/base/components/EditableSection";
import { Entitlement } from "@/app/settings/views/UserManagement/views/Groups/constants";
import { machineActions } from "@/app/store/machine";
import * as factory from "@/testing/factories";
import { architecturesResolvers } from "@/testing/resolvers/architectures";
import { authResolvers } from "@/testing/resolvers/auth";
import {
  userEvent,
  screen,
  setupMockServer,
  waitFor,
  renderWithProviders,
} from "@/testing/utils";

const mockServer = setupMockServer(
  architecturesResolvers.listArchitectures.handler(
    factory.architecturesFactory.build({ items: ["amd64"] })
  ),
  authResolvers.getCurrentUser.handler(),
  authResolvers.getMeEntitlements.handler()
);

describe("MachineForm", () => {
  let state: ReturnType<typeof factory.rootState>;

  beforeEach(() => {
    state = factory.rootState({
      machine: factory.machineState({
        items: [
          factory.machineDetails({
            permissions: ["edit"],
            system_id: "abc123",
          }),
        ],
        statuses: factory.machineStatuses({
          abc123: factory.machineStatus(),
        }),
      }),
    });
  });

  it("is not editable if machine does not have edit permission", () => {
    state.machine.items[0].permissions = [];
    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    expect(
      screen.queryByRole("button", { name: Labels.EditButton })
    ).not.toBeInTheDocument();
  });

  it("is editable if machine has edit permission", () => {
    state.machine.items[0].permissions = ["edit"];
    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    expect(
      screen.getAllByRole("button", { name: Labels.EditButton }).length
    ).not.toBe(0);
  });

  it("renders read-only text fields until edit button is pressed", async () => {
    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    const editButton = screen.getAllByRole("button", {
      name: Labels.EditButton,
    })[0];
    await waitFor(() => {
      expect(editButton).not.toBeAriaDisabled();
    });
    await userEvent.click(editButton);

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("displays 'True' if the machine is a DPU", () => {
    const machine = factory.machineDetails({
      is_dpu: true,
      system_id: "abc123",
    });
    state.machine.items = [machine];

    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    expect(screen.getByText("True")).toBeInTheDocument();
  });

  it("displays 'False' if the machine is not a DPU", () => {
    const machine = factory.machineDetails({
      is_dpu: false,
      system_id: "abc123",
    });
    state.machine.items = [machine];

    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    expect(screen.getByText("False")).toBeInTheDocument();
  });

  it("correctly dispatches an action to update a machine", async () => {
    const machine = factory.machineDetails({
      architecture: "amd64",
      permissions: ["edit"],
      system_id: "abc123",
    });
    state.machine.items = [machine];

    const { store } = renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    const editButton = screen.getAllByRole("button", {
      name: Labels.EditButton,
    })[0];
    await waitFor(() => {
      expect(editButton).not.toBeAriaDisabled();
    });
    await userEvent.click(editButton);
    const noteField = screen.getByRole("textbox", { name: "Note" });
    await userEvent.clear(noteField);
    await userEvent.type(noteField, "New note");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    const expectedAction = machineActions.update({
      architecture: machine.architecture,
      description: "New note",
      extra_macs: machine.extra_macs,
      is_dpu: machine.is_dpu,
      min_hwe_kernel: machine.min_hwe_kernel,
      pool: { name: machine.pool.name },
      pxe_mac: machine.pxe_mac,
      system_id: machine.system_id,
      zone: { name: machine.zone.name },
    });
    const actualActions = store.getActions();
    await waitFor(() => {
      expect(
        actualActions.find((action) => action.type === expectedAction.type)
      ).toStrictEqual(expectedAction);
    });
  });

  it("disables the edit button without an edit entitlement for the machine's pool", async () => {
    state.machine.items[0].pool = factory.modelRef({ id: 5, name: "pool-5" });
    mockServer.use(
      authResolvers.getMeEntitlements.handler([
        factory.entitlement({
          entitlement: Entitlement.CAN_EDIT_MACHINES,
          resource_type: "pool",
          resource_id: 42,
        }),
      ])
    );

    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: Labels.EditButton })[0]
      ).toBeAriaDisabled();
    });
  });

  it("enables the edit button with a pool-scoped edit entitlement", async () => {
    state.machine.items[0].pool = factory.modelRef({ id: 5, name: "pool-5" });
    mockServer.use(
      authResolvers.getMeEntitlements.handler([
        factory.entitlement({
          entitlement: Entitlement.CAN_EDIT_MACHINES,
          resource_type: "pool",
          resource_id: 5,
        }),
      ])
    );

    renderWithProviders(<MachineForm systemId="abc123" />, {
      state,
      initialEntries: ["/machine/abc123"],
    });

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: Labels.EditButton })[0]
      ).not.toBeAriaDisabled();
    });
  });
});
