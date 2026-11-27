/*
 * Tipos usados no fluxo /agendar e a mensagem de resumo do WhatsApp.
 */
import { shop } from "./config";
import { formatLongDate, formatPrice } from "./format";

export type Service = {
  id: string;
  name: string;
  price: number;
  duration_min: number;
};

export type Barber = {
  id: string;
  name: string;
  specialty: string | null;
};

/** O que o servidor devolve quando o agendamento é criado. */
export type BookingConfirmation = {
  serviceName: string;
  price: number;
  barberName: string;
  /** "AAAA-MM-DD" em São Paulo */
  date: string;
  /** "09:15" */
  time: string;
  customerName: string;
};

/** Texto que o cliente envia para a barbearia pelo WhatsApp. */
export function buildWhatsAppSummary(c: BookingConfirmation): string {
  return [
    `Olá! Acabei de agendar pelo site da ${shop.name}:`,
    "",
    `Serviço: ${c.serviceName} (${formatPrice(c.price)})`,
    `Barbeiro: ${c.barberName}`,
    `Data: ${formatLongDate(c.date)}`,
    `Horário: ${c.time}`,
    `Nome: ${c.customerName}`,
  ].join("\n");
}

/** Link do WhatsApp com a mensagem já escrita. encodeURIComponent troca acentos e espaços por códigos de URL. */
export function whatsAppLink(message: string): string {
  return `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`;
}
