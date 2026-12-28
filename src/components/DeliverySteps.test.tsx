import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { DELIVERY_STEPS } from "../content/work";
import { DeliverySteps } from "./DeliverySteps";

it("mostra a etapa escolhida e marca as anteriores como feitas", async () => {
  render(<DeliverySteps steps={DELIVERY_STEPS} photo={null} />);
  const code = screen.getByRole("button", { name: "Código" });
  await userEvent.click(code);
  expect(code).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Pedido" })).toHaveAttribute("data-state", "done");
  expect(screen.getByRole("button", { name: "Produção" })).toHaveAttribute("data-state", "next");
  expect(screen.getByText("Eu escrevo com teste.").closest(".step-panel")).toHaveAttribute("data-active", "true");
});
