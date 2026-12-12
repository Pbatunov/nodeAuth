// Группировка сообщений по дням для плашек-разделителей (как в Telegram).
//
// Сервер сохраняет createDate как московское время в виде «2026-1-5 9:03:07»
// (см. backend/Controllers/messages/main.js), поэтому день берём из начала строки,
// а не через new Date(): такой формат парсится не во всех браузерах.

const MOSCOW_TZ = 'Europe/Moscow';
const DATE_PREFIX = /^(\d{4})-(\d{1,2})-(\d{1,2})/;

const toDayKey = (year, month, day) => `${Number(year)}-${Number(month)}-${Number(day)}`;

// День сообщения в формате «год-месяц-день» без ведущих нулей, например «2026-1-5».
const getDayKeyFromCreateDate = (createDate) => {
    const match = DATE_PREFIX.exec(String(createDate ?? ''));

    return match ? toDayKey(match[1], match[2], match[3]) : null;
};

// Текущий день по московскому времени: так же, как сохраняются сообщения.
const getTodayDayKey = (now) => {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: MOSCOW_TZ,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
    }).formatToParts(now);

    const getPart = (type) => parts.find((part) => part.type === type)?.value;

    return toDayKey(getPart('year'), getPart('month'), getPart('day'));
};

// Вчерашний день в том же формате, что и toDayKey.
const getPreviousDayKey = (dayKey) => {
    const [year, month, day] = dayKey.split('-').map(Number);
    const previous = new Date(Date.UTC(year, month - 1, day - 1));

    return toDayKey(previous.getUTCFullYear(), previous.getUTCMonth() + 1, previous.getUTCDate());
};

// Подпись плашки: «Сегодня», «Вчера», дальше «11 декабря», а если год отличается от текущего — «11 декабря 2025».
const formatDayLabel = (dayKey, todayKey) => {
    if (dayKey === todayKey) {
        return 'Сегодня';
    }

    if (dayKey === getPreviousDayKey(todayKey)) {
        return 'Вчера';
    }

    const [year, month, day] = dayKey.split('-').map(Number);
    const currentYear = Number(todayKey.split('-')[0]);
    const showYear = year !== currentYear;

    const label = new Intl.DateTimeFormat('ru', {
        day: 'numeric',
        month: 'long',
        ...(showYear ? {year: 'numeric'} : {}),
        // Дата собрана в UTC, чтобы часовой пояс браузера не сдвигал день
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)));

    // В некоторых версиях Intl к году добавляется «г.», в Telegram его нет
    return label.replace(/\s*г\.$/, '');
};

// Группы сообщений одного дня: {key, label, messages}. label — подпись плашки.
// Сообщение без корректной даты попадает в текущую группу, плашки для него не будет.
export const groupMessagesByDay = (messages, now = new Date()) => {
    const todayKey = getTodayDayKey(now);
    const groups = [];
    let currentGroup = null;

    for (const message of messages) {
        const dayKey = getDayKeyFromCreateDate(message.createDate);

        if (!currentGroup || (dayKey && dayKey !== currentGroup.dayKey)) {
            currentGroup = {
                key: `day-${dayKey ?? groups.length}`,
                dayKey,
                label: dayKey ? formatDayLabel(dayKey, todayKey) : null,
                messages: [],
            };
            groups.push(currentGroup);
        }

        currentGroup.messages.push(message);
    }

    return groups;
};
