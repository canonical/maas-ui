import type { MouseEvent, ReactElement } from "react";

import classNames from "classnames";
import { Link } from "react-router";
import type { LinkProps } from "react-router";

import { mapAppearance } from "@/app/base/components/Button";
import type { Appearance } from "@/app/base/components/Button";

export type LinkButtonProps = Omit<LinkProps, "className"> & {
  /** Vanilla appearance, mapped onto Pragma classes as `Button` does. */
  appearance?: Exclude<Appearance, "link">;
  className?: classNames.Argument;
  disabled?: boolean;
  /** Spaces Vanilla `p-icon` children from the label, as `Button` does. */
  hasIcon?: boolean;
};

/**
 * A router link styled as a Pragma button, for navigation that should look
 * like a button. Pragma's `Button` can only render a `<button>`.
 */
const LinkButton = ({
  appearance = "",
  children,
  className,
  disabled,
  hasIcon,
  onClick,
  ...linkProps
}: LinkButtonProps): ReactElement => {
  const { anticipation, importance } = mapAppearance(appearance);

  return (
    <Link
      aria-disabled={disabled || undefined}
      {...linkProps}
      className={classNames("ds button", importance, anticipation, className, {
        "has-icon": hasIcon,
      })}
      onClick={
        disabled
          ? (event: MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
            }
          : onClick
      }
    >
      <span className="label">{children}</span>
    </Link>
  );
};

export default LinkButton;
