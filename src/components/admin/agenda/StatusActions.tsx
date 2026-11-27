"use client";

import { useState, useTransition } from "react";
import { updateAppointmentStatus } from "@/app/admin/actions";
import { ACTION_LABEL, nextStatuses, type AppointmentStatus } from "@/lib/appointment-status";

/** Botões Confirmar / Concluir / Cancelar, conforme o status atual. */
export default function StatusActions({ id, status }: { id: string; status: AppointmentStatus }) {
  // useTransition: deixa a tela responder enquanto o servidor salva.
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const options = nextStatuses(status);
  if (options.length === 0) return null;

  function change(to: AppointmentStatus) {
    if (to === "canceled" && !window.confirm("Cancelar este agendamento? O horário volta a ficar livre.")) return;
    setError(null);
    startTransition(async () => {
      const result = await updateAppointmentStatus(id, to);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {options.map((to) => (
          <button
            key={to}
            type="button"
            disabled={pending}
            onClick={() => change(to)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
              to === "canceled"
                ? "border border-line text-muted hover:border-danger hover:text-danger"
                : "bg-gold text-ink hover:bg-gold-light"
            }`}
          >
            {ACTION_LABEL[to]}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
