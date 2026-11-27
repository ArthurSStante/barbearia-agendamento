"use client";

import { useTransition } from "react";
import { deleteBlock } from "@/app/admin/actions";

export default function DeleteBlockButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm("Remover este bloqueio? O horário volta a aparecer para os clientes.")) return;
    startTransition(async () => {
      const result = await deleteBlock(id);
      if (!result.ok) window.alert(result.message);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="min-h-9 shrink-0 rounded-full border border-line px-3 text-xs font-semibold text-muted hover:border-danger hover:text-danger disabled:opacity-50"
    >
      {pending ? "Removendo…" : "Remover"}
    </button>
  );
}
