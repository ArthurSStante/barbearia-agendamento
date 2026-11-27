import { buildWhatsAppSummary, whatsAppLink, type BookingConfirmation } from "@/lib/booking";
import { formatLongDate, formatPrice } from "@/lib/format";
import { buttonClasses } from "../ui/button";

type Props = {
  booking: BookingConfirmation;
  onRestart: () => void;
};

export default function ConfirmationStep({ booking, onRestart }: Props) {
  const rows = [
    ["Serviço", booking.serviceName],
    ["Barbeiro", booking.barberName],
    ["Data", formatLongDate(booking.date)],
    ["Horário", booking.time],
    ["Valor", formatPrice(booking.price)],
  ];

  return (
    <div className="max-w-lg">
      <div className="rounded-2xl border border-gold/60 bg-ink-card p-5 md:p-6">
        <p className="font-display text-2xl font-bold">
          Tudo certo, <span className="text-gold">{booking.customerName.split(" ")[0]}</span>!
        </p>
        <p className="mt-1 text-sm text-muted">
          Seu horário foi reservado e aguarda a confirmação da barbearia.
        </p>
        <dl className="mt-5 divide-y divide-line text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-semibold first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={whatsAppLink(buildWhatsAppSummary(booking))}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("solid")}
        >
          Enviar resumo pelo WhatsApp
          <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
        </a>
        <button type="button" onClick={onRestart} className={buttonClasses("outline")}>
          Fazer outro agendamento
        </button>
      </div>
    </div>
  );
}
