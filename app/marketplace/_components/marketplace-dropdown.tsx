"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";

import Button from "@/components/ui/Button";

export type MarketplaceDropdownOption = {
  value: string;
  label: string;
};

export default function MarketplaceDropdown({
  label,
  value,
  options,
  onChange,
  name,
  className = "",
}: {
  label: string;
  value: string;
  options: MarketplaceDropdownOption[];
  onChange: (value: string) => void;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [open, setOpen] = useState(false);
  const selectedOption = options[selectedIndex];
  const focusTrigger = useCallback(() => {
    rootRef.current?.querySelector<HTMLButtonElement>('[role="combobox"]')?.focus();
  }, []);
  const focusOption = useCallback((index: number) => {
    rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[index]?.focus();
  }, []);

  useEffect(() => {
    if (open) focusOption(activeIndex);
  }, [activeIndex, focusOption, open]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  const selectOption = (option: MarketplaceDropdownOption) => {
    onChange(option.value);
    setOpen(false);
    focusTrigger();
  };

  const openAt = (index = selectedIndex) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAt();
    }
  };

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % options.length;
    if (event.key === "ArrowUp") nextIndex = (index - 1 + options.length) % options.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = options.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      focusOption(nextIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      focusTrigger();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(options[index]);
    }
  };

  return (
    <div ref={rootRef} className={`marketplace-dropdown ${className}`}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <Button
        type="button"
        variant="ghost"
        role="combobox"
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="marketplace-button marketplace-button--dropdown-trigger marketplace-dropdown-trigger"
        onClick={() => open ? setOpen(false) : openAt()}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="marketplace-dropdown-value">{selectedOption?.label ?? "Select an option"}</span>
        <ChevronDown className={`marketplace-dropdown-chevron ${open ? "marketplace-dropdown-chevron--open" : ""}`} aria-hidden="true" />
      </Button>
      {open ? (
        <div id={id} role="listbox" aria-label={label} className="marketplace-dropdown-list">
          {options.map((option, index) => (
            <Button
              key={option.value}
              type="button"
              variant="ghost"
              role="option"
              aria-selected={option.value === value}
              tabIndex={activeIndex === index ? 0 : -1}
              className="marketplace-button marketplace-button--dropdown-option marketplace-dropdown-option"
              onClick={() => selectOption(option)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
