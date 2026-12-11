# ЛР №3 — Задача Коші: Ейлер, Хойн, РК4 (варіант 19)
![tests](../../actions/workflows/ci.yml/badge.svg)

Олексій Станіслав Віталійович. Варіант 19: y′ = √y, y(0) = 1, x ∈ [0; 2], точний розв'язок y = (1 + x/2)².

## Запуск
- `npx serve .` (або Live Server) → `index.html`.
- Тести: `npm test` (Node ≥ 18). CI: `.github/workflows/ci.yml` запускає тести при кожному push.
- Дані для звіту: `npm run bench`.

## Архітектура (патерн Strategy)
`js/methods.js` — абстрактна стратегія `Method` та `Euler`, `Heun`, `RK4`; реєстр `METHODS`.
`js/solver.js` — контекст `solve()`, похибки, CSV, безпечний парсер f(x, y).
`js/problems.js` — варіант, тест стійкості, Лотка–Вольтерра. `js/chart.js` — графіки з автомасштабом. `js/main.js` — UI та анімація (k₁…k₄).
Новий метод = новий клас + рядок у `METHODS`; UI й `solve()` не змінюються.
