import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { buttonClasses, TALL } from "../scripts/button_classes";
import Icon from "./Icon";

interface DropdownOption<T extends string> {
  value: T;
  label: ReactNode;
  // Sets lang on the option, so screen readers switch voice for its name
  lang?: string;
}

interface Props<T extends string> {
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  // Accessible name of the control, e.g. "Language"
  label: string;
  // What the closed trigger shows; defaults to the selected option's label
  renderValue?: (value: T) => ReactNode;
  className?: string;
}

// Select-only combobox: a button that opens a listbox. Focus stays on the
// button while open and the highlighted option is tracked with
// aria-activedescendant, per the WAI-ARIA select-only combobox pattern
export default function Dropdown<T extends string>({
  options,
  value,
  onChange,
  label,
  renderValue,
  className = "",
}: Props<T>) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const openList = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };

  // Any press outside the control closes it
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(last, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        title={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${buttonClasses("secondary")} ${TALL}`}
      >
        {renderValue ? renderValue(value) : options[selectedIndex]?.label}
        <Icon
          name="chevronDown"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!open}
        className="
          absolute right-0 top-full z-30 mt-2 min-w-full w-max
          flex flex-col p-1
          bg-surface text-text border-2 border-border shadow-hard-sm
          text-left
        "
      >
        {options.map((option, index) => {
          const selected = index === selectedIndex;
          const active = index === activeIndex;
          return (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={selected}
              lang={option.lang}
              onPointerEnter={() => setActiveIndex(index)}
              // Keep focus on the button so its keyboard handling continues
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(index)}
              className={`
                flex items-center gap-2 px-2 py-1.5
                border-2 cursor-pointer text-[14px] font-semibold
                ${
                  selected
                    ? "border-ink bg-brand-yellow text-ink"
                    : active
                      ? "border-border bg-track"
                      : "border-transparent"
                }
              `}
            >
              {option.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
