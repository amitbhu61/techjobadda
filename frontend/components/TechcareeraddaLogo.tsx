/**
 * Techcareeradda logo component.
 * Professional career platform logo with integrated monogram.
 * Colors: Blue (#0052CC), Orange (#FF9500)
 * Variants: icon, horizontal, stacked
 * Fully responsive across all devices (mobile, tablet, desktop)
 */

interface TechcareeraddaLogoProps {
  variant?: 'icon' | 'horizontal' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'responsive';
  mode?: 'light' | 'dark';
  monochrome?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 28, text: 14 },
  md: { icon: 48, text: 20 },
  lg: { icon: 72, text: 28 },
  xl: { icon: 96, text: 36 },
  responsive: { icon: 'clamp(28px, 8vw, 96px)', text: 'clamp(14px, 3.5vw, 36px)' }
};

function LogoIcon({ size = 48, monochrome = false }: { size?: number | string; monochrome?: boolean }) {
  const blue = monochrome ? '#4b5563' : '#0052CC';
  const orange = monochrome ? '#9ca3af' : '#FF9500';

  const iconStyle = typeof size === 'string' 
    ? { width: size, height: size, minWidth: '28px', maxWidth: '100%' }
    : { width: size, height: size };

  return (
    <svg 
      style={iconStyle}
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
     {/* C */}
<path
  d="M 60 15 A 27 39 0 1 0 68 75"
  stroke={blue}
  strokeWidth="10"
  strokeLinecap="round"
  fill="none"
/>

{/* C continuation */}
<path
  d="M 77 70 
     Q 61 65 60 70"
  stroke={blue}
  strokeWidth="6"
  strokeLinecap="round"
  fill="none"
/>

{/* Arrow tip */}
<path
  d="M  80 70
     L 70 55
     L 55 70"
  fill={blue}
/>
      
      
      {/* "A" - Orange angular letter integrated with C */}
      <g>
        {/* Left diagonal of A */}
        <path
          d="M 44 72 L 72 20"
          stroke={orange}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        {/* Right diagonal of A */}
        <path
          d="M 75 20 L 95 85"
          stroke={orange}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        {/* Horizontal bar of A */}
        <line
          x1="52"
          y1="55"
          x2="76"
          y2="55"
          stroke={orange}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function LogoText({ size = 20 }: { size?: number | string }) {
  const textStyle = typeof size === 'string'
    ? { fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap' }
    : { fontSize: `${size}px`, lineHeight: 1.2, whiteSpace: 'nowrap' };

  return (
    <div className="flex items-center gap-0 sm:gap-1 transition-all duration-300">
      <span style={{ 
        ...textStyle,
        fontWeight: 800, 
        color: '#0052CC', 
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif', 
        letterSpacing: '-0.5px'
      }}>
        Tech
      </span>
      <span style={{ 
        ...textStyle,
        fontWeight: 800, 
        color: '#FF9500', 
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif', 
        letterSpacing: '-0.5px'
      }}>
        careeradda
      </span>
    </div>
  );
}

export default function TechcareeraddaLogo({ variant = 'horizontal', size = 'md', className = '' }: TechcareeraddaLogoProps) {
  const dims = sizeMap[size as keyof typeof sizeMap] || sizeMap.md;
  const iconSize = dims.icon;
  const textSize = dims.text;

  const iconOnly = (
    <div className={`inline-flex items-center justify-center transition-all duration-300 ${className}`}>
      <LogoIcon size={iconSize} />
    </div>
  );

  const horizontalLogo = (
    <div className={`flex items-center gap-1.5 sm:gap-2 md:gap-3 transition-all duration-300 hover:opacity-80 ${className}`}>
      <div className="flex-shrink-0">
        <LogoIcon size={iconSize} />
      </div>
      <LogoText size={textSize} />
    </div>
  );

  const stackedLogo = (
    <div className={`flex flex-col items-center gap-2 sm:gap-2.5 md:gap-3 transition-all duration-300 ${className}`}>
      <LogoIcon size={iconSize} />
      <LogoText size={textSize} />
    </div>
  );

  switch (variant) {
    case 'icon':
      return iconOnly;
    case 'horizontal':
      return horizontalLogo;
    case 'stacked':
      return stackedLogo;
    default:
      return horizontalLogo;
  }
}
