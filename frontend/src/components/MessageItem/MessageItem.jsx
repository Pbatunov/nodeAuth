import './styles.scss';

// Ссылки: http(s):// или www. Знаки препинания в конце ссылку не продолжают.
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const TRAILING_PUNCTUATION = /[.,!?;:)\]]+$/;

// Превращает текст в набор узлов: ссылки становятся <a>, остальное — обычным текстом.
// Текст не вставляется как HTML, поэтому разметка из сообщения не выполняется.
const renderWithLinks = (text) => {
    const nodes = [];
    let lastIndex = 0;

    for (const match of text.matchAll(URL_REGEX)) {
        const url = match[0].replace(TRAILING_PUNCTUATION, '');
        const start = match.index;

        if (start > lastIndex) {
            nodes.push(text.slice(lastIndex, start));
        }

        const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
        nodes.push(
            <a key={start} href={href} target='_blank' rel='noopener noreferrer'>
                {url}
            </a>
        );
        lastIndex = start + url.length;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes;
};

// Время сообщения: 14:05.
const formatDate = (date) => {
    if (!date) {
        return '';
    }

    return new Intl.DateTimeFormat('ru', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
};

export const MessageItem = ({message, createDate, isOwn}) => (
    <div className={`message-item ${isOwn ? 'message-item--own' : ''}`}>
        <div className='message-item__text'>{renderWithLinks(String(message ?? ''))}</div>
        <div className='message-item__meta'>
            <time className='message-item__time'>{formatDate(createDate)}</time>
        </div>
    </div>
);
