import { describe, expect, it } from "vitest";
import { resolveAgendaRange } from "./agenda-range";

// Sexta-feira 27/11/2026, 12:00 em São Paulo.
const NOW = new Date("2026-11-27T15:00:00Z");

describe("resolveAgendaRange", () => {
  it("usa hoje e a visão do dia quando a URL não tem parâmetros", () => {
    const r = resolveAgendaRange(undefined, undefined, NOW);
    expect(r.view).toBe("dia");
    expect(r.days).toEqual(["2026-11-27"]);
    // Meia-noite em SP = 03:00 UTC.
    expect(r.from.toISOString()).toBe("2026-11-27T03:00:00.000Z");
    expect(r.to.toISOString()).toBe("2026-11-28T03:00:00.000Z");
    expect(r.prev).toBe("2026-11-26");
    expect(r.next).toBe("2026-11-28");
  });

  it("semana vai de segunda a domingo", () => {
    const r = resolveAgendaRange("semana", "2026-12-03", NOW); // quinta
    expect(r.days[0]).toBe("2026-11-30");
    expect(r.days.at(-1)).toBe("2026-12-06");
    expect(r.next).toBe("2026-12-10");
  });

  it("domingo pertence à semana que começou na segunda anterior", () => {
    expect(resolveAgendaRange("semana", "2026-11-29", NOW).days[0]).toBe("2026-11-23");
  });

  it("ignora data inválida na URL", () => {
    expect(resolveAgendaRange("dia", "2026-02-31", NOW).date).toBe("2026-11-27");
    expect(resolveAgendaRange("qualquer", "abc", NOW).view).toBe("dia");
  });
});
