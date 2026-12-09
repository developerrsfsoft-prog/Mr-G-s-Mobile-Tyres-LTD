import { useSite } from '../context/SiteContext';

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
  large?: boolean;
}

export function BrandLogo({ dark = true, compact = false, large = false }: BrandLogoProps) {
  const { settings } = useSite();
  const logoSrc = settings?.logo_url || '/images/mr-gs-logo.webp';
  const altText = settings?.business_name || "Mr G's Mobile Tyres LTD";

  const sizeClass = large
    ? 'h-20 sm:h-24 w-auto'
    : compact
    ? 'h-11 w-auto'
    : 'h-14 sm:h-16 w-auto';

  return (
    <div className="flex items-center select-none">
      <img
        src={logoSrc}
        alt={altText}
        className={`${sizeClass} object-contain ${
          dark ? 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]' : ''
        }`}
      />
    </div>
  );
}
