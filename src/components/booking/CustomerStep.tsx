"use client";

import { useState } from "react";
import { formatPhone, validateCustomer, type CustomerErrors } from "@/lib/customer";
import { buttonClasses } from "../ui/button";

type Props = {
  submitting: boolean;
  /** Erros que vieram do servidor (ele valida de novo). */
  serverErrors?: CustomerErrors;
  serverMessage: string | null;
  onSubmit: (data: { name: string; phone: string }) => void;
};

export default function CustomerStep({ submitting, serverErrors, serverMessage, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<CustomerErrors>({});

  // Mostra primeiro o erro local; se não houver, o que o servidor devolveu.
  const nameError = errors.name ?? serverErrors?.name;
  const phoneError = errors.phone ?? serverErrors?.phone;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o navegador de recarregar a página
    const result = validateCustomer({ name, phone });
    setErrors(result.errors);
    if (result.data) onSubmit(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-5">
      <div>
        <label htmlFor="customer-name" className="block text-sm font-semibold">
          Nome
        </label>
        <input
          id="customer-name"
          type="text"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "customer-name-error" : undefined}
          className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-ink-card px-4 text-base text-cream placeholder:text-muted/70 focus:border-gold focus:outline-none aria-[invalid=true]:border-danger"
          placeholder="Seu nome"
        />
        {nameError && (
          <p id="customer-name-error" className="mt-1 text-sm text-danger">
            {nameError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="customer-phone" className="block text-sm font-semibold">
          WhatsApp com DDD
        </label>
        <input
          id="customer-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={phone}
          // Aplica a máscara (11) 98765-4321 enquanto a pessoa digita.
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "customer-phone-error" : "customer-phone-hint"}
          className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-ink-card px-4 text-base text-cream placeholder:text-muted/70 focus:border-gold focus:outline-none aria-[invalid=true]:border-danger"
          placeholder="(11) 98765-4321"
        />
        {phoneError ? (
          <p id="customer-phone-error" className="mt-1 text-sm text-danger">
            {phoneError}
          </p>
        ) : (
          <p id="customer-phone-hint" className="mt-1 text-xs text-muted">
            Usado só para a barbearia falar com você sobre o horário.
          </p>
        )}
      </div>

      {serverMessage && (
        <p role="alert" className="text-sm text-danger">
          {serverMessage}
        </p>
      )}

      <button type="submit" disabled={submitting} className={`${buttonClasses("solid")} w-full sm:w-auto`}>
        {submitting ? "Agendando…" : "Confirmar agendamento"}
      </button>
    </form>
  );
}
