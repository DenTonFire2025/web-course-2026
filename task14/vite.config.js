import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // «браузер» в памяти — нужен для тестов React-компонентов
    globals: true, // describe / it / expect доступны без импорта
    setupFiles: './src/setupTests.js',
    // npm run coverage — отчёт о покрытии только для логики и компонентов
    coverage: { include: ['src/logic/**', 'src/components/**'] },
  },
})
