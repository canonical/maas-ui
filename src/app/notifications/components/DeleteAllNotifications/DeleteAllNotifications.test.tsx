import DeleteAllNotifications from "./DeleteAllNotifications";

import { notificationResolvers } from "@/testing/resolvers/notifications";
import {
  mockModal,
  renderWithProviders,
  screen,
  setupMockServer,
  userEvent,
  waitFor,
} from "@/testing/utils";

const mockServer = setupMockServer(
  notificationResolvers.listNotifications.handler(),
  notificationResolvers.bulkDeleteNotifications.handler()
);
const { mockClose } = await mockModal();

describe("DeleteAllNotifications", () => {
  it("displays a confirmation message", () => {
    renderWithProviders(<DeleteAllNotifications />);

    expect(
      screen.getByText(/are you sure you want to delete all notifications/i)
    ).toBeInTheDocument();
  });

  it("calls closeModal on cancel click", async () => {
    renderWithProviders(<DeleteAllNotifications />);

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(mockClose).toHaveBeenCalled();
  });

  it("calls bulk delete notifications on save click", async () => {
    renderWithProviders(<DeleteAllNotifications />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Delete all" })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: "Delete all" }));
    await waitFor(() => {
      expect(
        notificationResolvers.bulkDeleteNotifications.resolved
      ).toBeTruthy();
    });
  });

  it("displays error messages when bulk delete notifications fails", async () => {
    mockServer.use(
      notificationResolvers.bulkDeleteNotifications.error({
        code: 400,
        message: "Uh oh!",
        kind: "Error",
      })
    );
    renderWithProviders(<DeleteAllNotifications />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Delete all" })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole("button", { name: "Delete all" }));
    await waitFor(() => {
      expect(screen.getByText(/Uh oh!/i)).toBeInTheDocument();
    });
  });
});
