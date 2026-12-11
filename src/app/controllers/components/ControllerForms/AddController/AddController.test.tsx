import AddController from "./AddController";

import { ConfigNames } from "@/app/store/config/types";
import type { RootState } from "@/app/store/root/types";
import * as factory from "@/testing/factories";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  mockIsPending,
  mockSidePanel,
  renderWithProviders,
  screen,
  setupMockServer,
  userEvent,
  within,
} from "@/testing/utils";

const mockServer = setupMockServer(
  systemResolvers.getSystemInfo.handler(
    factory.systemInfo({ maas_url: "http://1.2.3.4/MAAS" })
  )
);

const { mockClose } = await mockSidePanel();

describe("AddController", () => {
  let state: RootState;

  beforeEach(() => {
    state = factory.rootState({
      config: factory.configState({
        items: [
          { name: ConfigNames.RPC_SHARED_SECRET, value: "veryverysecret" },
        ],
      }),
      general: factory.generalState({
        version: factory.versionState({ data: "3.2.0" }),
      }),
    });
  });

  it("includes the config in the instructions", async () => {
    renderWithProviders(<AddController />, {
      state,
    });
    const instructions = await screen.findByTestId("register-snippet");
    expect(
      within(instructions).getByText(new RegExp("http://1.2.3.4/MAAS"))
    ).toBeInTheDocument();
    expect(
      within(instructions).getByText(/veryverysecret/)
    ).toBeInTheDocument();
  });

  it("can close the instructions", async () => {
    renderWithProviders(<AddController />, {
      state,
    });
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(mockClose).toHaveBeenCalled();
  });

  it("updates every command when the version variant changes", async () => {
    renderWithProviders(<AddController />, {
      state,
    });
    const register = await screen.findByTestId("register-snippet");
    expect(
      screen.getByText(/sudo snap install maas --channel=3.2/)
    ).toBeInTheDocument();
    expect(register).toHaveTextContent(
      "sudo maas init rack --maas-url http://1.2.3.4/MAAS --secret veryverysecret"
    );

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Version" }),
      "v3.2 Packages"
    );
    expect(
      screen.getByText(new RegExp("sudo apt-add-repository ppa:maas/3.2"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(/sudo apt install maas-rack-controller/)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/sudo snap install maas/)
    ).not.toBeInTheDocument();
    expect(register).toHaveTextContent(
      "sudo maas-rack register --url http://1.2.3.4/MAAS --secret veryverysecret"
    );
  });

  it("displays a spinner while loading system information", () => {
    mockIsPending();
    renderWithProviders(<AddController />, {
      state,
    });

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("displays an error if system information fails to load", async () => {
    mockServer.use(systemResolvers.getSystemInfo.error());
    renderWithProviders(<AddController />, {
      state,
    });

    expect(
      await screen.findByText("Error while fetching system information")
    ).toBeInTheDocument();
    expect(screen.queryByText(/--secret/)).not.toBeInTheDocument();
  });
});
