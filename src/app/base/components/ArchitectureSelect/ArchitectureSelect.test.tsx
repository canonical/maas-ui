import { Formik } from "formik";

import ArchitectureSelect, { Labels } from "./ArchitectureSelect";

import {
  architecturesResolvers,
  mockArchitectures,
} from "@/testing/resolvers/architectures";
import { screen, renderWithProviders, setupMockServer } from "@/testing/utils";

setupMockServer(architecturesResolvers.listArchitectures.handler());

describe("ArchitectureSelect", () => {
  it("displays the architectures as options", async () => {
    renderWithProviders(
      <Formik initialValues={{ architecture: "" }} onSubmit={vi.fn()}>
        <ArchitectureSelect name="architecture" />
      </Formik>
    );

    for (const architecture of mockArchitectures.items) {
      expect(
        await screen.findByRole("option", { name: architecture })
      ).toBeInTheDocument();
    }
    expect(
      screen.getByRole("combobox", { name: Labels.DefaultLabel })
    ).toBeEnabled();
  });

  it("disables select if architectures have not loaded", () => {
    renderWithProviders(
      <Formik initialValues={{ architecture: "" }} onSubmit={vi.fn()}>
        <ArchitectureSelect name="architecture" />
      </Formik>
    );

    expect(
      screen.getByRole("combobox", { name: Labels.DefaultLabel })
    ).toBeDisabled();
  });
});
