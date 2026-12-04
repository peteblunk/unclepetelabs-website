'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ChevronDown, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NavChildItem {
  href: string;
  label: string;
  separatorBefore?: boolean;
  highlight?: boolean;
}

interface NavItem {
  label: string;
  href?: string;
  children?: NavChildItem[];
}

const navItems: NavItem[] = [
  { href: '/#about', label: 'About Us' },
  {
    label: 'Creations',
    children: [
      { href: '/game-development', label: 'Game Development' },
      { href: '/web-architecture', label: 'Web Architecture' },
      { href: '/educational-platforms', label: 'Educational Platforms', highlight: true },
      { href: '/interactive-experiences', label: 'Interactive Experiences' },
      { href: '/creative-prototyping', label: 'Creative Prototyping' },
      { href: '/digital-asset-forging', label: 'Digital Asset Forging' },
    ],
  },
  {
    label: 'Project Akh',
    children: [
      { href: '/akh', label: 'Project Akh Dashboard' },
      { href: '/akh/bond-project', label: 'Per-hedj (The Bond Project)' },
      { href: '/akh/international', label: 'International Bonds' },
      { href: '/akh/per-ankh', label: 'Per-ankh (Bond Wiki)' },
      {
        href: '/akh/study-guides',
        label: 'Per-medjat (Custom Study Guides)',
        separatorBefore: true,
        highlight: true,
      },
      {
        href: '/study',
        label: '↳ NSCA-CPT Mastery Guide',
      },
    ],
  },
  { href: '/#faq', label: 'FAQ' },
  { href: '/#contact', label: 'Contact' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>('Project Akh');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-card/85 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/70 to-transparent'
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-headline text-2xl sm:text-3xl xl:text-4xl font-bold text-primary hover:text-accent transition-colors shrink-0"
          >
            <img
              src="/images/thoth-in-chip.png"
              alt="Thoth in Chip Logo"
              className="h-12 w-12 sm:h-14 sm:w-14 object-contain"
            />
            <span>Uncle Pete Labs</span>
          </Link>

          <div className="flex items-center gap-4 lg:gap-6">
            {/* Horizontal Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
              {navItems.map((item) =>
                item.children ? (
                  <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary/90 transition-colors hover:text-electric-purple font-headline cursor-pointer focus:outline-none"
                      >
                        <span>{item.label}</span>
                        <ChevronDown className="h-3.5 w-3.5 opacity-75" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-64 bg-card/95 backdrop-blur-md border border-primary/25"
                    >
                      {item.children.map((child) => (
                        <div key={child.label}>
                          {child.separatorBefore && (
                            <DropdownMenuSeparator className="bg-white/10" />
                          )}
                          <DropdownMenuItem asChild>
                            <Link
                              href={child.href}
                              className={cn(
                                'w-full cursor-pointer font-headline text-sm',
                                child.highlight && 'text-[#33ff33] font-semibold'
                              )}
                            >
                              {child.label}
                            </Link>
                          </DropdownMenuItem>
                        </div>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href || '/'}
                    className="text-sm font-medium text-primary/90 transition-colors hover:text-electric-purple font-headline"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            {/* Always-Visible Cyber-Egyptian Hamburger Drawer Trigger (Desktop + Mobile at 100% Zoom) */}
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  title="Open Navigation Drawer"
                  className="h-10 w-10 rounded-md border border-[#33ff33]/45 bg-black/60 hover:bg-[#33ff33]/15 hover:border-[#33ff33] text-[#33ff33] shadow-[0_0_10px_rgba(51,255,51,0.22)] shrink-0"
                >
                  <Menu className="h-6 w-6 text-[#33ff33]" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="bg-background/95 backdrop-blur-md border-l border-[#33ff33]/30 overflow-y-auto w-[310px] sm:w-[360px]"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Site Navigation Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 pt-4 pb-8 px-2">
                  <Link
                    href="/"
                    className="flex items-center gap-2.5 font-headline text-xl font-bold text-primary border-b border-white/10 pb-4"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <img
                      src="/images/thoth-in-chip.png"
                      alt="Thoth in Chip Logo"
                      className="h-12 w-12 object-contain"
                    />
                    <span>Uncle Pete Labs</span>
                  </Link>

                  <nav className="flex flex-col gap-3" aria-label="Drawer navigation">
                    {navItems.map((item) =>
                      item.children ? (
                        <div
                          key={item.label}
                          className="rounded-lg border border-white/10 bg-black/30 px-3 py-2.5"
                        >
                          <button
                            type="button"
                            className="flex items-center justify-between text-base font-semibold text-primary transition-colors hover:text-[#33ff33] font-headline w-full text-left"
                            onClick={() =>
                              setOpenDropdown(openDropdown === item.label ? null : item.label)
                            }
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              className={cn(
                                'h-4 w-4 transition-transform duration-200',
                                openDropdown === item.label && 'rotate-180 text-[#33ff33]'
                              )}
                            />
                          </button>
                          {openDropdown === item.label && (
                            <div className="flex flex-col gap-2 pl-3 mt-3 border-l border-[#33ff33]/30">
                              {item.children.map((child) => (
                                <Link
                                  key={child.label}
                                  href={child.href}
                                  className={cn(
                                    'text-sm font-medium transition-colors font-headline py-1',
                                    child.highlight
                                      ? 'text-[#33ff33] hover:text-[#00ffff] font-bold'
                                      : 'text-slate-300 hover:text-primary'
                                  )}
                                  onClick={() => setDrawerOpen(false)}
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <Link
                          key={item.label}
                          href={item.href || '/'}
                          className="px-3 py-2 rounded-lg text-base font-medium text-slate-200 transition-colors hover:text-[#33ff33] hover:bg-white/5 font-headline"
                          onClick={() => setDrawerOpen(false)}
                        >
                          {item.label}
                        </Link>
                      )
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
