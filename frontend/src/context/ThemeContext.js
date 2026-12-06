import {createContext, useCallback, useLayoutEffect, useMemo, useState} from 'react';

export const ThemeContext = createContext();

const STORAGE_KEY = 'theme';
const DEFAULT_THEME = 'dark';

// Тема хранится в localStorage только как удобство для этого браузера.
// Недоступный localStorage (приватный режим, заблокированные данные сайта) не должен ломать приложение.
const readStoredTheme = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === 'light' || stored === 'dark' ? stored : DEFAULT_THEME;
    } catch {
        return DEFAULT_THEME;
    }
};

// Провайдер выставляет data-theme на <html>: от него зависят CSS-переменные из styles/themes.scss.
export const ThemeContextProvider = ({children}) => {
    const [theme, setTheme] = useState(readStoredTheme);

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Тема просто не сохранится между визитами
        }
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    }, []);

    const value = useMemo(() => ({theme, toggleTheme}), [theme, toggleTheme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};
