"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface LegendItem {
  id: string;
  label: string;
  /** Any CSS color. Match the paint color of the layer. */
  color: string;
  /** Shape of the key (default: "point"). */
  symbol?: "point" | "line" | "dashed" | "area" | "cluster";
}

export interface MapLegendProps {
  items: LegendItem[];
  /** Ids of the items that are on. Leave out for a legend without checkboxes. */
  value?: string[];
  /** Called with the new ids when an item is switched on or off. */
  onValueChange?: (value: string[]) => void;
  title?: string;
  className?: string;
  children?: ReactNode;
}

/** A map legend whose entries can switch layers on and off. */
export function MapLegend({
  items,
  value,
  onValueChange,
  title = "Legend",
  className,
  children,
}: MapLegendProps) {
  const toggle = (id: string) =>
    onValueChange?.(
      value?.includes(id)
        ? value.filter((other) => other !== id)
        : [...(value ?? []), id],
    );

  return (
    <fieldset
      className={cn(
        "bg-background text-foreground min-w-0 rounded-md border p-3 text-sm shadow-sm",
        className,
      )}
    >
      <legend className="sr-only">{title}</legend>
      <p aria-hidden className="mb-1.5 font-semibold">
        {title}
      </p>
      {items.map((item) => {
        const row = (
          <>
            <LegendSymbol {...item} />
            <span className="flex-1">{item.label}</span>
          </>
        );
        return value ? (
          <label
            key={item.id}
            className="hover:bg-accent has-focus-visible:ring-ring -mx-1.5 flex min-h-8 cursor-pointer items-center gap-2.5 rounded-sm px-1.5 has-focus-visible:ring-2"
          >
            {row}
            <input
              type="checkbox"
              checked={value.includes(item.id)}
              onChange={() => toggle(item.id)}
              className="accent-primary size-4 cursor-pointer outline-none"
            />
          </label>
        ) : (
          <div key={item.id} className="flex min-h-7 items-center gap-2.5">
            {row}
          </div>
        );
      })}
      {children}
    </fieldset>
  );
}

function LegendSymbol({ color, symbol = "point" }: LegendItem) {
  return (
    <svg viewBox="0 0 28 16" aria-hidden className="h-4 w-7 shrink-0">
      {symbol === "point" && (
        <circle
          cx="14"
          cy="8"
          r="4.5"
          fill={color}
          stroke="#fff"
          strokeWidth="1.5"
        />
      )}
      {symbol === "line" && (
        <path
          d="M2 12 10 5l8 5 8-6"
          fill="none"
          stroke={color}
          strokeWidth="3"
        />
      )}
      {symbol === "dashed" && (
        <path
          d="M2 13Q14-3 26 13"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
      )}
      {symbol === "area" && (
        <rect
          x="4"
          y="2"
          width="20"
          height="12"
          fill={color}
          fillOpacity=".25"
          stroke={color}
          strokeWidth="1.5"
        />
      )}
      {symbol === "cluster" && (
        <g fill={color}>
          <circle cx="10" cy="8" r="6.5" />
          <circle cx="21" cy="5" r="2.5" />
          <circle cx="23" cy="12" r="2" />
        </g>
      )}
    </svg>
  );
}
