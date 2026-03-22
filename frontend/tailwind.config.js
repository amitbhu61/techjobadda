/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html", 
    "./src/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // Techcareeradda brand colors - professional and modern
        'cl-primary': {
          50: '#f0f4ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        'cl-accent': {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#3f0f5c',
        },
        'cl-success': '#10b981',
        'cl-warning': '#f59e0b',
        'cl-error': '#ef4444',
        'cl-neutral': {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Sora', 'ui-sans-serif', 'system-ui'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.8s ease-out forwards',
        'scale-in': 'scaleIn 0.5s ease-out forwards',
        'pulse-cl': 'pulseCl 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      boxShadow: {
        'soft': '0 2px 15px 0 rgba(79, 70, 229, 0.08)',
        'medium': '0 8px 25px 0 rgba(79, 70, 229, 0.12)',
        'strong': '0 20px 50px 0 rgba(79, 70, 229, 0.15)',
        'cl-sm': '0 1px 3px rgba(79, 70, 229, 0.1)',
        'cl-md': '0 4px 12px rgba(79, 70, 229, 0.12)',
        'cl-lg': '0 12px 30px rgba(79, 70, 229, 0.15)',
      },
      backgroundImage: {
        'gradient-cl': 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        'gradient-cl-light': 'linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%)',
        'gradient-cl-dark': 'linear-gradient(135deg, #1f1a4e 0%, #2e1a47 100%)',
      }
    },
  },
  plugins: [],
};
