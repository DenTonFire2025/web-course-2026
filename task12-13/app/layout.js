// Корневой layout — общий для всех страниц (шапка с навигацией + контейнер).
// Это серверный компонент: он ничего не хранит в состоянии, поэтому "use client" не нужен.
import Nav from '@/components/Nav';
import './globals.css';

export const metadata = {
  title: 'Zen-Money — учёт доходов и расходов',
  description: 'Лабораторная 12–13: Zen-Money на Next.js с API routes',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <Nav />
        <main className="layout">{children}</main>
      </body>
    </html>
  );
}
