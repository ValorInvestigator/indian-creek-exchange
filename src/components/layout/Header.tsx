"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Products", href: "/products" },
  { name: "Bulk & Specialty", href: "/specialty-orders" },
  { name: "Estimators", href: "/estimators" },
  { name: "Resources", href: "/resources" },
  { name: "Gallery", href: "/gallery" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-forest-800/95 backdrop-blur-md shadow-lg"
          : "bg-forest-800 shadow-lg"
      )}
    >
      {/* Top utility bar — exact 32px mobile / 36px desktop */}
      <div className="bg-forest-900 text-white h-8 sm:h-9 px-4 relative z-10 flex items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="text-forest-100 truncate">
          810 Inkwood St, Elgin, OR 97827
        </span>
        <a
          href="tel:+15418051190"
          className="hover:text-amber-400 font-bold transition-colors whitespace-nowrap shrink-0"
        >
          (541) 805-1190
        </a>
      </div>

      {/* Main navigation — exact 64px mobile / 72px desktop (total header: 96px / 108px) */}
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-4 h-16 sm:h-[72px] flex items-center justify-between gap-3 relative z-10"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 group shrink-0"
          onClick={() => setOpenForPath(null)}
        >
          <Image
            src="/images/logo/ice-mark-light.png"
            alt="Indian Creek Exchange"
            width={48}
            height={48}
            priority
            className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-white font-[family-name:var(--font-heading)] text-lg sm:text-xl font-bold tracking-wide leading-tight whitespace-nowrap">
              Indian Creek Exchange
            </span>
            <span className="hidden sm:block text-amber-400 text-xs tracking-widest uppercase whitespace-nowrap transition-colors duration-300 group-hover:text-white">
              Cedar Lumber &amp; Building Materials
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-6">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap transition-colors text-[13px] xl:text-sm tracking-wide uppercase relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-amber-400 after:transition-all after:duration-300",
                  active
                    ? "text-amber-400 font-semibold after:w-full"
                    : "text-white hover:text-amber-400 font-medium after:w-0 hover:after:w-full"
                )}
              >
                {item.name}
              </Link>
            );
          })}
          <Link
            href="/quote"
            className="whitespace-nowrap shrink-0 bg-amber-500 hover:bg-amber-400 text-forest-900 px-3.5 xl:px-5 py-2.5 rounded font-[family-name:var(--font-heading)] text-[13px] xl:text-sm font-bold tracking-wider uppercase transition-all hover:shadow-lg hover:-translate-y-[1px] active:translate-y-0 ml-1 xl:ml-2"
          >
            Request a Quote
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="lg:hidden text-white p-2 rounded-md hover:bg-forest-700 transition-colors cursor-pointer"
          onClick={() =>
            setOpenForPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </nav>

      {/* Pure CSS mobile navigation drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        className={cn(
          "lg:hidden bg-forest-800/98 backdrop-blur-md border-t border-forest-600 absolute w-full top-full left-0 shadow-xl transition-all duration-300 ease-in-out",
          mobileOpen
            ? "max-h-[calc(100dvh-100%)] overflow-y-auto opacity-100 visible"
            : "max-h-0 overflow-hidden opacity-0 invisible pointer-events-none"
        )}
      >
        <div className="px-6 py-6 space-y-2 pb-10">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                tabIndex={mobileOpen ? 0 : -1}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block py-3 text-lg tracking-wider uppercase border-b border-forest-700/50 transition-colors",
                  active
                    ? "text-amber-400 font-semibold"
                    : "text-white hover:text-amber-400 font-bold"
                )}
                onClick={() => setOpenForPath(null)}
              >
                {item.name}
              </Link>
            );
          })}
          <div className="pt-5 space-y-3">
            <Link
              href="/quote"
              tabIndex={mobileOpen ? 0 : -1}
              className="block w-full bg-amber-500 hover:bg-amber-400 text-forest-900 text-center px-6 py-3.5 rounded font-[family-name:var(--font-heading)] text-lg font-bold tracking-wider uppercase shadow-md transition-colors"
              onClick={() => setOpenForPath(null)}
            >
              Request a Quote
            </Link>
            <a
              href="tel:+15418051190"
              tabIndex={mobileOpen ? 0 : -1}
              className="flex items-center justify-center gap-2 w-full bg-forest-900 hover:bg-forest-700 text-white border border-forest-600 text-center px-6 py-3.5 rounded font-[family-name:var(--font-heading)] text-base font-bold tracking-wider uppercase transition-colors"
              onClick={() => setOpenForPath(null)}
            >
              <svg
                className="w-5 h-5 text-amber-400 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                />
              </svg>
              (541) 805-1190
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
