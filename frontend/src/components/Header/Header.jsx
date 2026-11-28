import {Link, useLocation, useNavigate} from 'react-router';
import styles from './styles.module.scss';
import {useContext} from 'react';
import {AuthContext} from '../../context/AuthContext';
import {ChatContext} from '../../context/ChatContext';
import {postRequest} from '../../utils/post-request';
import {API_URL} from '../../config';
import {Avatar} from '../Avatar/Avatar';

export const Header = () => {
    const {userData, setUserData} = useContext(AuthContext);
    const {currentChat, setCurrentChat, setChatsList, setMessagesList, setMessagesWarning} = useContext(ChatContext);
    const navigate = useNavigate();
    const {pathname} = useLocation();
    const isProfilePage = pathname === '/profile';

    return (
        <header className={styles.header}>
            <div className={styles['header__project-name']}>React Chat</div>
            {(currentChat || isProfilePage) && (
                <button
                    type='button'
                    className={styles.header__back}
                    // Чат открыт по адресу /chat/:id, поэтому возврат — это переход на главную
                    onClick={() => navigate('/')}
                >
                    ←
                </button>
            )}
            {currentChat && (
                // Открыт чат — показываем собеседника. Свой профиль (имя и аватар) — на странице профиля.
                <div className={styles['header__user-name']}>
                    <Avatar
                        name={currentChat.companionName}
                        userId={currentChat.companionId}
                        src={currentChat.companionAvatar ? `${API_URL}${currentChat.companionAvatar}` : null}
                        size={32}
                    />
                    <span>{currentChat.companionName}</span>
                </div>
            )}

            <div className={styles.header__actions}>
                {userData && (
                    <button
                        type='button'
                        className={styles.header__settings}
                        aria-label='Настройки профиля'
                        title='Настройки профиля'
                        onClick={() => navigate('/profile')}
                    >
                        ⚙
                    </button>
                )}
                <nav className={styles.header__nav}>
                    {!userData && <Link to='/register'>Регистрация</Link>}
                    {!userData && <Link to='/login'>Вход</Link>}
                    {userData && <Link to='/' onClick={() => {
                        // Сессия удаляется на сервере, cookie очищается им же.
                        postRequest({url: 'users/logout', data: {}});
                        setUserData(null);
                        setChatsList(null);
                        setCurrentChat(null);
                        setMessagesList(null);
                        setMessagesWarning(null);
                    }}>Выход</Link>}
                </nav>
            </div>
        </header>
    );
};
