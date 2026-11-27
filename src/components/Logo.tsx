import { shop } from "@/lib/config";

/** Nome da barbearia com a última palavra em dourado: "Barbearia" + "Navalha". */
export default function Logo() {
  const cut = shop.name.lastIndexOf(" ");
  return (
    <>
      {shop.name.slice(0, cut + 1)}
      <span className="text-gold">{shop.name.slice(cut + 1)}</span>
    </>
  );
}
