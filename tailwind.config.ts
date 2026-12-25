import type { Config } from 'tailwindcss'

const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  content: ['./components/**/*.tsx', './app/**/*.tsx'],
  theme: {
    // In rem, so that a larger text size in the browser brings the narrow layout. The desktop has its own condition,
    // in app/desk.css.
    screens: { sm: '40rem' },
    extend: {
      colors: {
        desk: color('desk'),
        face: color('face'),
        paper: color('paper'),
        ink: color('ink'),
        muted: color('muted'),
        link: color('link'),
        accent: { DEFAULT: color('accent'), light: color('accent-light') },
        note: color('note'),
        folder: color('folder'),
        // Bevels: the lit edge, the shaded edge and the outline.
        light: color('light'),
        shade: color('shade'),
        edge: color('edge'),
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Arial', 'Helvetica', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
}
export default config
