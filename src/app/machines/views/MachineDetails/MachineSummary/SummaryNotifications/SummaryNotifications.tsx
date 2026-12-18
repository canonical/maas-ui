import { useSelector } from "react-redux";
import { Link } from "react-router";

import { useArchitectures } from "@/app/api/query/architectures";
import { useCanEdit, useIsRackControllerConnected } from "@/app/base/hooks";
import { useGetURLId } from "@/app/base/hooks/urls";
import urls from "@/app/base/urls";
import { useHasInvalidArchitecture } from "@/app/machines/hooks";
import MachineNotifications from "@/app/machines/views/MachineDetails/MachineNotifications";
import machineSelectors from "@/app/store/machine/selectors";
import { MachineMeta } from "@/app/store/machine/types";
import { isMachineDetails } from "@/app/store/machine/utils";
import {
  getHasSyncFailed,
  isDeployedWithHardwareSync,
} from "@/app/store/machine/utils/common";
import type { RootState } from "@/app/store/root/types";
import { PowerState } from "@/app/store/types/enum";
import type { NodeEvent } from "@/app/store/types/node";
import { isId } from "@/app/utils";

const formatEventText = (event: NodeEvent) => {
  if (!event) {
    return "";
  }
  const text = [];
  if (event.type?.description) {
    text.push(event.type.description);
  }
  if (event.description) {
    text.push(event.description);
  }
  return text.join(" - ");
};

const SummaryNotifications = (): React.ReactElement | null => {
  const id = useGetURLId(MachineMeta.PK);
  const machine = useSelector((state: RootState) =>
    machineSelectors.getById(state, id)
  );
  const architectures = useArchitectures();
  const hasUsableArchitectures = (architectures.data?.items.length ?? 0) > 0;
  const canEdit = useCanEdit(machine, true);
  const isRackControllerConnected = useIsRackControllerConnected();
  // Only flag an invalid architecture once the list has loaded successfully,
  // otherwise a failed request would make every architecture look invalid.
  const hasInvalidArchitecture =
    useHasInvalidArchitecture(machine) && architectures.isSuccess;
  const hasSyncFailed =
    isDeployedWithHardwareSync(machine) && getHasSyncFailed(machine);

  // Confirm that the full machine details have been fetched. This also allows
  // TypeScript know we're using the right union type (otherwise it will
  // complain that events don't exist on the base machine type).
  if (!isMachineDetails(machine) || architectures.isPending || !isId(id)) {
    return null;
  }

  return (
    <MachineNotifications
      notifications={[
        {
          active:
            machine.power_state === PowerState.ERROR &&
            machine.events?.length > 0,
          content: (
            <>
              {formatEventText(machine.events[0])}.{" "}
              <Link
                className="p-notification__action"
                to={urls.machines.machine.logs.index({ id: machine.system_id })}
              >
                See logs
              </Link>
            </>
          ),
          severity: "negative",
          title: "Error:",
        },
        {
          active: canEdit && !isRackControllerConnected,
          content:
            "Editing is currently disabled because no rack controller is currently connected to the region.",
          severity: "negative",
          title: "Error:",
        },
        {
          active:
            canEdit &&
            hasInvalidArchitecture &&
            isRackControllerConnected &&
            hasUsableArchitectures,
          content:
            "This machine currently has an invalid architecture. Update the architecture of this machine to make it deployable.",
          severity: "negative",
          title: "Error:",
        },
        {
          active:
            canEdit &&
            hasInvalidArchitecture &&
            isRackControllerConnected &&
            !hasUsableArchitectures,
          content: (
            <>
              No boot images have been imported for a valid architecture to be
              selected. Visit the{" "}
              <Link to={urls.images.index}>images page</Link> to start the
              import process.
            </>
          ),
          severity: "negative",
          title: "Error:",
        },
        {
          active: machine.cpu_count === 0,
          content:
            "Commission this machine to get CPU, Memory and Storage information.",
        },
        {
          active: hasSyncFailed,
          content: (
            <>
              This machine was not synced when it was scheduled. Check the{" "}
              <Link to={urls.machines.machine.logs.index({ id })}>
                machine logs
              </Link>{" "}
              for more information.
            </>
          ),
          severity: "caution",
        },
      ]}
    />
  );
};

export default SummaryNotifications;
