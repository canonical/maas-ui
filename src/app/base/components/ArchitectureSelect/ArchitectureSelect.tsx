import type { HTMLProps } from "react";

import { Select } from "@canonical/react-components";

import { useArchitectures } from "@/app/api/query/architectures";
import FormikField from "@/app/base/components/FormikField";

type Props = HTMLProps<HTMLSelectElement> & {
  disabled?: boolean;
  label?: string;
  name: string;
};

export enum Labels {
  DefaultLabel = "Architecture",
}

export const ArchitectureSelect = ({
  disabled = false,
  label = Labels.DefaultLabel,
  name,
  ...props
}: Props): React.ReactElement => {
  const { data, isSuccess } = useArchitectures();
  const architectures = data?.items ?? [];

  return (
    <FormikField
      component={Select}
      disabled={!isSuccess || disabled}
      label={label}
      name={name}
      options={[
        {
          label: "Select architecture",
          value: "",
          disabled: true,
        },
        ...architectures.map((architecture) => ({
          key: architecture,
          label: architecture,
          value: architecture,
        })),
      ]}
      {...props}
    />
  );
};

export default ArchitectureSelect;
