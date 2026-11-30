import type { ReactElement } from "react";

import { Card } from "@canonical/react-ds-global";

import ControllerStatusCard from "./ControllerStatusCard";
import CpuCard from "./CpuCard";
import DetailsCard from "./DetailsCard";
import MachineStatusCard from "./MachineStatusCard";
import MemoryCard from "./MemoryCard";
import StorageCard from "./StorageCard";

import type { ControllerDetails } from "@/app/store/controller/types";
import type { MachineDetails } from "@/app/store/machine/types";
import { nodeIsMachine } from "@/app/store/utils";

type OverviewCardProps = {
  node: ControllerDetails | MachineDetails;
};

const OverviewCard = ({ node }: OverviewCardProps): ReactElement => {
  const isMachine = nodeIsMachine(node);
  return (
    <div className="grid standalone-card-grid">
      <Card role="group">
        <Card.Content className="u-no-padding">
          <div className="overview-card">
            {isMachine ? (
              <MachineStatusCard machine={node} />
            ) : (
              <ControllerStatusCard controller={node} />
            )}
            <CpuCard node={node} />
            <MemoryCard node={node} />
            <StorageCard node={node} />
            <DetailsCard node={node} />
          </div>
        </Card.Content>
      </Card>
    </div>
  );
};

export default OverviewCard;
