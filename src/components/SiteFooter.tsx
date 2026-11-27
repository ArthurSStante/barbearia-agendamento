import { authorship, shop } from "@/lib/config";

/** Rodapé com o aviso discreto de projeto fictício (regra do CLAUDE.md). */
export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-5xl space-y-1 px-4 py-6 text-xs text-muted md:px-6">
        <p>{shop.address}</p>
        <p>
          <a
            href={authorship.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-gold"
          >
            {authorship.notice}
            <span className="sr-only"> (abre o portfólio em nova aba)</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
