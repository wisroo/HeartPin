import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { Icon } from "./ui.jsx";

it("renders decorative icons without adding focus stops or accessible names", () => {
  const { container } = render(<Icon name="map" size={20} />);
  const icon = container.querySelector("svg");
  expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(icon).toHaveAttribute("focusable", "false");
  expect(icon).toHaveAttribute("width", "20");
});
