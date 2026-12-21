import { useEffect } from "react";
import { DirectoryProvider } from "@/content/directory";
import { Outlet, useLocation } from "react-router";
import { MessageCircle } from "lucide-react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useReveal } from "@/hooks/useReveal";
import { site } from "@/config/site";
import { whatsappLink } from "@/lib/utils";

export function SiteLayout() {
  const { key, hash } = useLocation();
  useReveal();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    // Lazy-loaded pages may not have rendered the target yet; retry briefly.
    let tries = 0;
    let timer: number;
    const attempt = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView();
      else if (tries++ < 40) timer = window.setTimeout(attempt, 50);
    };
    attempt();
    return () => window.clearTimeout(timer);
  }, [key, hash]);

  const wa = whatsappLink(site.contact.whatsapp, "Hello KAFT, I would like to make an inquiry.");

  return (
    <DirectoryProvider>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with KAFT on WhatsApp"
          className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/0.45)] transition-transform hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </a>
      )}
    </DirectoryProvider>
  );
}
