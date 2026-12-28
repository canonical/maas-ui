import { Formik } from "formik";

import PowerFormFields from ".";

import { PowerFieldScope } from "@/app/store/general/types";
import type { RootState } from "@/app/store/root/types";
import * as factory from "@/testing/factories";
import { powerTypesResolvers } from "@/testing/resolvers/powerTypes";
import { systemResolvers } from "@/testing/resolvers/system";
import {
  screen,
  renderWithProviders,
  setupMockServer,
  waitForLoading,
} from "@/testing/utils";

setupMockServer(
  powerTypesResolvers.listPowerTypes.handler(),
  systemResolvers.getSystemInfo.handler()
);

describe("PowerFormFields", () => {
  let state: RootState;

  beforeEach(() => {
    state = factory.rootState({
      general: factory.generalState({
        powerTypes: factory.powerTypesState({
          data: [factory.powerType({ fields: [], name: "manual" })],
          loaded: true,
        }),
      }),
    });
  });

  it("renders all field scopes and an enabled power select", async () => {
    state.general.powerTypes.data = [
      factory.powerType({
        fields: [
          factory.powerField({
            label: "Node field",
            name: "node-field",
            scope: PowerFieldScope.NODE,
          }),
          factory.powerField({
            label: "BMC field",
            name: "bmc-field",
            scope: PowerFieldScope.BMC,
          }),
        ],
        name: "manual",
      }),
    ];
    const machine = factory.machineDetails({
      power_bmc_node_count: 1,
      power_type: "manual",
      system_id: "abc123",
    });

    renderWithProviders(
      <Formik
        initialValues={{
          powerParameters: {},
          powerType: "manual",
        }}
        onSubmit={vi.fn()}
      >
        <PowerFormFields machine={machine} />
      </Formik>,
      { state }
    );

    await waitForLoading();

    expect(
      screen.getByRole("button", { name: /Power type/ })
    ).not.toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("textbox", { name: "Node field" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "BMC field" })
    ).toBeInTheDocument();
  });

  describe("shared power configuration", () => {
    beforeEach(() => {
      state.general.powerTypes.data = [
        factory.powerType({
          fields: [
            factory.powerField({
              label: "VM name",
              name: "power_vm_name",
              scope: PowerFieldScope.NODE,
            }),
            factory.powerField({
              label: "VMware IP",
              name: "power_address",
              scope: PowerFieldScope.BMC,
            }),
            factory.powerField({
              label: "VMware password",
              name: "power_pass",
              scope: PowerFieldScope.BMC,
            }),
          ],
          name: "vmware",
        }),
        factory.powerType({ fields: [], name: "manual" }),
      ];
    });

    const renderFields = (bmcNodeCount: number, powerType = "vmware") =>
      renderWithProviders(
        <Formik
          initialValues={{ powerParameters: {}, powerType }}
          onSubmit={vi.fn()}
        >
          <PowerFormFields
            machine={factory.machineDetails({
              power_bmc_node_count: bmcNodeCount,
              power_type: "vmware",
              system_id: "abc123",
            })}
          />
        </Formik>,
        { state }
      );

    it.each([
      [2, "1 other machine", "both machines"],
      [4, "3 other machines", "all 4 machines"],
    ])(
      "names the shared fields when the BMC has %s machines",
      async (count, others, machines) => {
        renderFields(count);
        await waitForLoading();

        expect(
          screen.getByText(
            `This machine shares its power controller with ${others}. ` +
              `Changes to VMware IP and VMware password will apply to ${machines}.`
          )
        ).toBeInTheDocument();
      }
    );

    it("does not warn when no other machine uses the BMC", async () => {
      renderFields(1);
      await waitForLoading();

      expect(
        screen.queryByText(/shares its power controller/)
      ).not.toBeInTheDocument();
    });

    it("does not warn once another power type is chosen", async () => {
      // A new power type gives this machine its own BMC.
      renderFields(4, "manual");
      await waitForLoading();

      expect(
        screen.queryByText(/shares its power controller/)
      ).not.toBeInTheDocument();
    });
  });
});
