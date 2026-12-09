"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "@iconify/react";

export type AccordionItem = {
  id: string;
  title: string;
  /* Items without a body are not rendered. */
  body: ReactNode | null;
};

type Props = {
  items: AccordionItem[];
  defaultOpen?: string;
};

export default function Accordion({ items, defaultOpen }: Props) {
  const baseId = useId();
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(defaultOpen ? [defaultOpen] : [])
  );

  const toggle = (id: string) => {
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visible = items.filter((item) => item.body);

  if (visible.length === 0) return null;

  return (
    <div className="pdp-accordion">
      {visible.map((item) => {
        const expanded = open.has(item.id);
        const panelId = `${baseId}-${item.id}-panel`;
        const buttonId = `${baseId}-${item.id}-button`;

        return (
          <div key={item.id} className="pdp-accordion-item">
            <h2 className="pdp-accordion-heading">
              <button
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                {item.title}
                <Icon
                  icon="solar:alt-arrow-down-linear"
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </button>
            </h2>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="pdp-accordion-panel"
              hidden={!expanded}
            >
              {item.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}
