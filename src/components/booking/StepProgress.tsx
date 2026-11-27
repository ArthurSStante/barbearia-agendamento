export const STEP_NAMES = ["Serviço", "Barbeiro", "Dia e horário", "Seus dados", "Confirmação"];

/** Barra de progresso dos 5 passos. No celular mostra só "Passo X de 5". */
export default function StepProgress({ current }: { current: number }) {
  return (
    <nav aria-label="Etapas do agendamento" className="mt-8">
      <p className="text-sm text-muted md:sr-only">
        Passo {current} de {STEP_NAMES.length}: <span className="text-cream">{STEP_NAMES[current - 1]}</span>
      </p>
      <ol className="mt-3 grid grid-cols-5 gap-2">
        {STEP_NAMES.map((name, index) => {
          const step = index + 1;
          const done = step < current;
          const active = step === current;
          return (
            <li key={name} aria-current={active ? "step" : undefined}>
              <span className={`block h-1 rounded-full ${done || active ? "bg-gold" : "bg-line"}`} />
              <span
                className={`mt-2 hidden text-xs md:block ${active ? "font-semibold text-cream" : done ? "text-gold" : "text-muted"}`}
              >
                {step}. {name}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
