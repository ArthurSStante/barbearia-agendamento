type Props = {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
};

/**
 * Cartão clicável usado nas listas de serviços e barbeiros.
 * aria-pressed avisa ao leitor de tela se ele está selecionado.
 */
export default function OptionCard({ selected, onSelect, children }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full rounded-2xl border p-4 text-left transition-colors md:p-5 ${
        // Hover neutro: borda dourada significa só "selecionado".
        selected ? "border-gold bg-gold/10" : "border-line bg-ink-card hover:border-cream/40"
      }`}
    >
      {children}
    </button>
  );
}
