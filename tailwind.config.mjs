/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{astro,html,js,ts,md}'],
  theme: {
    extend: {
      colors: {
        // The "Klassiek sacraal" style of the app (ui/theme/Palette.kt), light and dark.
        bg: v('bg'),
        surface: v('surface'),
        raised: v('raised'),
        sunken: v('sunken'),
        ink: v('ink'),
        muted: v('muted'),
        faint: v('faint'),
        primary: v('primary'),
        'on-primary': v('on-primary'),
        accent: v('accent'),
        'accent-ink': v('accent-ink'),
        line: v('line'),
        night: '#110A0B',
        cream: '#FBF6EA',
        gold: '#D6B062',
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"EB Garamond"', 'Georgia', 'serif'],
        caps: ['Cinzel', '"EB Garamond"', 'serif'],
      },
      borderRadius: { card: '1.25rem' },
      boxShadow: {
        soft: '0 24px 48px -30px rgb(42 22 18 / 0.35)',
        glow: '0 0 0 1px rgb(var(--accent) / 0.25), 0 30px 60px -30px rgb(var(--accent) / 0.45)',
      },
      maxWidth: { prose: '68ch' },
    },
  },
  plugins: [],
};
