/**
 * careerLift Logo Component - Modern Fresh Design
 * Contemporary, minimalist design with modern growth visualization
 * 
 * Design Philosophy:
 * - Clean, contemporary aesthetic
 * - Growth chart concept with modern twist
 * - Startup-forward and professional
 * - Minimal yet impactful
 */

interface CareerLiftLogoProps {
  variant?: 'icon' | 'horizontal' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mode?: 'light' | 'dark';
  monochrome?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 24, text: 12 },
  md: { icon: 40, text: 16 },
  lg: { icon: 56, text: 20 },
  xl: { icon: 80, text: 28 }
};

// Fresh Modern Icon Component - Circular Design
function LogoIcon({ 
  size = 40, 
  monochrome = false, 
  mode = 'light' 
}: { 
  size?: number; 
  monochrome?: boolean;
  mode?: 'light' | 'dark';
}) {
  const gradId = `grad-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-all duration-500 group-hover:scale-110"
    >
      <defs>
        {/* Main vibrant gradient */}
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={monochrome ? '#374151' : '#4F46E5'} />
          <stop offset="100%" stopColor={monochrome ? '#9CA3AF' : '#06B6D4'} />
        </linearGradient>

        {/* Accent gradient */}
        <linearGradient id={`accent-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={monochrome ? '#6B7280' : '#06B6D4'} />
          <stop offset="100%" stopColor={monochrome ? '#D1D5DB' : '#0891B2'} />
        </linearGradient>
      </defs>

      {/* Main circular background - gradient filled circle */}
      <circle 
        cx="32" 
        cy="32" 
        r="28" 
        fill={`url(#${gradId})`}
      />

      {/* Inner highlight circle - adds depth */}
      <circle 
        cx="32" 
        cy="32" 
        r="28" 
        fill="white"
        opacity="0.08"
      />

      {/* Ascending bars inside circle - modern growth chart */}
      {/* Bar 1 - Shortest */}
      <rect
        x="18"
        y="40"
        width="5"
        height="10"
        rx="1.5"
        fill="white"
        opacity="0.65"
        className="transition-all duration-500 group-hover:opacity-90"
      />

      {/* Bar 2 - Medium */}
      <rect
        x="28"
        y="33"
        width="5"
        height="17"
        rx="1.5"
        fill="white"
        opacity="0.8"
        className="transition-all duration-500 group-hover:opacity-100"
      />

      {/* Bar 3 - Tallest */}
      <rect
        x="38"
        y="22"
        width="5"
        height="28"
        rx="1.5"
        fill="white"
        opacity="0.95"
        className="transition-all duration-500 group-hover:opacity-100"
      />

      {/* Upward arrow accent - above bars */}
      <path
        d="M 28 18 L 32 12 L 36 18"
        stroke="white"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />

      {/* Top accent dot */}
      <circle 
        cx="32" 
        cy="12" 
        r="1.5" 
        fill="white"
        opacity="0.7"
      />
    </svg>
  );
}

// Modern Fresh Typography
function LogoText({ 
  size = 16, 
  mode = 'light',
  className = ''
}: { 
  size?: number;
  mode?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {/* Career - Light, minimal */}
      <span
        style={{ 
          fontSize: `${size}px`,
          fontWeight: 600,
          color: mode === 'dark' ? '#F0F9FF' : '#1F2937',
          letterSpacing: '-0.3px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        }}
      >
        career
      </span>

      {/* Lift - Bold gradient, contemporary */}
      <span
        style={{ 
          fontSize: `${size * 1.05}px`,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          letterSpacing: '-0.4px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        }}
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

  // Icon-only variant
  const iconOnly = (
    <div className={`group inline-flex items-center justify-center ${className}`}>
      <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
    </div>
  );

  // Horizontal variant - Icon + Text side by side
  const horizontalLogo = (
    <div className={`group flex items-center gap-2.5 transition-all duration-300 ${className}`}>
      <div className="flex-shrink-0">
        <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
      </div>
      <LogoText size={textSize} mode={mode} />
    </div>
  );

  // Stacked variant - Icon above Text
  const stackedLogo = (
    <div className={`group flex flex-col items-center gap-2.5 transition-all duration-300 ${className}`}>
      <LogoIcon size={iconSize} monochrome={monochrome} mode={mode} />
      <LogoText size={textSize * 0.85} mode={mode} />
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
