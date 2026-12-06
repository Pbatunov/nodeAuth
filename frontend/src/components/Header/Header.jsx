import {useContext} from 'react';
import {Link, useLocation, useNavigate} from 'react-router';
import {AuthContext} from '../../context/AuthContext';
import {ChatContext} from '../../context/ChatContext';
import {ThemeContext} from '../../context/ThemeContext';
import {postRequest} from '../../utils/post-request';
import {API_URL} from '../../config';
import {Avatar} from '../Avatar/Avatar';
import {ReactComponent as ArrowLeftIcon} from './icons/arrow-left.svg';
import {ReactComponent as ChatLogoIcon} from './icons/chat-logo.svg';
import {ReactComponent as LogoutIcon} from './icons/logout.svg';
import {ReactComponent as SettingsIcon} from './icons/settings.svg';
import {ReactComponent as ThemeSunIcon} from './icons/theme-sun.svg';
import {ReactComponent as ThemeMoonIcon} from './icons/theme-moon.svg';
import styles from './styles.module.scss';

export const Header = () => {
    const {userData, setUserData} = useContext(AuthContext);
    const {currentChat, setCurrentChat, setChatsList, setMessagesList, setMessagesWarning} = useContext(ChatContext);
    const {theme, toggleTheme} = useContext(ThemeContext);
    const navigate = useNavigate();
    const {pathname} = useLocation();

    // Кнопка «Назад» нужна в открытом чате и на странице профиля.
    const isProfilePage = pathname === '/profile';
    const showBack = Boolean(currentChat) || isProfilePage;
    // На десктопе «Назад» есть только на профиле: список чатов и открытый чат видны и так.
    // На мобильной версии в чате и на профиле она показывается.
    const backClass = isProfilePage
        ? styles.header__back
        : `${styles.header__back} ${styles['header__back--mobile-only']}`;
    const dividerClass = isProfilePage
        ? styles.header__divider
        : `${styles.header__divider} ${styles['header__divider--mobile-only']}`;

    // Чат открыт по адресу /chat/:id, поэтому возврат — это переход на главную.
    const handleBack = () => navigate('/');
    const handleOpenProfile = () => navigate('/profile');

    const handleLogout = () => {
        // Сессия удаляется на сервере, cookie очищается им же.
        postRequest({url: 'users/logout', data: {}});
        setUserData(null);
        setChatsList(null);
        setCurrentChat(null);
        setMessagesList(null);
        setMessagesWarning(null);
        navigate('/');
    };

    return (
        <header className={styles.header}>
            <div className={styles.header__start}>
                {showBack && (
                    <>
                        <button
                            type='button'
                            className={backClass}
                            onClick={handleBack}
                            aria-label='Назад'
                        >
                            <ArrowLeftIcon className={styles.header__icon} aria-hidden='true' focusable='false'/>
                            <span className={styles['header__back-text']}>Назад</span>
                        </button>
                        <span className={dividerClass} aria-hidden='true'/>
                    </>
                )}

                <Link to='/' className={styles.header__brand}>
                    <ChatLogoIcon className={styles.header__logo} aria-hidden='true' focusable='false'/>
                    <span className={styles['header__brand-text']}>P-TALK</span>
                </Link>
            </div>

            <div className={styles.header__end}>
                {userData && currentChat && (
                    // Открыт чат — показываем собеседника. Свой профиль в шапке не выводится.
                    <>
                        <div className={styles.header__companion}>
                            <Avatar
                                name={currentChat.companionName}
                                userId={currentChat.companionId}
                                src={currentChat.companionAvatar ? `${API_URL}${currentChat.companionAvatar}` : null}
                                size={40}
                            />
                            <span className={styles['header__companion-name']}>{currentChat.companionName}</span>
                        </div>

                        <span className={styles.header__divider} aria-hidden='true'/>
                    </>
                )}

                <button
                    type='button'
                    className={styles.header__theme}
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                    title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
                >
                    {theme === 'dark'
                        ? <ThemeSunIcon className={styles.header__icon} aria-hidden='true' focusable='false'/>
                        : <ThemeMoonIcon className={styles.header__icon} aria-hidden='true' focusable='false'/>}
                </button>

                {userData ? (
                    <>
                        <span className={styles.header__divider} aria-hidden='true'/>

                        <button
                            type='button'
                            className={styles.header__settings}
                            onClick={handleOpenProfile}
                            aria-label='Настройки профиля'
                            title='Настройки профиля'
                        >
                            <SettingsIcon className={styles.header__icon} aria-hidden='true' focusable='false'/>
                        </button>

                        <span className={styles.header__divider} aria-hidden='true'/>

                        <button
                            type='button'
                            className={styles.header__logout}
                            onClick={handleLogout}
                            aria-label='Выход'
                        >
                            <LogoutIcon className={styles.header__icon} aria-hidden='true' focusable='false'/>
                            <span className={styles['header__logout-text']}>Выход</span>
                        </button>
                    </>
                ) : (
                    <nav className={styles.header__nav} aria-label='Основная навигация'>
                        <Link to='/register' className={styles['header__guest-link']}>Регистрация</Link>
                        <Link to='/login' className={styles['header__guest-link']}>Вход</Link>
                    </nav>
                )}
            </div>
        </header>
    );
};
