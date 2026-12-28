import {
  Col,
  Notification as NotificationBanner,
  Row,
} from "@canonical/react-components";
import { useFormikContext } from "formik";
import pluralize from "pluralize";
import { useSelector } from "react-redux";

import type { PowerFormValues } from "../PowerForm";

import PowerTypeFields from "@/app/base/components/PowerTypeFields";
import { PowerTypeNames } from "@/app/store/general/constants";
import { powerTypes as powerTypesSelectors } from "@/app/store/general/selectors";
import { PowerFieldScope } from "@/app/store/general/types";
import { getPowerTypeFromName } from "@/app/store/general/utils";
import type { MachineDetails } from "@/app/store/machine/types";
import { getMachineFieldScopes } from "@/app/store/machine/utils";

type Props = {
  machine: MachineDetails;
};

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

const PowerFormFields = ({ machine }: Props): React.ReactElement => {
  const fieldScopes = getMachineFieldScopes();
  const { values } = useFormikContext<PowerFormValues>();
  const powerTypes = useSelector(powerTypesSelectors.get);
  const otherMachinesCount = Math.max(machine.power_bmc_node_count - 1, 0);
  // While the power type stays the same, MAAS saves the BMC-scoped fields on
  // the BMC that all these machines share. Choosing another power type gives
  // this machine a BMC of its own instead.
  const sharedFieldLabels =
    otherMachinesCount > 0 && values.powerType === machine.power_type
      ? (getPowerTypeFromName(powerTypes, values.powerType)?.fields ?? [])
          .filter((field) => field.scope === PowerFieldScope.BMC)
          .map((field) => field.label)
      : [];

  return (
    <Row>
      <Col size={6}>
        {sharedFieldLabels.length > 0 ? (
          <NotificationBanner
            severity="caution"
            title="Shared power configuration"
          >
            This machine shares its power controller with {otherMachinesCount}{" "}
            other {pluralize("machine", otherMachinesCount)}. Changes to{" "}
            {listFormat.format(sharedFieldLabels)} will apply to{" "}
            {otherMachinesCount > 1
              ? `all ${otherMachinesCount + 1} machines`
              : "both machines"}
            .
          </NotificationBanner>
        ) : null}
        <PowerTypeFields<PowerFormValues>
          customFieldProps={{
            [PowerTypeNames.LXD]: {
              initialShouldGenerateCert: !machine.certificate,
            },
          }}
          fieldScopes={fieldScopes}
          powerParametersValueName="powerParameters"
          powerTypeValueName="powerType"
        />
      </Col>
    </Row>
  );
};

export default PowerFormFields;
