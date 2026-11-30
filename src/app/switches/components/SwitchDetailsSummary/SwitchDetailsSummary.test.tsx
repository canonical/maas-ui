import SwitchDetailsSummary from "./SwitchDetailsSummary";

import { mockSwitches, switchResolvers } from "@/testing/resolvers/switches";
import {
  renderWithProviders,
  screen,
  setupMockServer,
  within,
} from "@/testing/utils";

setupMockServer(switchResolvers.getSwitch.handler());

describe("SwitchDetailsSummary", () => {
  it("displays the fetched image and management MAC in their named groups", async () => {
    renderWithProviders(<SwitchDetailsSummary id={mockSwitches.items[0].id} />);

    expect(
      await within(screen.getByRole("group", { name: "Image" })).findByText(
        "switch-os-1.0"
      )
    ).toBeInTheDocument();
    expect(
      await within(screen.getByRole("group", { name: "Mac Address" })).findByText(
        "02:00:00:00:00:01"
      )
    ).toBeInTheDocument();
  });
});
