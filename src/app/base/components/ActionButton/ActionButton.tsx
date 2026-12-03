import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { Icon } from "@canonical/react-components";
import classNames from "classnames";

import Button from "@/app/base/components/Button";
import type { ButtonProps } from "@/app/base/components/Button";

export const LOADER_MIN_DURATION = 400;
export const SUCCESS_DURATION = 2000;

export enum Label {
  WAITING = "Waiting for action to complete",
  SUCCESS = "Action completed",
}

export type ActionButtonProps = Omit<ButtonProps, "ref"> & {
  /** Shows a spinner, and disables the button unless `disabled` is set. */
  loading?: boolean;
  /** Shows a success tick for a short time once loading finishes. */
  success?: boolean;
};

/**
 * A Pragma button that shows submitting states, matching the behaviour of the
 * react-components `ActionButton`.
 */
const ActionButton = ({
  children,
  className,
  disabled,
  loading = false,
  success = false,
  ...buttonProps
}: ActionButtonProps): ReactElement => {
  const [size, setSize] = useState<{ height: number; width: number } | null>(
    null
  );
  const [showLoader, setShowLoader] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const startLoadTime = useRef<number | null>(null);

  useEffect(() => {
    if (!loading) {
      return;
    }
    if (startLoadTime.current === null) {
      startLoadTime.current = Date.now();
    }
    // Keep the button's size while its label is swapped for an icon.
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      setSize({ height: rect.height, width: rect.width });
    }
    setShowSuccess(false);
    setShowLoader(true);
  }, [loading]);

  useEffect(() => {
    if (loading || !showLoader) {
      return;
    }
    const finishLoading = () => {
      startLoadTime.current = null;
      setShowLoader(false);
      if (success) {
        setShowSuccess(true);
      } else {
        setSize(null);
      }
    };
    const elapsed = Date.now() - (startLoadTime.current ?? Date.now());
    const remaining = Math.max(LOADER_MIN_DURATION - elapsed, 0);
    if (remaining === 0) {
      finishLoading();
      return;
    }
    const loaderTimeout = window.setTimeout(finishLoading, remaining);
    return () => {
      window.clearTimeout(loaderTimeout);
    };
  }, [loading, showLoader, success]);

  useEffect(() => {
    if (!showSuccess) {
      return;
    }
    const successTimeout = window.setTimeout(() => {
      setShowSuccess(false);
      setSize(null);
    }, SUCCESS_DURATION);
    return () => {
      window.clearTimeout(successTimeout);
    };
  }, [showSuccess]);

  const isProcessing = showLoader || showSuccess;
  const lightIcon =
    buttonProps.appearance === "positive" ||
    buttonProps.appearance === "negative";

  return (
    <Button
      {...buttonProps}
      className={classNames(className, "p-action-button", {
        "is-processing": isProcessing,
      })}
      disabled={disabled ?? showLoader}
      ref={ref}
      style={
        size
          ? { ...buttonProps.style, height: size.height, width: size.width }
          : buttonProps.style
      }
    >
      {isProcessing ? (
        <Icon
          aria-label={showLoader ? Label.WAITING : Label.SUCCESS}
          className={showLoader ? "u-animation--spin" : undefined}
          light={lightIcon}
          name={showLoader ? "spinner" : "success"}
        />
      ) : (
        children
      )}
    </Button>
  );
};

export default ActionButton;
