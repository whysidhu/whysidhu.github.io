export default {
  content: ['./*.html', './src/**/*.{js,jsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: { canvas: 'var(--bg)', ink: 'var(--text)', muted: 'var(--muted)', accent: 'var(--blue)' },
    },
  },
  plugins: [],
};
