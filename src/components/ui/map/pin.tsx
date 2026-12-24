"use client";

import type { Marker, MarkerOptions } from "maplibre-gl";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import type { LngLat } from "./engine";
import { useMapView } from "./map-view";
import { useLatest } from "./use-latest";
import { CardFrame, usePopup, type CardFrameProps } from "./use-popup";

export interface PinProps {
  at: LngLat;
  /** What the pin looks like. A dot if you leave it out. */
  children?: ReactNode;
  className?: string;
  /** Read out by screen readers. Needed when the pin shows no text. */
  label?: string;
  /** Small text next to the pin, always visible. */
  caption?: ReactNode;
  captionSide?: "above" | "below";
  /** Shows on hover and keyboard focus. */
  hint?: ReactNode;
  /** Opens when the pin is pressed. Pass props to style the card. */
  card?: ReactNode | CardFrameProps;
  onSelect?: () => void;
  onHover?: (hovering: boolean) => void;
  /** Makes the pin draggable. Called where it was dropped. */
  onMove?: (at: LngLat) => void;
  /** Called while it is dragged. */
  onDrag?: (at: LngLat) => void;
  /** MapLibre marker options that don't change, such as `anchor`. */
  options?: Omit<MarkerOptions, "element" | "draggable">;
}

/** A place on the map. */
export function Pin({
  at: [lng, lat],
  children,
  className,
  label,
  caption,
  captionSide = "above",
  hint,
  card,
  onSelect,
  onHover,
  onMove,
  onDrag,
  options,
}: PinProps) {
  const { map, engine } = useMapView();
  const latest = useLatest({ onSelect, onHover, onMove, onDrag });
  const [marker] = useState(() =>
    new engine.Marker({
      ...options,
      element: document.createElement("div"),
    }).setLngLat([lng, lat]),
  );
  const element = marker.getElement();

  useEffect(() => void marker.setLngLat([lng, lat]), [marker, lng, lat]);
  useEffect(() => {
    marker.addTo(map);
    return () => void marker.remove();
  }, [map, marker]);

  useEffect(() => {
    const listening = new AbortController();
    const listen = (type: string, run: () => void) =>
      element.addEventListener(type, run, { signal: listening.signal });
    listen("click", () => latest.current.onSelect?.());
    listen("mouseenter", () => latest.current.onHover?.(true));
    listen("mouseleave", () => latest.current.onHover?.(false));

    const place = (): LngLat => {
      const { lng, lat } = marker.getLngLat();
      return [lng, lat];
    };
    const drag = () => latest.current.onDrag?.(place());
    const drop = () => latest.current.onMove?.(place());
    marker.on("drag", drag);
    marker.on("dragend", drop);
    return () => {
      listening.abort();
      marker.off("drag", drag);
      marker.off("dragend", drop);
    };
  }, [marker, element, latest]);

  const movable = Boolean(onMove || onDrag);
  useEffect(() => void marker.setDraggable(movable), [marker, movable]);

  // MapLibre's element says nothing about itself to keyboards and readers.
  const pressable = Boolean(onSelect || card);
  const role = pressable ? "button" : label ? "img" : undefined;
  const tabindex = pressable || hint ? "0" : undefined;
  useEffect(() => {
    const attributes = { role, tabindex, "aria-label": label };
    for (const [name, value] of Object.entries(attributes)) {
      if (value) element.setAttribute(name, value);
      else element.removeAttribute(name);
    }
  }, [element, role, tabindex, label]);

  usePressKeys(element, onSelect !== undefined);

  return (
    <>
      {createPortal(
        <div className={cn("relative cursor-pointer", className)}>
          {children ?? (
            <div className="size-4 rounded-full border-2 border-white bg-[#c2187f] shadow-md" />
          )}
          {caption && (
            <div
              className={cn(
                "absolute left-1/2 -translate-x-1/2 text-[0.6875rem] font-bold whitespace-nowrap [text-shadow:0_0_3px_var(--background),0_0_3px_var(--background),0_0_3px_var(--background)]",
                captionSide === "above" ? "bottom-full mb-1" : "top-full mt-1",
              )}
            >
              {caption}
            </div>
          )}
        </div>,
        element,
      )}
      {hint && <PinHint marker={marker}>{hint}</PinHint>}
      {card && (
        <PinCard
          marker={marker}
          {...(isCardProps(card) ? card : { children: card })}
        />
      )}
    </>
  );
}

function PinCard({ marker, ...frame }: CardFrameProps & { marker: Marker }) {
  const { popup, show } = usePopup();
  useEffect(() => {
    marker.setPopup(popup);
    return () => void marker.setPopup(null);
  }, [marker, popup]);
  return show(<CardFrame popup={popup} {...frame} />);
}

function PinHint({
  marker,
  children,
}: {
  marker: Marker;
  children: ReactNode;
}) {
  const { map } = useMapView();
  const { popup, show } = usePopup();

  useEffect(() => {
    const element = marker.getElement();
    const listening = new AbortController();
    const on = (types: string[], run: () => void) => {
      for (const type of types) {
        element.addEventListener(type, run, { signal: listening.signal });
      }
    };
    on(["mouseenter", "focus"], () =>
      popup.setLngLat(marker.getLngLat()).addTo(map),
    );
    on(["mouseleave", "blur", "click"], () => popup.remove());
    return () => {
      listening.abort();
      popup.remove();
    };
  }, [map, marker, popup]);

  return show(
    <div className="bg-foreground text-background pointer-events-none rounded-md px-2.5 py-1 text-xs font-medium shadow-md">
      {children}
    </div>,
  );
}

/** Enter and Space press the pin, as they do a real button. */
function usePressKeys(element: HTMLElement, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    // `keypress`, because MapLibre opens a pin's card on the same event. The
    // click doesn't bubble, or the map would toggle that card a second time.
    const press = (event: KeyboardEvent) => {
      if (event.target !== element || !["Enter", " "].includes(event.key)) {
        return;
      }
      event.preventDefault();
      element.dispatchEvent(new MouseEvent("click"));
    };
    element.addEventListener("keypress", press);
    return () => element.removeEventListener("keypress", press);
  }, [element, enabled]);
}

function isCardProps(
  card: NonNullable<PinProps["card"]>,
): card is CardFrameProps {
  return typeof card === "object" && "children" in card && !("type" in card);
}
