"use client";

import { cn } from "@/lib/utils";

interface FilterBarProps {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}

export function FilterBar({
  options,
  selected,
  onSelect,
  className,
}: FilterBarProps) {
  return (
    <div
      className={cn(
        "scrollbar-hidden -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all",
            selected === option
              ? "bg-accent text-accent-foreground shadow-sm"
              : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
