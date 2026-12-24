"use client";

import type { PopupOptions } from "maplibre-gl";
import { useEffect } from "react";

import type { LngLat } from "./engine";
import { useMapView } from "./map-view";
import { useLatest } from "./use-latest";
import { CardFrame, usePopup, type CardFrameProps } from "./use-popup";

export interface MapCardProps extends CardFrameProps {
  at: LngLat;
  onClose?: () => void;
  /** MapLibre popup options, such as `anchor` or `closeOnClick`. */
  options?: PopupOptions;
}

/** A card pinned to a place. Render it to open it. */
export function MapCard({ at, onClose, options, ...frame }: MapCardProps) {
  const { map } = useMapView();
  const { popup, show } = usePopup({
    // It may open by itself, and shouldn't pull the keyboard along.
    focusAfterOpen: false,
    ...options,
  });
  const [lng, lat] = at;
  const latest = useLatest(onClose);

  useEffect(() => void popup.setLngLat([lng, lat]), [popup, lng, lat]);
  useEffect(() => {
    const close = () => latest.current?.();
    popup.addTo(map).on("close", close);
    return () => {
      popup.off("close", close);
      popup.remove();
    };
  }, [map, popup, latest]);

  return show(<CardFrame popup={popup} {...frame} />);
}
