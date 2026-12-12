import './styles.scss';
import {useContext, useRef, useState, useEffect, useLayoutEffect} from 'react';
import {ChatContext} from '../../context/ChatContext';
import {AuthContext} from '../../context/AuthContext';
import {ReactComponent as SendIcon} from './images/send-icon.svg';
import {MessageItem} from '../MessageItem';
import {groupMessagesByDay} from '../../utils/message-date';
import {useStuckDates} from '../../hooks/useStuckDates';
import {MESSAGE_BOX_ROLES as ROLES} from '../../constants/message-box';

const EMOJIS = ['😀', '😂', '😍', '😎', '🥰', '😢', '😡', '👍', '👎', '🙏', '🔥', '🎉', '❤️', '😉', '🤔', '😴', '👋', '💯'];

export const MessageBox = () => {
    const [currentMessageText, setCurrentMessageText] = useState('');
    const [isEmojiPanelOpen, setIsEmojiPanelOpen] = useState(false);
    const {currentChat, createMessage, messagesList, messagesWarning} = useContext(ChatContext);
    const {userData} = useContext(AuthContext);
    const messagesListRef = useRef(null);
    const inputRef = useRef(null);
    const emojiPanelRef = useRef(null);
    const {id: senderId} = userData;

    useEffect(() => {
        if (messagesListRef?.current) {
            const listScrollHeight = messagesListRef.current.scrollHeight;
            messagesListRef.current.scrollTo(0, listScrollHeight);
        }
    });

    // Фокус на панели: при уходе фокуса за пределы формы панель закрывается (см. onBlur у формы)
    useEffect(() => {
        if (isEmojiPanelOpen) {
            emojiPanelRef.current?.focus();
        }
    }, [isEmojiPanelOpen]);

    // Авто-высота textarea: сбрасываем высоту и выставляем по scrollHeight (ограничение max-height — в CSS)
    useLayoutEffect(() => {
        const textarea = inputRef.current;
        if (!textarea) {
            return;
        }

        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
    }, [currentMessageText]);

    // Плашки дат: залипшая плашка прячется после прокрутки, см. useStuckDates
    useStuckDates(messagesListRef, messagesList);

    const sendMessage = (event) => {
        createMessage({
            event,
            chatId: currentChat.id,
            senderId,
            message: currentMessageText,
        });

        setCurrentMessageText('');
        setIsEmojiPanelOpen(false);
    };

    if (!messagesList && !messagesWarning) {
        return null;
    }

    const groupedMessages = messagesList?.length ? groupMessagesByDay(messagesList) : [];

    return (
        <div className={`message-box ${currentChat ? 'message-box--open' : ''}`}>
            <div className='message-box__list' data-role={ROLES.LIST} ref={messagesListRef}>
                {!messagesList?.length ?
                    <div className='message-box__warning'>{messagesWarning}</div> :
                    groupedMessages.map((group) => (
                        // Плашка залипает внутри своей группы: при прокрутке её сменяет плашка следующего дня
                        <div key={group.key} className='message-box__group' data-role={ROLES.GROUP}>
                            {group.label && <div className='message-box__date' data-role={ROLES.DATE}>{group.label}</div>}
                            {group.messages.map((item) => (
                                <MessageItem
                                    key={item.id}
                                    message={item.message}
                                    createDate={item.createDate}
                                    isOwn={item.senderId === userData.id}
                                />
                            ))}
                        </div>
                    ))}
            </div>

            <form
                className='message-box__input-wrapper'
                onBlur={(event) => {
                    // Фокус ушёл за пределы формы — закрываем панель смайлов
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setIsEmojiPanelOpen(false);
                    }
                }}
            >
                {isEmojiPanelOpen &&
                    <div
                        ref={emojiPanelRef}
                        tabIndex={-1}
                        className='message-box__emoji-panel'
                        // preventDefault не даёт сбросить фокус при нажатии на панель (важно для Safari)
                        onMouseDown={(event) => event.preventDefault()}
                    >
                        {EMOJIS.map((emoji) => (
                            <button
                                key={emoji}
                                type='button'
                                className='message-box__emoji'
                                onClick={() => {
                                    setCurrentMessageText((prev) => prev + emoji);
                                    inputRef.current.focus();
                                }}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                }

                <textarea
                    ref={inputRef}
                    rows={1}
                    id='text'
                    className='message-box__input'
                    autoComplete='off'
                    value={currentMessageText}
                    placeholder={'Введите сообщение'}
                    onChange={(event) => {

                        const {value} = event.target;
                        setCurrentMessageText(value);
                    }}
                    // Enter — отправка, Shift+Enter — перенос строки; во время ввода IME Enter не отправляет
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                            event.preventDefault();
                            sendMessage(event);
                        }
                    }}
                />

                <button
                    type='button'
                    className='message-box__emoji-toggle'
                    aria-label='Смайлы'
                    aria-expanded={isEmojiPanelOpen}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setIsEmojiPanelOpen((isOpen) => !isOpen)}
                >
                    😊
                </button>

                <button
                    type='submit'
                    className='message-box__send'
                    onClick={sendMessage}
                >
                    <SendIcon/>
                </button>
            </form>
        </div>
    );
};
