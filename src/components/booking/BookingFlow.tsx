"use client";
/*
 * Controla os 5 passos do agendamento: guarda o que o cliente escolheu e
 * decide qual passo mostrar. Cada passo é um componente pequeno nesta pasta.
 */
import { useEffect, useRef, useState } from "react";
import { createBooking, fetchAvailableSlots, type PublicSlot } from "@/app/agendar/actions";
import type { Barber, BookingConfirmation, Service } from "@/lib/booking";
import type { CustomerErrors } from "@/lib/customer";
import { buttonClasses } from "../ui/button";
import BarberStep from "./BarberStep";
import ConfirmationStep from "./ConfirmationStep";
import CustomerStep from "./CustomerStep";
import DateTimeStep from "./DateTimeStep";
import SelectionSummary from "./SelectionSummary";
import ServiceStep from "./ServiceStep";
import StepProgress from "./StepProgress";

type Props = {
  services: Service[];
  barbers: Barber[];
  /** Dias abertos dos próximos 14 dias, calculados no servidor. */
  dates: string[];
};

const TITLES = [
  "Escolha o serviço",
  "Escolha o barbeiro",
  "Escolha o dia e o horário",
  "Seus dados",
  "Agendamento confirmado",
];

export default function BookingFlow({ services, barbers, dates }: Props) {
  const [step, setStep] = useState(1);
  const [service, setService] = useState<Service | null>(null);
  // undefined = ainda não escolheu; null = "qualquer um".
  const [barber, setBarber] = useState<Barber | null | undefined>(undefined);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<PublicSlot | null>(null);

  const [slots, setSlots] = useState<PublicSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<CustomerErrors>();
  const [booking, setBooking] = useState<BookingConfirmation | null>(null);

  // Número do último pedido de horários. Se a pessoa clicar rápido em vários
  // dias, ignoramos respostas antigas que chegarem atrasadas.
  const lastRequest = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Ao trocar de passo, sobe a tela e move o foco para o título
  // (assim quem usa leitor de tela percebe que o conteúdo mudou).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step]);

  async function loadSlots(newDate: string, serviceId: string, barberId: string | null) {
    const requestId = ++lastRequest.current;
    setDate(newDate);
    setSlot(null);
    setSlots([]);
    setSlotsError(null);
    setSlotsLoading(true);

    const result = await fetchAvailableSlots(serviceId, barberId, newDate);
    if (requestId !== lastRequest.current) return; // resposta velha
    setSlotsLoading(false);
    if ("error" in result) setSlotsError(result.error);
    else setSlots(result.slots);
  }

  function chooseService(chosen: Service) {
    setService(chosen);
    setSlot(null);
    setStep(2);
  }

  function chooseBarber(chosen: Barber | null) {
    setBarber(chosen);
    setNotice(null);
    setStep(3);
    // Já abre no dia escolhido antes (se houver) ou no primeiro dia disponível.
    const initialDate = date ?? dates[0];
    if (service && initialDate) void loadSlots(initialDate, service.id, chosen?.id ?? null);
  }

  function chooseDate(newDate: string) {
    setNotice(null);
    if (service && barber !== undefined) void loadSlots(newDate, service.id, barber?.id ?? null);
  }

  function chooseSlot(chosen: PublicSlot) {
    setSlot(chosen);
    setSubmitError(null);
    setFieldErrors(undefined);
    setStep(4);
  }

  async function submit(customer: { name: string; phone: string }) {
    if (!service || barber === undefined || !slot || !date) return;
    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors(undefined);

    const result = await createBooking({
      serviceId: service.id,
      barberId: barber?.id ?? null,
      start: slot.start,
      ...customer,
    });
    setSubmitting(false);

    if (result.ok) {
      setBooking(result.booking);
      setStep(5);
    } else if (result.slotTaken) {
      // Alguém pegou o horário: volta para o passo 3 com a lista atualizada.
      setStep(3);
      await loadSlots(date, service.id, barber?.id ?? null);
      setNotice(result.error);
    } else {
      setSubmitError(result.error);
      setFieldErrors(result.fieldErrors);
    }
  }

  function restart() {
    setService(null);
    setBarber(undefined);
    setDate(null);
    setSlot(null);
    setSlots([]);
    setBooking(null);
    setNotice(null);
    setStep(1);
  }

  return (
    <div>
      <StepProgress current={step} />

      <section className="mt-8" aria-labelledby="step-title">
        <h2
          id="step-title"
          ref={headingRef}
          tabIndex={-1}
          className="mb-5 font-display text-2xl font-semibold outline-none md:text-3xl"
        >
          {TITLES[step - 1]}
        </h2>

        {step >= 2 && step <= 4 && (
          <SelectionSummary service={service} barber={barber} date={date} time={step === 4 ? slot?.label ?? null : null} />
        )}

        {notice && step === 3 && (
          <p role="alert" className="mb-5 rounded-xl border border-danger/50 bg-danger/10 p-3 text-sm text-danger">
            {notice}
          </p>
        )}

        {step === 1 && <ServiceStep services={services} selectedId={service?.id ?? null} onSelect={chooseService} />}
        {step === 2 && <BarberStep barbers={barbers} selectedId={barber === undefined ? undefined : barber?.id ?? null} onSelect={chooseBarber} />}
        {step === 3 && (
          <DateTimeStep
            dates={dates}
            selectedDate={date}
            onSelectDate={chooseDate}
            slots={slots}
            loading={slotsLoading}
            error={slotsError}
            selectedStart={slot?.start ?? null}
            onSelectSlot={chooseSlot}
          />
        )}
        {step === 4 && (
          <CustomerStep
            submitting={submitting}
            serverErrors={fieldErrors}
            serverMessage={submitError}
            onSubmit={submit}
          />
        )}
        {step === 5 && booking && <ConfirmationStep booking={booking} onRestart={restart} />}

        {step >= 2 && step <= 4 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={submitting}
            className={`${buttonClasses("ghost")} mt-6 -ml-6`}
          >
            ← Voltar
          </button>
        )}
      </section>
    </div>
  );
}
