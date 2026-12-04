import { Icon } from "@canonical/react-components";
import classNames from "classnames";

import Button from "@/app/base/components/Button";
import type { ButtonProps } from "@/app/base/components/Button";

const SelectButton = ({
  children,
  className,
  ...props
}: ButtonProps): React.ReactElement => (
  <Button
    {...props}
    className={classNames("p-button--select", className)}
    hasIcon
    type="button"
  >
    {children} <Icon name="chevron-down" />
  </Button>
);

export default SelectButton;
