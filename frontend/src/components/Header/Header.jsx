import {useContext} from 'react';
import {Link, useLocation, useNavigate} from 'react-router';
import {AuthContext} from '../../context/AuthContext';
import {ChatContext} from '../../context/ChatContext';
import {postRequest} from '../../utils/post-request';
import {ReactComponent as ArrowLeftIcon} from './icons/arrow-left.svg';
import {ReactComponent as ChatLogoIcon} from './icons/chat-logo.svg';
import {ReactComponent as ChevronDownIcon} from './icons/chevron-down.svg';
import {ReactComponent as LogoutIcon} from './icons/logout.svg';
import {ReactComponent as SettingsIcon} from './icons/settings.svg';
import {ReactComponent as UserAvatarIcon} from './icons/user-avatar.svg';
import styles from './styles.module.scss';

export const Header = ({userName = '', avatarUrl = null}) => {
    const {userData, setUserData} = useContext(AuthContext);
    const {currentChat, setCurrentChat, setChatsList, setMessagesList, setMessagesWarning} = useContext(ChatContext);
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
                    <span className={styles['header__brand-text']}>P CHAT</span>
                </Link>
            </div>

            {userData ? (
                <div className={styles.header__end}>
                    <button type='button' className={styles.header__user} onClick={handleOpenProfile}>
                        <span className={styles.header__avatar}>
                            {avatarUrl ? (
                                <img src={avatarUrl} alt=''/>
                            ) : (
                                <UserAvatarIcon aria-hidden='true' focusable='false'/>
                            )}
                        </span>
                        <span className={styles['header__user-name']}>{userName}</span>
                    </button>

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
                </div>
            ) : (
                <nav className={styles.header__end} aria-label='Основная навигация'>
                    <Link to='/register' className={styles['header__guest-link']}>Регистрация</Link>
                    <Link to='/login' className={styles['header__guest-link']}>Вход</Link>
                </nav>
            )}
        </header>
    );
};
