import Link from "next/link";
import Logo from "./Logo";

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-ink/95">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 md:px-6">
        <Link href="/agendar" className="font-display text-xl font-bold md:text-2xl">
          <Logo />
        </Link>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">Agendamento</span>
      </div>
    </header>
  );
}
