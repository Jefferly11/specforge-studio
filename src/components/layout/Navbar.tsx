"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, Menu, Moon, Sun, X } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, runtime, setConnectionDrawerOpen } = useStudioStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems = [
    { href: "/", label: "Idea Composer" },
    { href: "/references", label: "100 References" },
    { href: "/showcase", label: "Blueprint Showcase" },
    { href: "/studio/demo-dapur-bara-food", label: "Demo Studio" },
  ];

  const runtimeLabel =
    runtime.mode === "demo"
      ? "Demo Mode"
      : runtime.mode === "local"
        ? "Local AI"
        : `BYOK ${runtime.byokProvider.toUpperCase()}`;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg pr-1 text-ink transition-opacity hover:opacity-90 sm:gap-2.5"
          >
            <img
              src="/svg/logo-mark.svg"
              alt="Logo SpecForge Studio"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0"
            />
            <div className="flex flex-col leading-tight">
              <span className="whitespace-nowrap font-display text-sm font-bold tracking-tight text-ink sm:text-base">
                SpecForge<span className="hidden sm:inline"> Studio</span>
              </span>
              <span className="hidden font-mono text-[10px] font-medium text-muted sm:block">
                BLUEPRINT ARCHITECT
              </span>
            </div>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-surface-subtle font-semibold text-primary"
                      : "text-muted hover:bg-surface-subtle/60 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setConnectionDrawerOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary sm:gap-2 sm:px-3"
          >
            <Cpu className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" strokeWidth={1.75} />
            <span className="hidden sm:inline">{runtimeLabel}</span>
            <span className="sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-surface-subtle"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-ink md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Navigasi seluler"
          className="border-t border-border bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium ${
                    isActive
                      ? "bg-surface-subtle font-semibold text-primary"
                      : "text-ink hover:bg-surface-subtle"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
