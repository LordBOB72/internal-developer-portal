/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          0: '#0a0e17',
          1: '#0f1623',
          2: '#151e2e',
          3: '#1c2a40',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'Inter', 'sans-serif'],
      },
      typography: {
        invert: {
          css: {
            '--tw-prose-body': '#cbd5e1',
            '--tw-prose-headings': '#e2e8f0',
            '--tw-prose-code': '#67e8f9',
            '--tw-prose-pre-bg': '#0a0e17',
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
