// data-role: только для JS (поиск элементов в хуках), на стили не влияет
export const MESSAGE_BOX_ROLES = {
    LIST: 'message-list',
    GROUP: 'message-group',
    DATE: 'message-date',
};

// CSS-классы состояний: только для стилей. JS их переключает, но элементы по ним не ищет
export const MESSAGE_BOX_STATE_CLASSES = {
    DATE_STUCK: 'is-stuck',
    LIST_SCROLLING: 'is-scrolling',
};

// Плашка считается залипшей, если она сдвинута sticky относительно верха своей группы больше этого значения (px)
export const STUCK_DATE_SHIFT_THRESHOLD_PX = 0.5;

// Через сколько миллисекунд без прокрутки залипшие плашки прячутся
export const SCROLL_HIDE_DELAY_MS = 2000;
