import type { ReactElement, ReactNode } from "react";
import { useId } from "react";

import { Icon } from "@canonical/react-components";
import type { CardProps } from "@canonical/react-ds-global";
import { Card } from "@canonical/react-ds-global";

type Props = Omit<CardProps, "children" | "className" | "title"> & {
  children: ReactNode;
  complete?: boolean;
  hasErrors?: boolean;
  title: ReactNode;
  titleLink?: ReactNode;
};

const IntroCard = ({
  children,
  complete,
  hasErrors,
  title,
  titleLink,
  ...props
}: Props): ReactElement => {
  const titleId = useId();
  let icon = "success-grey";
  if (hasErrors) {
    icon = "error";
  } else if (complete) {
    icon = "success";
  }
  return (
    <div className="grid standalone-card-grid">
      <Card
        aria-labelledby={titleId}
        className="u-no-border"
        role="group"
        {...props}
      >
        <Card.Header className="u-no-padding--left u-no-padding--right">
          <h1
            className="p-heading--4 u-no-margin--bottom"
            data-testid="section-header-title"
            id={titleId}
          >
            <Icon aria-label={icon} name={icon} role="img" />
            &ensp;{title}
          </h1>
          {titleLink ? (
            <span className="p-text--default u-text--default-size">
              {titleLink}
            </span>
          ) : null}
        </Card.Header>
        <Card.Content className="u-no-padding--left u-no-padding--right">
          {children}
        </Card.Content>
      </Card>
    </div>
  );
};

export default IntroCard;
