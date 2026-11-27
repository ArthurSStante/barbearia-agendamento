/*
 * Classes dos botões num lugar só (mesmo estilo da landing page).
 * Uso: className={buttonClasses("solid")}
 */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  // Texto preto sobre dourado (contraste alto). Nunca branco sobre dourado.
  solid: "bg-gold text-ink hover:bg-gold-light",
  outline: "border border-gold text-gold hover:bg-gold hover:text-ink",
  ghost: "text-muted hover:text-gold",
};

export function buttonClasses(variant: keyof typeof variants = "solid"): string {
  return `${base} ${variants[variant]}`;
}
