import { ContextualMenu } from "@canonical/react-components";

import useContextualMenuOutsideClick from "./useContextualMenuOutsideClick";

import { renderWithProviders, screen, userEvent } from "@/testing/utils";

const TestMenu = () => {
  const menuProps = useContextualMenuOutsideClick(".test-menu");
  return (
    <div>
      <p>Outside</p>
      <ContextualMenu
        className="test-menu"
        closeOnOutsideClick={false}
        toggleLabel="Toggle"
        {...menuProps}
      >
        <button>Option</button>
      </ContextualMenu>
    </div>
  );
};

describe("useContextualMenuOutsideClick", () => {
  it("closes the menu when clicking outside of it", async () => {
    renderWithProviders(<TestMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(screen.getByRole("button", { name: "Option" })).toBeInTheDocument();

    await userEvent.click(screen.getByText("Outside"));
    expect(
      screen.queryByRole("button", { name: "Option" })
    ).not.toBeInTheDocument();
  });

  it("keeps the menu open when clicking inside of it", async () => {
    renderWithProviders(<TestMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }));
    await userEvent.click(screen.getByRole("button", { name: "Option" }));

    expect(screen.getByRole("button", { name: "Option" })).toBeInTheDocument();
  });

  it("closes the menu when clicking the toggle again", async () => {
    renderWithProviders(<TestMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }));
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }));

    expect(
      screen.queryByRole("button", { name: "Option" })
    ).not.toBeInTheDocument();
  });

  it("can be reopened after being closed", async () => {
    renderWithProviders(<TestMenu />);
    const toggle = () => screen.getByRole("button", { name: "Toggle" });
    const option = () => screen.queryByRole("button", { name: "Option" });
    await userEvent.click(toggle());
    expect(option()).toBeInTheDocument();
    await userEvent.click(toggle());
    expect(option()).not.toBeInTheDocument();
    await userEvent.click(toggle());
    expect(option()).toBeInTheDocument();
    await userEvent.click(screen.getByText("Outside"));
    expect(option()).not.toBeInTheDocument();
    await userEvent.click(toggle());
    expect(option()).toBeInTheDocument();
  });
});
