"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/login/actions";
import { buttonClasses } from "../ui/button";
import { inputClasses } from "../ui/input";

export default function LoginForm() {
  // useActionState: chama a Server Action e guarda o que ela devolveu
  // (a mensagem de erro). "pending" fica true enquanto espera o servidor.
  const [state, formAction, pending] = useActionState<LoginState, FormData>(signIn, { error: null, email: "" });

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-semibold">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className={`mt-2 ${inputClasses}`}
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={`mt-2 ${inputClasses}`}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={`${buttonClasses("solid")} w-full`}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
