import { useEffect, useState } from "react";

import { ContextualMenu } from "@canonical/react-components";
import { Accordion } from "@canonical/react-ds-global";
import { useDispatch, useSelector } from "react-redux";

import MachinesFilterOptions from "./MachinesFilterOptions";

import useAccordionKeyboardNavigation from "@/app/base/hooks/useAccordionKeyboardNavigation";
import useContextualMenuOutsideClick from "@/app/base/hooks/useContextualMenuOutsideClick";
import { machineActions } from "@/app/store/machine";
import machineSelectors from "@/app/store/machine/selectors";
import { FilterGroupKey } from "@/app/store/machine/types";

export enum Label {
  Toggle = "Filters",
  Arch = "Architecture",
  DeploymentTarget = "Deployment Target",
  Fabrics = "Fabric",
  Owner = "Owner",
  Pool = "Resource pool",
  Spaces = "Space",
  Status = "Status",
  Subnets = "Subnet",
  Tags = "Tags",
  Vlans = "VLAN",
  Workloads = "Workload",
  Zone = "Zone",
}

type Props = {
  searchText?: string;
  setSearchText: (searchText: string) => void;
};

const filterOrder = [
  FilterGroupKey.Status,
  FilterGroupKey.DeploymentTarget,
  FilterGroupKey.Owner,
  FilterGroupKey.Pool,
  FilterGroupKey.Arch,
  FilterGroupKey.Tags,
  FilterGroupKey.Workloads,
  FilterGroupKey.Subnets,
  FilterGroupKey.Fabrics,
  FilterGroupKey.Zone,
  FilterGroupKey.Vlans,
  FilterGroupKey.Spaces,
];

const filterNames = new Map<FilterGroupKey, string>([
  [FilterGroupKey.Arch, Label.Arch],
  [FilterGroupKey.DeploymentTarget, Label.DeploymentTarget],
  [FilterGroupKey.Fabrics, Label.Fabrics],
  [FilterGroupKey.Owner, Label.Owner],
  [FilterGroupKey.Pool, Label.Pool],
  [FilterGroupKey.Spaces, Label.Spaces],
  [FilterGroupKey.Status, Label.Status],
  [FilterGroupKey.Subnets, Label.Subnets],
  [FilterGroupKey.Tags, Label.Tags],
  [FilterGroupKey.Vlans, Label.Vlans],
  [FilterGroupKey.Workloads, Label.Workloads],
  [FilterGroupKey.Zone, Label.Zone],
]);

const MachinesFilterAccordion = ({
  searchText,
  setSearchText,
}: Props): React.ReactElement => {
  const dispatch = useDispatch();
  const filtersLoaded = useSelector(machineSelectors.filtersLoaded);
  const [expandedSection, setExpandedSection] = useState<string>();
  const accordionRef = useAccordionKeyboardNavigation();
  const menuProps = useContextualMenuOutsideClick(".filter-accordion");

  const sections = filterOrder.map((groupKey) => {
    return {
      title: filterNames.get(groupKey),
      content:
        expandedSection === groupKey ? (
          <MachinesFilterOptions
            group={groupKey}
            searchText={searchText}
            setSearchText={setSearchText}
          />
        ) : null,
      key: groupKey,
    };
  });

  useEffect(() => {
    if (!filtersLoaded) {
      dispatch(machineActions.filterGroups());
    }
  }, [dispatch, filtersLoaded]);

  return (
    <ContextualMenu
      className="filter-accordion filter-accordion--expanded"
      constrainPanelWidth
      hasToggleIcon
      {...menuProps}
      position="left"
      toggleClassName="filter-accordion__toggle"
      toggleDisabled={!filtersLoaded}
      toggleLabel={Label.Toggle}
    >
      <Accordion className="filter-accordion__dropdown" ref={accordionRef}>
        {sections.map(({ content, key, title }) => (
          <Accordion.Item
            expanded={expandedSection === key}
            heading={title}
            key={key}
            onExpandedChange={(expanded) => {
              setExpandedSection((current) =>
                expanded ? key : current === key ? undefined : current
              );
            }}
          >
            {content}
          </Accordion.Item>
        ))}
      </Accordion>
    </ContextualMenu>
  );
};

export default MachinesFilterAccordion;
