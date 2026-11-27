import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { shop } from "@/lib/config";
import "./globals.css";

// next/font baixa as fontes no build e serve do próprio site.
// Inter = textos; Playfair Display (serifada) = títulos, como na landing page.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `Agendamento | ${shop.name}`, template: `%s | ${shop.name}` },
  description: `Agende seu horário na ${shop.name} (projeto fictício de portfólio).`,
  // Projeto fictício: pede aos buscadores para não indexar.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-ink font-sans text-cream">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
