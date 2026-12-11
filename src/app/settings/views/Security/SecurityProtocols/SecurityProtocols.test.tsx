import SecurityProtocols from "./SecurityProtocols";

import * as factory from "@/testing/factories";
import { authResolvers } from "@/testing/resolvers/auth";
import { configurationsResolvers } from "@/testing/resolvers/configurations";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  screen,
  setupMockServer,
  renderWithProviders,
  mockIsPending,
} from "@/testing/utils";

const mockServer = setupMockServer(
  authResolvers.getCurrentUser.handler(),
  authResolvers.getMeEntitlements.handler(),
  configurationsResolvers.listConfigurations.handler(),
  systemResolvers.getSystemInfo.handler()
);

it("displays loading text if system information has not loaded", () => {
  mockIsPending();
  renderWithProviders(<SecurityProtocols />);

  expect(screen.getByText(/Loading.../)).toBeInTheDocument();
});

it("renders TLS disabled section if no TLS certificate is present", async () => {
  mockServer.use(
    systemResolvers.getSystemInfo.handler(
      factory.systemInfo({ tls_certificate: undefined })
    )
  );
  renderWithProviders(<SecurityProtocols />);

  expect(await screen.findByText(/TLS disabled/)).toBeInTheDocument();
  expect(screen.queryByText(/TLS enabled/)).not.toBeInTheDocument();
});

it("renders TLS enabled section if TLS certificate is present", async () => {
  mockServer.use(
    systemResolvers.getSystemInfo.handler(
      factory.systemInfo({
        tls_certificate: factory.systemTlsCertificate(),
      })
    )
  );
  renderWithProviders(<SecurityProtocols />);

  expect(await screen.findByText(/TLS enabled/)).toBeInTheDocument();
  expect(screen.queryByText(/TLS disabled/)).not.toBeInTheDocument();
});

it("renders an error if system information fails to load", async () => {
  mockServer.use(systemResolvers.getSystemInfo.error());
  renderWithProviders(<SecurityProtocols />);

  expect(
    await screen.findByText("Error while fetching system information")
  ).toBeInTheDocument();
  expect(screen.queryByText(/TLS disabled/)).not.toBeInTheDocument();
});
