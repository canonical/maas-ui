import { useEffect, useState } from "react";

// `ContextualMenu`'s own outside click handling remembers the first element
// that receives a mousedown as the menu's toggle. In some browsers a listener
// on `document` reports `<html>` as the `currentTarget`, so every later click
// is treated as being inside the toggle and the menu never closes. Controlling
// the menu's visibility here closes it reliably.
const useContextualMenuOutsideClick = (menuSelector: string) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const onMouseDown = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        !event.target.closest(menuSelector)
      ) {
        setVisible(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [visible, menuSelector]);

  return { onToggleMenu: setVisible, visible };
};

export default useContextualMenuOutsideClick;
