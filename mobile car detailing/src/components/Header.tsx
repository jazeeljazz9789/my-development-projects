import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, Sparkles, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

interface HeaderProps {
  onOpenBooking: () => void;
}

const navLinks = [
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#packages', label: 'Packages' },
  { href: '#results', label: 'Results' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#faq', label: 'FAQ' },
];

export function Header({ onOpenBooking }: HeaderProps) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss when closedby="any" is unsupported
    const handleClick = (event: MouseEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && event.target === dialog) {
        dialog.close();
      }
    };
    dialog.addEventListener('click', handleClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleClick);
    };
  }, []);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    dialog.showModal();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  const handleMobileNavClick = () => {
    closeDrawer();
  };

  const handleMobileBook = () => {
    closeDrawer();
    onOpenBooking();
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#"
            className="flex items-center gap-2.5 text-slate-900 no-underline focus-visible:rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-base font-bold tracking-tight text-slate-900">
                {siteConfig.brand.name}
              </span>
              <span className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
                {siteConfig.brand.tagline}
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href={siteConfig.brand.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
            >
              <Phone className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span className="tabular-nums">{siteConfig.brand.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800"
            >
              Book Doorstep Wash
            </button>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xs transition-colors hover:bg-slate-100 md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        closedby="any"
        aria-label="Mobile navigation"
        className="nav-drawer shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="font-display text-lg font-bold text-slate-900">
                {siteConfig.brand.name}
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6">
              <ul className="space-y-1">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={handleMobileNavClick}
                      className="flex min-h-[48px] items-center rounded-xl px-3 text-base font-medium text-slate-800 transition-colors hover:bg-slate-100"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-5">
            <a
              href={siteConfig.brand.phoneHref}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Phone className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span className="tabular-nums">{siteConfig.brand.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={handleMobileBook}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Book Doorstep Wash
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
