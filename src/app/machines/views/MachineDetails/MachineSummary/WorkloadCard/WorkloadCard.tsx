import { ExternalLink } from "@canonical/maas-react-components";
import { Card } from "@canonical/react-ds-global";
import { useSelector } from "react-redux";
import { Link as RouterLink } from "react-router";

import LabelledList from "@/app/base/components/LabelledList";
import Spinner from "@/app/base/components/Spinner";
import TooltipButton from "@/app/base/components/TooltipButton";
import { useSendAnalytics } from "@/app/base/hooks";
import urls from "@/app/base/urls";
import machineSelectors from "@/app/store/machine/selectors";
import type { Machine } from "@/app/store/machine/types";
import { FilterMachines, isMachineDetails } from "@/app/store/machine/utils";
import type { RootState } from "@/app/store/root/types";

type Props = {
  id: Machine["system_id"];
};

const WorkloadCard = ({ id }: Props): React.ReactElement => {
  const machine = useSelector((state: RootState) =>
    machineSelectors.getById(state, id)
  );
  const sendAnalytics = useSendAnalytics();
  let content: React.ReactElement;

  if (isMachineDetails(machine)) {
    const workloads = Object.entries(machine.workload_annotations || {}).sort(
      (a, b) => a[0].localeCompare(b[0])
    );

    if (workloads.length > 0) {
      content = (
        <LabelledList
          className="u-no-margin--bottom"
          data-testid="workload-annotations"
          items={workloads.map(([key, value]) => {
            const separatedValue = value.split(",");
            return {
              label: <div data-testid="workload-key">{key}</div>,
              value: (
                <div data-testid="workload-value" key={key}>
                  {separatedValue.map((val) => {
                    const filter = FilterMachines.filtersToQueryString({
                      [`workload-${key}`]: [`${val}`],
                    });
                    return (
                      <div key={`${key}-${val}`}>
                        <RouterLink to={`${urls.machines.index}${filter}`}>
                          {val}
                        </RouterLink>
                      </div>
                    );
                  })}
                </div>
              ),
            };
          })}
        />
      );
    } else {
      content = (
        <div data-testid="no-workload-annotations">
          <h4>No workload information</h4>
        </div>
      );
    }
  } else {
    content = <Spinner />;
  }

  return (
    <div className="machine-summary__workload-card grid standalone-card-grid">
      <Card>
        <Card.Header className="u-flex--between">
          <div>
            <strong className="p-muted-heading">Workload annotations</strong>
            <span className="u-nudge-right--small">
              <TooltipButton
                iconName="help"
                message="MAAS removes workload annotations when the machine is released."
                position="top-center"
              />
            </span>
          </div>
          <ExternalLink
            onClick={() => {
              sendAnalytics(
                "Machine summary",
                "Click link to workload annotation docs",
                "Read more"
              );
            }}
            to="https://discourse.maas.io/t/machine-workload-annotations/4237"
          >
            Read more
          </ExternalLink>
        </Card.Header>
        <Card.Content>{content}</Card.Content>
      </Card>
    </div>
  );
};

export default WorkloadCard;
