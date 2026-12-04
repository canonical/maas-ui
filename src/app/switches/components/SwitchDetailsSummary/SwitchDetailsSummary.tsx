import { useId } from "react";

import { Card, Cards } from "@canonical/react-ds-global";

import { useGetSwitch } from "@/app/api/query/switches";

type Props = {
  id: number;
};

const SwitchDetailsSummary = ({ id }: Props) => {
  const { data: details } = useGetSwitch({ path: { switch_id: id } });
  const labelId = useId();
  const imageLabelId = `${labelId}-image`;
  const macLabelId = `${labelId}-mac`;

  return (
    <div className="grid responsive">
      <Cards cardSpan={4}>
        <Card aria-labelledby={imageLabelId} role="group">
          <Card.Header>
            <strong className="p-muted-heading" id={imageLabelId}>
              Image
            </strong>
          </Card.Header>
          <Card.Content>
            <h4 className="u-break-word u-no-margin--bottom">
              {details?.target_image}
            </h4>
          </Card.Content>
        </Card>
        <Card aria-labelledby={macLabelId} role="group">
          <Card.Header>
            <strong className="p-muted-heading" id={macLabelId}>
              Mac Address
            </strong>
          </Card.Header>
          <Card.Content>
            <h4 className="u-break-word u-no-margin--bottom">
              {details?.management_mac}
            </h4>
          </Card.Content>
        </Card>
      </Cards>
    </div>
  );
};

export default SwitchDetailsSummary;
