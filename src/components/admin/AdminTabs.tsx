import Link from "next/link";

const TABS = [
  { id: "agenda", label: "Agenda" },
  { id: "bloqueios", label: "Bloqueios" },
  { id: "servicos", label: "Serviços" },
  { id: "barbeiros", label: "Barbeiros" },
] as const;

export type AdminTab = (typeof TABS)[number]["id"];

/** Lê ?tab= da URL; qualquer valor desconhecido abre a agenda. */
export function parseTab(value: unknown): AdminTab {
  return TABS.find((t) => t.id === value)?.id ?? "agenda";
}

export default function AdminTabs({ current }: { current: AdminTab }) {
  return (
    <nav aria-label="Seções do painel" className="-mx-4 mt-6 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
      <ul className="flex gap-1">
        {TABS.map((tab) => {
          const active = tab.id === current;
          return (
            <li key={tab.id}>
              <Link
                href={`/admin?tab=${tab.id}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-4 text-sm font-semibold transition-colors ${
                  active ? "border-gold text-gold" : "border-transparent text-muted hover:text-cream"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
