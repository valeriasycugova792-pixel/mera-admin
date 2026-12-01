// ВНИМАНИЕ: это ДЕМО-вход, а не защита.
// Логин и пароль лежат прямо в коде, который скачивается в браузер, поэтому любой может их увидеть.
// Перед реальной работой этот файл заменяется настоящей авторизацией (сервер / Supabase Auth / GitHub).
// Остальной интерфейс при замене менять не нужно: он работает только через AuthContext.
const DEMO_EMAIL = 'admin@mera.demo';
const DEMO_PASSWORD = 'mera2026';
const KEY = 'mera_admin_session';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function mockSignIn(email, password) {
  await wait(600); // имитация запроса к серверу
  if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
    const session = { email: DEMO_EMAIL, at: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(session));
    return { session };
  }
  return { error: 'Неверный email или пароль' };
}

export function mockSignOut() {
  localStorage.removeItem(KEY);
}

export function mockGetSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}
