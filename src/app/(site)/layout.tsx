import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { getSettings } from "@/server/services/settings";

// Preços, horários e textos vêm do banco e mudam pelo admin.
export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  return (
    <>
      <a
        href="#conteudo"
        className="focus:bg-charcoal-800 sr-only focus:not-sr-only focus:absolute focus:z-10 focus:p-3"
      >
        Pular para o conteúdo
      </a>
      <Header name={settings.name} />
      <main id="conteudo">{children}</main>
      <Footer />
    </>
  );
}
