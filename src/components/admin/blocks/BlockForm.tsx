"use client";

import { createBlock } from "@/app/admin/actions";
import type { AdminBarber } from "@/lib/admin-data";
import { buttonClasses } from "../../ui/button";
import { inputClasses } from "../../ui/input";
import FormMessage from "../FormMessage";
import { useAdminForm } from "../useAdminForm";

export default function BlockForm({ barbers, today }: { barbers: AdminBarber[]; today: string }) {
  const { result, pending, onSubmit } = useAdminForm(createBlock, { resetOnSuccess: true });

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4">
      <div>
        <label htmlFor="block-barber" className="block text-sm font-semibold">
          Barbeiro
        </label>
        <select id="block-barber" name="barber_id" required className={`mt-2 ${inputClasses}`} defaultValue="">
          <option value="" disabled>
            Escolha…
          </option>
          <option value="todos">Todos os barbeiros</option>
          {barbers.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="block-date" className="block text-sm font-semibold">
          Dia
        </label>
        <input id="block-date" name="date" type="date" min={today} required className={`mt-2 ${inputClasses}`} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="block-start" className="block text-sm font-semibold">
            Início
          </label>
          {/* step=900: o seletor anda de 15 em 15 minutos (900 segundos). */}
          <input id="block-start" name="start" type="time" step={900} required className={`mt-2 ${inputClasses}`} />
        </div>
        <div>
          <label htmlFor="block-end" className="block text-sm font-semibold">
            Fim
          </label>
          <input id="block-end" name="end" type="time" step={900} required className={`mt-2 ${inputClasses}`} />
        </div>
      </div>
      <div>
        <label htmlFor="block-reason" className="block text-sm font-semibold">
          Motivo <span className="font-normal text-muted">(opcional)</span>
        </label>
        <input id="block-reason" name="reason" type="text" maxLength={120} className={`mt-2 ${inputClasses}`} placeholder="Ex.: almoço" />
      </div>
      <FormMessage result={result} />
      <button type="submit" disabled={pending} className={`${buttonClasses("solid")} w-full`}>
        {pending ? "Salvando…" : "Bloquear horário"}
      </button>
    </form>
  );
}
