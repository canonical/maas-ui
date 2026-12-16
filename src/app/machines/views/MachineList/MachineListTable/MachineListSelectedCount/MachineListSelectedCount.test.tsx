import MachineListSelectedCount from "./MachineListSelectedCount";

import { machineActions } from "@/app/store/machine";
import { screen, renderWithProviders, userEvent } from "@/testing/utils";

describe("MachineListSelectedCount", () => {
  it("displays the number of selected machines", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={20}
        selectedCount={10}
      />
    );

    expect(screen.getByText(/10 machines selected/i)).toBeInTheDocument();
  });

  it("displays a button to select all machines", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={20}
        selectedCount={10}
      />
    );

    expect(screen.getByRole("button")).toHaveTextContent(
      "Select all 20 machines"
    );
  });

  it("displays a button to select all filtered machines", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={"filter"}
        machineCount={20}
        selectedCount={10}
      />
    );

    expect(screen.getByRole("button")).toHaveTextContent(
      "Select all 20 filtered machines"
    );
  });

  it("displays a button to clear selection if all machines are selected", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={20}
        selectedCount={20}
      />
    );

    expect(screen.getByText(/Selected all 20 machines/i)).toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveTextContent("Clear selection");
  });

  it("uses the singular when the only machine is selected", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={1}
        selectedCount={1}
      />
    );

    expect(screen.getByText(/Selected 1 machine\./i)).toBeInTheDocument();
    expect(screen.queryByText(/machines/i)).not.toBeInTheDocument();
  });

  it("uses the singular when the only filtered machine is selected", () => {
    renderWithProviders(
      <MachineListSelectedCount
        filter={"filter"}
        machineCount={1}
        selectedCount={1}
      />
    );

    expect(
      screen.getByText(/Selected 1 filtered machine\./i)
    ).toBeInTheDocument();
  });

  it("dispatches an action to select all machines", async () => {
    const { store } = renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={20}
        selectedCount={10}
      />
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Select all 20 machines" })
    );

    const expectedAction = machineActions.setSelected({ filter: {} });

    expect(
      store.getActions().find((action) => action.type === expectedAction.type)
    ).toStrictEqual(expectedAction);
  });

  it("dispatches an action to select all filtered machines", async () => {
    const { store } = renderWithProviders(
      <MachineListSelectedCount
        filter={"this-is-a-filter"}
        machineCount={20}
        selectedCount={10}
      />
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Select all 20 filtered machines" })
    );

    const expectedAction = machineActions.setSelected({
      filter: { free_text: ["this-is-a-filter"] },
    });

    expect(
      store.getActions().find((action) => action.type === expectedAction.type)
    ).toStrictEqual(expectedAction);
  });

  it("dispatches an action to clear the selection", async () => {
    const { store } = renderWithProviders(
      <MachineListSelectedCount
        filter={""}
        machineCount={20}
        selectedCount={20}
      />
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Clear selection" })
    );

    const expectedAction = machineActions.setSelected(null);

    expect(
      store.getActions().find((action) => action.type === expectedAction.type)
    ).toStrictEqual(expectedAction);
  });
});
