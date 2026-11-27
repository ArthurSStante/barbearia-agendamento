"use client";
/*
 * Envia um formulário do painel para uma Server Action SEM apagar o que foi
 * digitado quando dá erro. (Usando <form action={...}> o React 19 limpa os
 * campos sempre, até no erro, e a pessoa teria que digitar tudo de novo.)
 */
import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/actions";

type Action = (prev: ActionResult | null, form: FormData) => Promise<ActionResult>;

export function useAdminForm(action: Action, { resetOnSuccess = false } = {}) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o envio "normal" (que recarregaria a página)
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const response = await action(null, data);
      setResult(response);
      // Limpa só quando deu certo (ex.: depois de criar um bloqueio novo).
      if (response.ok && resetOnSuccess) form.reset();
    });
  }

  return { result, pending, onSubmit };
}
