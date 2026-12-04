'use client';

import React from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import BrandEndorsements from '@/components/brand-endorsements';

interface PageLayoutProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string; // Supports standard keys like '5xl' or custom classes like 'max-w-[1600px]'
  textAlign?: 'left' | 'center';
  variant?: 'card' | 'plain';
  headerRight?: React.ReactNode;
  showEndorsements?: boolean;
  endorsementsPosition?: 'top' | 'bottom' | 'inside';
}

const segmentNames: Record<string, string> = {
  'guitar-classes-with-shuvam': 'Guitar Classes',
  pay: 'Payment Portal',
  'privacy-policy': 'Privacy Policy',
  'terms-of-service': 'Terms of Service',
  'refund-policy': 'Refund Policy',
  contact: 'Contact Us',
  'my-gears': 'My Gears',
  'performance-highlights': 'Performance Highlights',
  'fretboard-trainer': 'Fretboard Trainer',
  'payment-history': 'Payment History',
};

export default function PageLayout({
  title,
  subtitle,
  children,
  maxWidth = 'max-w-[1600px]',
  textAlign = 'left',
  variant = 'card',
  headerRight,
  showEndorsements = true,
  endorsementsPosition = 'bottom',
}: PageLayoutProps) {
  const pathname = usePathname();
  const pathSegments = pathname ? pathname.split('/').filter(Boolean) : [];

  const getBreadcrumbs = () => {
    const items: { name: string; href?: string }[] = [
      { name: 'Home', href: '/' },
    ];
    const excludedSegments = ['category', 'tag', 'gallery'];
    let currentPath = '';

    pathSegments.forEach((segment, idx) => {
      currentPath += `/${segment}`;
      const name = segmentNames[segment] || segment.replace(/-/g, ' ');
      const formattedName = segmentNames[segment]
        ? name
        : name.charAt(0).toUpperCase() + name.slice(1);

      const isUnlinked =
        idx === pathSegments.length - 1 || excludedSegments.includes(segment);

      items.push({
        name: formattedName,
        href: isUnlinked ? undefined : currentPath,
      });
    });

    return items;
  };

  const breadcrumbs = getBreadcrumbs();

  const maxWMap = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
  };

  const maxWidthClass = maxWidth.startsWith('max-w-')
    ? maxWidth
    : maxWMap[maxWidth as keyof typeof maxWMap] || 'max-w-[1600px]';
  const isDefaultWidth = maxWidthClass === 'max-w-[1600px]';
  const containerClass = isDefaultWidth
    ? 'site-container flex flex-col'
    : `mx-auto flex w-full ${maxWidthClass} flex-col px-5 md:px-12 lg:px-20`;
  const textAlignmentClass =
    textAlign === 'center'
      ? 'items-center text-center'
      : 'items-start text-left';

  return (
    <div className="bg-background text-foreground relative flex w-full flex-1 flex-col pt-24 pb-24">
      {/* Floating Instrument Accents */}
      {/* <div className="animate-float-1 pointer-events-none absolute top-1/3 left-8 hidden opacity-20 xl:block">
        <LuMusic className="text-cyan-400 size-8" />
      </div>
      <div className="animate-float-2 pointer-events-none absolute top-1/2 right-12 hidden opacity-15 xl:block">
        <LuMusic className="text-violet-400 size-6" />
      </div> */}

      {/* Unified Width Container - keeps Header and Card perfectly aligned */}
      <div className={`relative z-10 ${containerClass}`}>
        {/* Top Page Header (Matching Landing Hero) */}
        <div
          className={`flex w-full flex-col gap-6 pt-8 pb-6 ${
            headerRight
              ? 'md:flex-row md:items-end md:justify-between'
              : textAlign === 'center'
                ? 'items-center text-center'
                : 'items-start text-left'
          }`}
        >
          <div
            className={`flex flex-col ${
              headerRight
                ? 'max-w-3xl items-start text-left'
                : textAlign === 'center'
                  ? 'items-center text-center'
                  : 'items-start text-left'
            }`}
          >
            {/* Breadcrumbs trail */}
            <nav
              className={`font-heading mb-6 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-gray-500 uppercase sm:text-xs ${
                !headerRight && textAlign === 'center'
                  ? 'justify-center'
                  : 'justify-start'
              }`}
            >
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <span className="text-[10px] font-normal text-gray-700 sm:text-xs">
                        /
                      </span>
                    )}
                    {isLast ? (
                      <span
                        className="inline-block max-w-[150px] truncate align-bottom font-black tracking-wide text-cyan-400 sm:max-w-[240px] md:max-w-[340px] lg:max-w-[440px]"
                        title={crumb.name}
                      >
                        {crumb.name}
                      </span>
                    ) : (
                      <>
                        {crumb.href ? (
                          <Link
                            href={crumb.href}
                            className="transition-colors duration-200 hover:text-white"
                          >
                            {crumb.name}
                          </Link>
                        ) : (
                          <span>{crumb.name}</span>
                        )}
                      </>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <h1 className="font-heading mb-4 bg-linear-to-r from-white via-white to-gray-400 bg-clip-text py-1 text-3xl font-black tracking-tight text-transparent sm:text-4xl lg:text-5xl">
              {title}
            </h1>

            {subtitle && (
              <p className="text-xs leading-relaxed text-gray-400 sm:text-sm md:text-base">
                {subtitle}
              </p>
            )}
          </div>
          {headerRight && (
            <div className="relative flex w-full shrink-0 justify-start md:max-w-sm md:justify-end">
              {headerRight}
            </div>
          )}
        </div>

        {/* Endorsements Section - Top Position */}
        {showEndorsements && endorsementsPosition === 'top' && (
          <BrandEndorsements layout="marquee" className="mb-8" />
        )}

        {/* Main Content Card or Plain Wrapper */}
        {variant === 'card' ? (
          <div
            className={`group/card relative flex w-full flex-col ${textAlignmentClass} bg-surface-card/85 overflow-hidden rounded-[2.5rem] border border-white/10 p-6 shadow-[0_40px_100px_rgba(0,0,0,0.6)] backdrop-blur-3xl transition-all duration-500 hover:border-cyan-500/20 sm:p-10 md:p-12`}
          >
            {/* Glowing Top Accent Strip */}
            <div className="absolute top-0 left-0 h-1 w-full bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500 opacity-60" />

            {/* Children content slots */}
            <div className="w-full text-xs leading-relaxed text-gray-300 sm:text-sm md:text-base">
              {children}
            </div>

            {/* Endorsements Section - Inside Position */}
            {showEndorsements && endorsementsPosition === 'inside' && (
              <BrandEndorsements
                layout="compact"
                className="mt-8 w-full border-t border-white/5 pt-8"
              />
            )}
          </div>
        ) : (
          <div className="w-full text-xs leading-relaxed text-gray-300 sm:text-sm md:text-base">
            {children}

            {/* Endorsements Section - Inside Position for Plain Variant */}
            {showEndorsements && endorsementsPosition === 'inside' && (
              <BrandEndorsements
                layout="compact"
                className="mt-8 w-full border-t border-white/5 pt-8"
              />
            )}
          </div>
        )}

        {/* Endorsements Section - Bottom Position */}
        {showEndorsements && endorsementsPosition === 'bottom' && (
          <BrandEndorsements layout="marquee" className="mt-8" />
        )}
      </div>
    </div>
  );
}
