/**
 * Stackra file contract:
 * Purpose: Verify POS sale, stocktake, and purchase order state machines via @stackra/state-machine.
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0161, ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { TransitionNotAllowedError } from "@stackra/state-machine";
import { PurchaseOrderState } from "#modules/purchasing/enums/purchase-order-state.enum";
import { PurchaseOrder } from "#modules/purchasing/models/purchase-order.model";
import { PurchaseOrderStateMachine } from "#modules/purchasing/state-machines/purchase-order.state-machine";
import { SaleState } from "#modules/sales/enums/sale-state.enum";
import { Sale } from "#modules/sales/models/sale.model";
import { SaleStateMachine } from "#modules/sales/state-machines/sale.state-machine";
import { StocktakeState } from "#modules/stocktakes/enums/stocktake-state.enum";
import { Stocktake } from "#modules/stocktakes/models/stocktake.model";
import { StocktakeStateMachine } from "#modules/stocktakes/state-machines/stocktake.state-machine";

describe("POS lifecycles via @stackra/state-machine", () => {
  it("enforces SaleStateMachine transitions (pending -> finalized -> refunded)", () => {
    const machine = new SaleStateMachine();
    const sale = new Sale();
    sale.state = SaleState.Pending;

    expect(machine.available(sale)).toEqual(["finalize", "void"]);
    expect(machine.can(sale, "refund")).toBe(false);

    machine.finalize(sale);
    expect(sale.state).toBe(SaleState.Finalized);
    expect(machine.available(sale)).toEqual(["refund"]);

    machine.refund(sale);
    expect(sale.state).toBe(SaleState.Refunded);
    expect(() => machine.refund(sale)).toThrow(TransitionNotAllowedError);
  });

  it("enforces StocktakeStateMachine and PurchaseOrderStateMachine transitions", () => {
    const stMachine = new StocktakeStateMachine();
    const st = new Stocktake();
    expect(stMachine.can(st, "post")).toBe(true);
    stMachine.post(st);
    expect(st.state).toBe(StocktakeState.Posted);
    expect(() => stMachine.post(st)).toThrow(TransitionNotAllowedError);

    const poMachine = new PurchaseOrderStateMachine();
    const po = new PurchaseOrder();
    expect(poMachine.can(po, "close")).toBe(true);
    poMachine.close(po);
    expect(po.state).toBe(PurchaseOrderState.Closed);
    expect(() => poMachine.close(po)).toThrow(TransitionNotAllowedError);
  });
});
