import { describe, expect, it } from "vitest";
import { getAvailableSlots, type BusyInterval } from "./slots";

// Relógio congelado: sexta-feira 27/11/2026, 12:00 em São Paulo (15:00 UTC).
const NOW = new Date("2026-11-27T15:00:00Z");

const TUESDAY = "2026-12-01"; // aberto 09h–20h
const SATURDAY = "2026-11-28"; // aberto 08h–18h
const SUNDAY = "2026-11-29";
const MONDAY = "2026-11-30";

const RAFAEL = "barbeiro-rafael";
const DIEGO = "barbeiro-diego";

/** Atalho: horário de São Paulo (UTC-3) para Date. sp("2026-12-01", "10:00"). */
function sp(date: string, time: string): Date {
  return new Date(`${date}T${time}:00-03:00`);
}

function labels(query: Parameters<typeof getAvailableSlots>[0]): string[] {
  return getAvailableSlots(query).map((s) => s.label);
}

describe("getAvailableSlots", () => {
  it("começa no horário de abertura, em intervalos de 15 min, no fuso de São Paulo", () => {
    const slots = getAvailableSlots({ date: TUESDAY, durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW });
    expect(slots[0]).toMatchObject({ label: "09:00", start: "2026-12-01T12:00:00.000Z", end: "2026-12-01T12:40:00.000Z" });
    expect(slots[1].label).toBe("09:15");
  });

  it("não oferece horário que se sobrepõe a um agendamento já ocupado", () => {
    const busy: BusyInterval[] = [{ barberId: RAFAEL, start: sp(TUESDAY, "10:00"), end: sp(TUESDAY, "10:40") }];
    const result = labels({ date: TUESDAY, durationMin: 40, barberIds: [RAFAEL], busy, now: NOW });

    // 09:30–10:10 bateria no agendamento das 10:00; 09:15–09:55 cabe antes.
    expect(result).toContain("09:15");
    expect(result).not.toContain("09:30");
    expect(result).not.toContain("10:00");
    expect(result).not.toContain("10:30");
    // 10:40 não é múltiplo de 15; o próximo livre é 10:45.
    expect(result).toContain("10:45");
  });

  it("aceita encostar no fim de um agendamento (fim exclusivo)", () => {
    const busy: BusyInterval[] = [{ barberId: RAFAEL, start: sp(TUESDAY, "09:00"), end: sp(TUESDAY, "09:30") }];
    const result = labels({ date: TUESDAY, durationMin: 30, barberIds: [RAFAEL], busy, now: NOW });
    expect(result).not.toContain("09:15");
    expect(result).toContain("09:30");
  });

  it("não oferece serviço que não cabe antes do fechamento", () => {
    // Platinado: 150 min. Terça fecha às 20:00 -> último início 17:30.
    const tuesday = labels({ date: TUESDAY, durationMin: 150, barberIds: [RAFAEL], busy: [], now: NOW });
    expect(tuesday.at(-1)).toBe("17:30");
    expect(tuesday).not.toContain("17:45");

    // Sábado fecha às 18:00; corte de 40 min -> último início 17:15.
    const saturday = labels({ date: SATURDAY, durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW });
    expect(saturday[0]).toBe("08:00");
    expect(saturday.at(-1)).toBe("17:15");
  });

  it("não oferece nada em data no passado", () => {
    expect(labels({ date: "2026-11-24", durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW })).toEqual([]);
  });

  it("no dia de hoje, só oferece horários depois de agora", () => {
    // Hoje é sexta, 12:00 em SP: 12:00 já não vale, 12:15 vale.
    const today = labels({ date: "2026-11-27", durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW });
    expect(today).not.toContain("11:45");
    expect(today).not.toContain("12:00");
    expect(today[0]).toBe("12:15");
  });

  it("não oferece nada em dia fechado (domingo e segunda)", () => {
    expect(labels({ date: SUNDAY, durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW })).toEqual([]);
    expect(labels({ date: MONDAY, durationMin: 40, barberIds: [RAFAEL], busy: [], now: NOW })).toEqual([]);
  });

  it("não oferece horário bloqueado pelo dono", () => {
    // Bloqueio de almoço 12:00–13:00 (vem do banco no mesmo formato dos agendamentos).
    const busy: BusyInterval[] = [{ barberId: RAFAEL, start: sp(TUESDAY, "12:00"), end: sp(TUESDAY, "13:00") }];
    const result = labels({ date: TUESDAY, durationMin: 30, barberIds: [RAFAEL], busy, now: NOW });
    expect(result).toContain("11:30");
    for (const blocked of ["11:45", "12:00", "12:15", "12:30", "12:45"]) {
      expect(result).not.toContain(blocked);
    }
    expect(result).toContain("13:00");
  });

  it("ignora ocupação de outro barbeiro", () => {
    const busy: BusyInterval[] = [{ barberId: DIEGO, start: sp(TUESDAY, "09:00"), end: sp(TUESDAY, "20:00") }];
    expect(labels({ date: TUESDAY, durationMin: 40, barberIds: [RAFAEL], busy, now: NOW })).toContain("09:00");
  });

  it('com "qualquer um", o horário fica livre se pelo menos um barbeiro estiver livre', () => {
    const busy: BusyInterval[] = [{ barberId: RAFAEL, start: sp(TUESDAY, "09:00"), end: sp(TUESDAY, "10:00") }];
    const slots = getAvailableSlots({ date: TUESDAY, durationMin: 40, barberIds: [RAFAEL, DIEGO], busy, now: NOW });
    expect(slots[0]).toMatchObject({ label: "09:00", barberIds: [DIEGO] });

    // Os dois ocupados -> horário some.
    const bothBusy: BusyInterval[] = [...busy, { barberId: DIEGO, start: sp(TUESDAY, "09:00"), end: sp(TUESDAY, "10:00") }];
    const result = labels({ date: TUESDAY, durationMin: 40, barberIds: [RAFAEL, DIEGO], busy: bothBusy, now: NOW });
    expect(result[0]).toBe("10:00");
  });
});
