import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import './app.css';
import { App } from './App';
import { loadBridge } from './tg';

// Сначала подключаем скрипт мессенджера (кнопка «Назад», переход в чат), потом рисуем.
void loadBridge().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
