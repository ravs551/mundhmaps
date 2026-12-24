import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { MapLegend } from "@/components/ui/map";

const items = [
  { id: "a", label: "Harbours", color: "red" },
  { id: "b", label: "Flights", color: "blue", symbol: "line" as const },
];

afterEach(cleanup);

test("switches an entry on and off", () => {
  const onValueChange = vi.fn();
  render(
    <MapLegend items={items} value={["a"]} onValueChange={onValueChange} />,
  );

  fireEvent.click(screen.getByRole("checkbox", { name: "Flights" }));
  expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"]);

  fireEvent.click(screen.getByRole("checkbox", { name: "Harbours" }));
  expect(onValueChange).toHaveBeenLastCalledWith([]);
});

test("is a plain key without a value", () => {
  render(<MapLegend items={items} title="Status" />);
  expect(screen.queryByRole("checkbox")).toBeNull();
  expect(screen.getByRole("group", { name: "Status" })).toBeTruthy();
});
