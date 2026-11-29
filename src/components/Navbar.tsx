import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { SiflMark } from './SiflLogo';

export const Navbar: React.FC = () => {
  const { path, navigate } = useRouter();
  const { profile, cart, setIsCartOpen } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardRoute =
    profile?.role === 'primary_admin' || profile?.role === 'partner_admin'
      ? '/admin'
      : profile?.role === 'tutor' || profile?.isTutor
        ? '/tutor'
        : '/dashboard';

  const navLinks = [
    { label: 'Services', to: '#services' },
    { label: 'News & Briefings', to: '/news-hub' },
    { label: 'Store & Hostels', to: '/store' },
    { label: 'JAMB CBT', to: '/mock' },
    { label: 'Parent Check', to: '/parent-check' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E0F13]/92 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <SiflMark className="h-6 w-auto" />
          <span>SIFL</span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-300">
          {navLinks.map((link) => {
            const active = path === link.to;
            return (
              <a
                key={link.to}
                href={link.to}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(link.to);
                }}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-white ${
                  active ? 'text-[#F59E0B]' : 'text-zinc-300'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (plus compact mobile toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate(profile ? dashboardRoute : '/login')}
            className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {profile ? 'Open Portal' : 'Portal Login'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-white/10 p-2 text-zinc-300 hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#121319] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.to}
                href={link.to}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  navigate(link.to);
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setIsCartOpen(true);
              }}
              className="rounded-lg border border-white/10 px-3 py-2 text-left text-sm font-medium text-zinc-200 hover:bg-white/5 cursor-pointer"
            >
              Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
