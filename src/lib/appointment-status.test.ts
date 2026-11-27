import { describe, expect, it } from "vitest";
import { canChangeStatus, nextStatuses } from "./appointment-status";

describe("mudança de status", () => {
  it("aguardando pode ser confirmado ou cancelado", () => {
    expect(nextStatuses("pending")).toEqual(["confirmed", "canceled"]);
  });

  it("confirmado pode ser concluído ou cancelado", () => {
    expect(canChangeStatus("confirmed", "done")).toBe(true);
    expect(canChangeStatus("confirmed", "canceled")).toBe(true);
  });

  it("não pula de aguardando direto para concluído", () => {
    expect(canChangeStatus("pending", "done")).toBe(false);
  });

  it("concluído e cancelado são finais", () => {
    expect(nextStatuses("done")).toEqual([]);
    expect(nextStatuses("canceled")).toEqual([]);
  });
});
