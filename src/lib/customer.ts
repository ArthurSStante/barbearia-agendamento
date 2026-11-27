/*
 * Validação dos dados do cliente (passo 4). É usada no navegador, para mostrar
 * o erro na hora, e de novo no servidor, porque o navegador pode ser burlado.
 */

export type CustomerInput = { name: string; phone: string };

export type CustomerErrors = Partial<Record<keyof CustomerInput, string>>;

/** Deixa só os dígitos e remove o +55 se a pessoa digitou. */
export function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }
  return digits;
}

/**
 * Celular/fixo brasileiro com DDD: 10 dígitos (fixo) ou 11 (celular, começa com 9).
 * DDDs válidos vão de 11 a 99 e não têm zero.
 */
export function isValidBrazilianPhone(digits: string): boolean {
  if (!/^\d{10,11}$/.test(digits)) return false;
  if (!/^[1-9][1-9]/.test(digits)) return false; // DDD
  if (digits.length === 11 && digits[2] !== "9") return false;
  return true;
}

/** Máscara enquanto digita: "11987654321" -> "(11) 98765-4321". */
export function formatPhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  // Passou de 11 dígitos começando com 55? É o código do Brasil (+55): descarta.
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validateCustomer(input: CustomerInput): {
  data?: CustomerInput;
  errors: CustomerErrors;
} {
  const errors: CustomerErrors = {};
  // Junta espaços repetidos: "  João   Silva " -> "João Silva".
  const name = input.name.trim().replace(/\s+/g, " ");
  const phone = normalizePhone(input.phone);

  if (name.length === 0) errors.name = "Informe seu nome.";
  else if (name.length < 2) errors.name = "Nome muito curto.";
  else if (name.length > 80) errors.name = "Use no máximo 80 caracteres.";

  if (phone.length === 0) errors.phone = "Informe seu WhatsApp.";
  else if (!isValidBrazilianPhone(phone)) errors.phone = "Digite o WhatsApp com DDD, ex.: (11) 98765-4321.";

  if (Object.keys(errors).length > 0) return { errors };
  return { data: { name, phone }, errors };
}
