/**
 * Professional careerLift Logo Component - Redesigned
 * Modern, polished design with stepped arrow symbolizing career progression
 * 
 * Features:
 * - Stepped/staircase arrow design for career growth
 * - Indigo → Bright Blue gradient
 * - Multiple variations: icon-only, horizontal, stacked
 * - Light/dark mode support
 * - Monochrome version
 * - SVG-based, scalable, no image dependencies
 */

interface CareerLiftLogoProps {
  variant?: 'icon' | 'horizontal' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mode?: 'light' | 'dark';
  monochrome?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 24, text: 14 },
  md: { icon: 40, text: 18 },
  lg: { icon: 64, text: 24 },
  xl: { icon: 96, text: 32 }
};

// Main Icon Component
function LogoIcon({ 
  size = 40, 
  monochrome = false, 
  mode = 'light' 
}: { 
  size?: number; 
  monochrome?: boolean;
  mode?: 'light' | 'dark';
}) {
  const scale = size / 40;
  const gradientId = `careerLiftGradient-${Math.random()}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 group-hover:scale-110"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={monochrome ? '#0F172A' : '#4F46E5'} />
          <stop offset="100%" stopColor={monochrome ? '#475569' : '#3B82F6'} />
        </linearGradient>
      </defs>

      {/* Soft-square background container */}
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        ry="10"
        fill={monochrome ? (mode === 'dark' ? '#E2E8F0' : '#F8FAFC') : `url(#${gradientId})`}
      />

      {/* Stepped arrow - Career progression stairs */}
      {/* Step 1 - Bottom left */}
      <rect
        x="8"
        y="26"
        width="6"
        height="6"
        rx="1"
        fill={monochrome ? '#0F172A' : 'white'}
        opacity="0.95"
      />

      {/* Step 2 - Middle */}
      <rect
        x="16"
        y="18"
        width="6"
        height="6"
        rx="1"
        fill={monochrome ? '#0F172A' : 'white'}
        opacity="0.95"
      />

      {/* Step 3 - Top right */}
      <rect
        x="24"
        y="10"
        width="6"
        height="6"
        rx="1"
        fill={monochrome ? '#0F172A' : 'white'}
        opacity="0.95"
      />

      {/* Arrow head - pointing upward */}
      <path
        d="M 27 8 L 32 13 L 29 13 L 29 16 L 25 16 L 25 13 L 22 13 Z"
        fill={monochrome ? '#0F172A' : 'white'}
        opacity="0.95"
      />

      {/* Subtle accent shine */}
      <circle
        cx="10"
        cy="10"
        r="2"
        fill={monochrome ? '#0F172A' : 'white'}
        opacity="0.15"
      />
    </svg>
  );
}

// Text Logo Component
function LogoText({ 
  size = 18, 
  mode = 'light',
  className = ''
}: { 
  size?: number;
  mode?: 'light' | 'dark';
  className?: string;
}) {
  const textColor = mode === 'dark' ? '#F8FAFC' : '#0F172A';

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <span
        style={{ fontSize: `${size * 0.9}px` }}
        className="font-medium tracking-tight"
        color={textColor}
      >
        career
      </span>
      <span
        style={{ fontSize: `${size}px` }}
        className="font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent"
      >
        Lift
      </span>
    </div>
  );
}

export default function CareerLiftLogo({
  variant = 'icon',
  size = 'md',
  mode = 'light',
  monochrome = false,
  className = ''
}: CareerLiftLogoProps) {
  const dimensions = sizeMap[size];
  const iconSize = dimensions.icon;
  const textSize = dimensions.text;

  const iconOnly = (
    <div className={`group inline-flex items-center justify-center ${className}`}>
      <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
    </div>
  );

  const horizontalLogo = (
    <div
      className={`group flex items-center gap-3 ${className}`}
      style={{ opacity: mode === 'dark' ? 1 : 1 }}
    >
      <div>
        <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
      </div>
      <LogoText size={textSize} mode={mode} />
    </div>
  );

  const stackedLogo = (
    <div className={`group flex flex-col items-center gap-2 ${className}`}>
      <div>
        <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
      </div>
      <LogoText size={textSize * 0.8} mode={mode} />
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

