import type { HTMLProps } from "react";

import { Select } from "@canonical/react-components";

import { useAllZones } from "@/app/api/query/zones";
import FormikField from "@/app/base/components/FormikField";

type Props = HTMLProps<HTMLSelectElement> & {
  disabled?: boolean;
  label?: string;
  name: string;
  valueKey?: "id" | "name";
};

export enum Label {
  Zone = "Zone",
}

export const ZoneSelect = ({
  disabled = false,
  label = Label.Zone,
  name,
  valueKey,
  ...props
}: Props): React.ReactElement => {
  const zones = useAllZones();

  return (
    <FormikField
      component={Select}
      disabled={zones.isPending || disabled}
      label={label}
      name={name}
      options={[
        { label: "Select zone", value: "", disabled: true },
        ...(zones.data?.items?.map((zone) => ({
          key: `zone-${zone.id}`,
          label: zone.name,
          value: zone[valueKey ?? "id"],
        })) || []),
      ]}
      {...props}
    />
  );
};

export default ZoneSelect;
