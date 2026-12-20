import { usePageTitle } from '../hooks/usePageTitle';

export function AboutPage() {
    usePageTitle('О проекте');

    return (
        <article className="page-card about-card" aria-labelledby="about-title">
            <p className="page-eyebrow">О проекте</p>
            <h1 id="about-title">Одна форма – три реализации</h1>
            <p className="auth-lead">
                AuthForm – учебный проект по курсу «Разработка на JS». Это одна и та же форма
                авторизации, собранная тремя способами: от нативного HTML до React с менеджером
                состояния.
            </p>

            <section className="about-section" aria-labelledby="about-stages-title">
                <h2 id="about-stages-title">Этапы</h2>
                <div className="about-grid">
                    <article className="about-stage">
                        <h3>Native</h3>
                        <p>HTML, CSS и JavaScript без сборщика, линтера и сторонних библиотек.</p>
                    </article>
                    <article className="about-stage">
                        <h3>With infrastructure</h3>
                        <p>
                            TypeScript, Vite, ESLint, Prettier и Vitest – те же файлы, но с
                            проверкой типов, форматированием и автотестами.
                        </p>
                    </article>
                    <article className="about-stage">
                        <h3>Framework</h3>
                        <p>
                            React, React Router с HashRouter, Zustand, имитация API и тесты
                            компонентов через Testing Library.
                        </p>
                    </article>
                </div>
            </section>

            <section className="about-section" aria-labelledby="about-style-title">
                <h2 id="about-style-title">Подход</h2>
                <p>
                    Интерфейс оформлен в стиле neobrutalism и выглядит одинаково на всех трёх этапах
                    – меняется только способ реализации. Сессия хранит лишь e-mail и время входа, а
                    пароль не сохраняется.
                </p>
                <p>
                    Это демонстрационный проект: проверка пары логин-пароль и запросы входа
                    выполняются локально, без настоящего сервера.
                </p>
            </section>
        </article>
    );
}
