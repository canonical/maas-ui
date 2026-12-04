import { Accordion } from "@canonical/react-ds-global";

import useAccordionKeyboardNavigation from "./useAccordionKeyboardNavigation";

import { renderWithProviders } from "@/testing/utils";

const TestAccordion = ({ items }: { items: string[] }) => {
  const ref = useAccordionKeyboardNavigation();
  return (
    <Accordion ref={ref}>
      {items.map((item) => (
        <Accordion.Item heading={item} key={item}>
          <button>{`${item} content`}</button>
        </Accordion.Item>
      ))}
    </Accordion>
  );
};

const getSummaries = () => Array.from(document.querySelectorAll("summary"));

describe("useAccordionKeyboardNavigation", () => {
  it("gives every accordion summary an explicit tabindex", () => {
    renderWithProviders(<TestAccordion items={["Item 1", "Item 2"]} />);

    getSummaries().forEach((summary) => {
      expect(summary).toHaveAttribute("tabindex", "0");
    });
  });

  it("applies the tabindex to items added later", async () => {
    const { rerender } = renderWithProviders(
      <TestAccordion items={["Item 1"]} />
    );
    rerender(<TestAccordion items={["Item 1", "Item 2"]} />);

    await vi.waitFor(() => {
      expect(getSummaries()).toHaveLength(2);
      getSummaries().forEach((summary) => {
        expect(summary).toHaveAttribute("tabindex", "0");
      });
    });
  });
});
