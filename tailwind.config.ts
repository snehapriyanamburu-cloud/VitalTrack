import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        body: ['"PT Sans"', 'sans-serif'],
        headline: ['"PT Sans"', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        heartbeat: {
          '0%, 100%': { 
            transform: 'scale(1)',
            filter: 'drop-shadow(0 0 3px hsl(var(--destructive) / 0.5))'
          },
          '50%': { 
            transform: 'scale(1.1)',
            filter: 'drop-shadow(0 0 8px hsl(var(--destructive) / 0.7))'
          },
        },
        'pill-rotate': {
          '0%, 100%': { transform: 'rotate(-45deg)' },
          '50%': { transform: 'rotate(-55deg)' },
        },
        'pill-rotate-reverse': {
            '0%, 100%': { transform: 'rotate(135deg)' },
            '50%': { transform: 'rotate(145deg)' },
        },
        'glow': {
            '0%, 100%': { filter: 'drop-shadow(0 0 8px hsl(var(--primary) / 0.6))' },
            '50%': { filter: 'drop-shadow(0 0 16px hsl(var(--primary) / 0.8))' },
        },
        'draw-line': {
            '0%': { 'stroke-dasharray': '0, 200', 'stroke-dashoffset': '0' },
            '50%': { 'stroke-dasharray': '200, 200', 'stroke-dashoffset': '0' },
            '100%': { 'stroke-dasharray': '200, 200', 'stroke-dashoffset': '-200' },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "heartbeat": "heartbeat 1.5s ease-in-out infinite",
        'pill-rotate': 'pill-rotate 3s ease-in-out infinite',
        'pill-rotate-reverse': 'pill-rotate-reverse 3s ease-in-out infinite',
        'glow': 'glow 2.5s ease-in-out infinite',
        'draw-line': 'draw-line 2s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
