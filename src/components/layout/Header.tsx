import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DivisionIcon } from "@/components/brand/DivisionIcon";
import { ButtonLink } from "@/components/ui/Button";
import { primaryNav } from "@/config/navigation";
import { useDirectory } from "@/content/directory";
import { divisionPath } from "@/content/divisions";
import { cn } from "@/lib/utils";

export function Header() {
  const divisions = useDirectory();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number>(undefined);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const solid = pathname === "/admin" || scrolled || megaOpen || mobileOpen;
  const hoverOpenedAt = useRef(0);
  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    if (!megaOpen) hoverOpenedAt.current = Date.now();
    setMegaOpen(true);
  };
  // A click right after hover-open shouldn't immediately close the menu.
  const toggleMega = () => setMegaOpen((v) => (Date.now() - hoverOpenedAt.current < 500 ? true : !v));
  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  return (
    <>
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        solid
          ? "border-b border-line bg-white/95 shadow-[0_10px_30px_-20px_rgb(7_26_43/0.35)] backdrop-blur-md"
          : "border-b border-white/10 bg-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>
      <div className="container-site flex h-[72px] items-center justify-between gap-6">
        <Link to="/" aria-label="KAFT Limited — Home" className="shrink-0">
          <Logo tone={solid ? "dark" : "light"} />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) =>
              "mega" in item ? (
                <li key={item.to} onMouseEnter={openMega} onMouseLeave={scheduleClose}>
                  <button
                    type="button"
                    aria-expanded={megaOpen}
                    aria-controls="divisions-menu"
                    onClick={toggleMega}
                    className={cn(
                      "flex items-center gap-1 rounded px-3.5 py-2 text-[0.9rem] font-medium transition-colors",
                      solid ? "text-ink hover:text-royal" : "text-white/80 hover:text-white",
                      pathname.startsWith("/divisions") && (solid ? "text-royal" : "text-white"),
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-300", megaOpen && "rotate-180")}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ) : (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "relative rounded px-3.5 py-2 text-[0.9rem] font-medium transition-colors",
                        solid ? "text-ink hover:text-royal" : "text-white/80 hover:text-white",
                        isActive && (solid ? "text-royal" : "text-white"),
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ButtonLink to="/join" variant={solid?"ghost":"outline-light"} className="hidden lg:inline-flex">Join KAFT</ButtonLink>
          <div className="hidden sm:block">
            <ButtonLink to="/partnerships" variant={solid ? "primary" : "gold"}>
              Partner With Us
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </ButtonLink>
          </div>
          <button
            type="button"
            className={cn("rounded p-2 lg:hidden", solid ? "text-ink" : "text-white")}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Divisions mega menu */}
      <div
        id="divisions-menu"
        onMouseEnter={openMega}
        onMouseLeave={scheduleClose}
        className={cn(
          "absolute inset-x-0 top-full hidden origin-top border-b border-line bg-white transition-all duration-300 lg:block",
          megaOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        )}
      >
        <div className="container-site grid grid-cols-12 gap-10 py-10">
          <div className="col-span-3 border-r border-line pr-8">
            <p className="eyebrow text-royal">Our Divisions</p>
            <p className="mt-4 font-display text-2xl font-semibold leading-tight text-ink">
              Our divisions
            </p>
            <p className="mt-3 text-sm leading-relaxed text-body">
              Explore our current work and plans for future divisions.
            </p>
            <Link
              to="/divisions"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-electric"
            >
              View all divisions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="col-span-9 grid grid-cols-3 gap-x-6 gap-y-2">
            {divisions.map((d) => (
              <li key={d.id}>
                <Link
                  to={divisionPath(d)}
                  className="group flex gap-4 rounded-[6px] p-4 transition-colors hover:bg-mist"
                  tabIndex={megaOpen ? 0 : -1}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px]"
                    style={{ backgroundColor: `color-mix(in srgb, ${d.accent} 12%, white)`, color: d.accent }}
                  >
                    <DivisionIcon id={d.icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="flex items-center gap-1 text-[0.92rem] font-semibold text-ink">
                      {d.shortName}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-1 block text-[0.82rem] leading-snug text-muted">{d.status}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

    </header>
    {/* Outside <header>: its backdrop-filter would trap a fixed child */}
    <MobileMenu open={mobileOpen} />
    </>
  );
}

function MobileMenu({ open }: { open: boolean }) {
  const divisions = useDirectory();
  const [divisionsOpen, setDivisionsOpen] = useState(false);
  return (
    <div
      id="mobile-menu"
      className={cn(
        "fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-white transition-all duration-300 lg:hidden",
        open ? "visible opacity-100" : "invisible opacity-0",
      )}
      aria-hidden={!open}
    >
      <nav aria-label="Mobile" className="container-site py-6">
        <ul className="divide-y divide-line border-y border-line">
          {primaryNav.map((item) =>
            "mega" in item ? (
              <li key={item.to}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-4 text-left text-lg font-medium text-ink"
                  aria-expanded={divisionsOpen}
                  onClick={() => setDivisionsOpen((v) => !v)}
                  tabIndex={open ? 0 : -1}
                >
                  {item.label}
                  <ChevronDown className={cn("h-5 w-5 transition-transform", divisionsOpen && "rotate-180")} />
                </button>
                {divisionsOpen && (
                  <ul className="pb-4">
                    <li>
                      <Link to="/divisions" className="block py-2.5 pl-1 text-[0.95rem] font-semibold text-royal">
                        All divisions
                      </Link>
                    </li>
                    {divisions.map((d) => (
                      <li key={d.id}>
                        <Link to={divisionPath(d)} className="flex items-center gap-3 py-2.5 pl-1 text-[0.95rem] text-body">
                          <DivisionIcon id={d.icon} className="h-4 w-4" style={{ color: d.accent }} />
                          {d.shortName} · {d.status}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ) : (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === "/"} className="block py-4 text-lg font-medium text-ink" tabIndex={open ? 0 : -1}>
                  {item.label}
                </NavLink>
              </li>
            ),
          )}
        </ul>
        <ButtonLink to="/partnerships" size="lg" className="mt-8 w-full" tabIndex={open ? 0 : -1}>
          Partner With Us <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>
        <ButtonLink to="/join" tabIndex={open ? 0 : -1} variant="secondary" className="mt-3 w-full">Join KAFT</ButtonLink>
      </nav>
    </div>
  );
}
