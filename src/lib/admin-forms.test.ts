import { describe, expect, it } from "vitest";
import { parseBarberForm, parseBlockForm, parseServiceForm } from "./admin-forms";

function form(values: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

const NOW = new Date("2026-11-27T15:00:00Z"); // sexta 12:00 em SP

describe("parseServiceForm", () => {
  it("aceita preço com vírgula e lê o checkbox de ativo", () => {
    const r = parseServiceForm(form({ name: " Corte  kids ", price: "45,50", duration_min: "30", active: "on" }));
    expect(r.data).toEqual({ name: "Corte kids", price: 45.5, duration_min: 30, active: true });
  });

  it("checkbox desmarcado = inativo", () => {
    expect(parseServiceForm(form({ name: "Corte", price: "10", duration_min: "30" })).data?.active).toBe(false);
  });

  it("recusa preço negativo e duração quebrada", () => {
    expect(parseServiceForm(form({ name: "Corte", price: "-1", duration_min: "30" })).error).toBeDefined();
    expect(parseServiceForm(form({ name: "Corte", price: "10", duration_min: "12.5" })).error).toBeDefined();
  });
});

describe("parseBarberForm", () => {
  it("especialidade vazia vira null", () => {
    expect(parseBarberForm(form({ name: "Ana", specialty: "  " })).data?.specialty).toBeNull();
  });
});

describe("parseBlockForm", () => {
  const barbers = ["a", "b"];

  it("converte horário de São Paulo para UTC", () => {
    const r = parseBlockForm(form({ barber_id: "a", date: "2026-12-01", start: "12:00", end: "13:00" }), barbers, NOW);
    expect(r.data).toMatchObject({
      barberIds: ["a"],
      starts_at: "2026-12-01T15:00:00.000Z",
      ends_at: "2026-12-01T16:00:00.000Z",
      reason: null,
    });
  });

  it('"todos" bloqueia todos os barbeiros', () => {
    const r = parseBlockForm(form({ barber_id: "todos", date: "2026-12-01", start: "12:00", end: "13:00" }), barbers, NOW);
    expect(r.data?.barberIds).toEqual(["a", "b"]);
  });

  it("recusa fim antes do início, barbeiro desconhecido e bloqueio no passado", () => {
    expect(parseBlockForm(form({ barber_id: "a", date: "2026-12-01", start: "13:00", end: "12:00" }), barbers, NOW).error).toBeDefined();
    expect(parseBlockForm(form({ barber_id: "x", date: "2026-12-01", start: "12:00", end: "13:00" }), barbers, NOW).error).toBeDefined();
    expect(parseBlockForm(form({ barber_id: "a", date: "2026-11-20", start: "12:00", end: "13:00" }), barbers, NOW).error).toBe(
      "Esse horário já passou.",
    );
  });
});
