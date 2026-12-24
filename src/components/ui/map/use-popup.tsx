import type { Popup, PopupOptions } from "maplibre-gl";
import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import { useMapView } from "./map-view";

/** A MapLibre popup whose content React renders. We draw the frame. */
export function usePopup(options: PopupOptions = {}) {
  const { engine } = useMapView();
  const [{ popup, body }] = useState(() => {
    const body = document.createElement("div");
    const popup = new engine.Popup({
      ...options,
      closeButton: false,
      maxWidth: "none",
    });
    return { popup: popup.setDOMContent(body), body };
  });
  const { offset = 16 } = options;
  useEffect(() => void popup.setOffset(offset), [popup, offset]);
  return { popup, show: (content: ReactNode) => createPortal(content, body) };
}

export interface CardFrameProps {
  children: ReactNode;
  className?: string;
  /** Adds a close button. */
  closable?: boolean;
}

export function CardFrame({
  popup,
  children,
  className,
  closable,
}: CardFrameProps & { popup: Popup }) {
  return (
    <div
      className={cn(
        "bg-popover text-popover-foreground animate-in fade-in-0 relative max-w-64 rounded-lg border p-3.5 text-sm shadow-lg",
        className,
      )}
    >
      {children}
      {closable && (
        <button
          type="button"
          aria-label="Close"
          onClick={() => popup.remove()}
          className="hover:bg-accent focus-visible:ring-ring absolute top-1.5 right-1.5 grid size-6 cursor-pointer place-items-center rounded-sm outline-none focus-visible:ring-2"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
