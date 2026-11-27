import { redirect } from "next/navigation";

// Por enquanto a página inicial só leva para o agendamento.
export default function Home() {
  redirect("/agendar");
}
