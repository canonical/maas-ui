import { useCallback } from "react";

// How long after a key press a loss of focus is still considered to be caused
// by the keyboard interaction.
const KEYBOARD_INTERACTION_MS = 1000;

// Makes an accordion inside a `ContextualMenu` usable with the keyboard.
//
// - `ContextualMenu` only treats elements matching its own selector (links,
//   buttons, inputs, `[tabindex]`...) as focusable, so it ignores the native
//   `<summary>` toggles. That stops it moving focus into the dropdown on Tab or
//   when opening with the keyboard. An explicit tabindex makes the summaries
//   visible to it without adding extra tab stops.
// - Whenever `ContextualMenu` re-renders while open it detaches and re-attaches
//   its portal, which drops focus. If that happens straight after a key press,
//   focus is put back on the element that had it.
const useAccordionKeyboardNavigation = () =>
  useCallback((accordion: HTMLElement | null) => {
    if (!accordion) {
      return;
    }
    let lastKeyDown = 0;
    const updateTabStops = () => {
      accordion
        .querySelectorAll<HTMLElement>(":scope > details > summary")
        .forEach((summary) => {
          summary.tabIndex = 0;
        });
    };
    const onKeyDown = () => {
      lastKeyDown = Date.now();
    };
    const onFocusOut = (event: FocusEvent) => {
      const element = event.target;
      if (
        event.relatedTarget ||
        !(element instanceof HTMLElement) ||
        Date.now() - lastKeyDown > KEYBOARD_INTERACTION_MS
      ) {
        return;
      }
      requestAnimationFrame(() => {
        if (
          element.isConnected &&
          accordion.contains(element) &&
          document.activeElement === document.body
        ) {
          element.focus();
        }
      });
    };
    updateTabStops();
    const observer = new MutationObserver(updateTabStops);
    observer.observe(accordion, { childList: true });
    accordion.addEventListener("keydown", onKeyDown);
    accordion.addEventListener("focusout", onFocusOut);
    return () => {
      observer.disconnect();
      accordion.removeEventListener("keydown", onKeyDown);
      accordion.removeEventListener("focusout", onFocusOut);
    };
  }, []);

export default useAccordionKeyboardNavigation;
