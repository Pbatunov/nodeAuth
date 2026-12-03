// Системные уведомления браузера о новых сообщениях.
// Работают только пока вкладка открыта (и только по HTTPS или localhost).

const isSupported = () => typeof window !== 'undefined' && 'Notification' in window;

// Запрашиваем разрешение один раз. Некоторые браузеры требуют действия пользователя,
// тогда запрос просто не покажется, и это не ошибка.
export const requestNotificationPermission = async () => {
    if (!isSupported() || Notification.permission !== 'default') {
        return;
    }

    try {
        await Notification.requestPermission();
    } catch {
        // Браузер не поддерживает промис-вариант или запрос заблокирован.
    }
};

// Показываем уведомление, если разрешение есть и пользователь сейчас не смотрит на этот чат.
export const showMessageNotification = ({title, body, tag, onClick}) => {
    if (!isSupported() || Notification.permission !== 'granted') {
        return;
    }

    try {
        const notification = new Notification(title, {
            body,
            tag, // одинаковый tag заменяет предыдущее уведомление того же чата
            icon: '/favicon.svg',
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
            onClick?.();
        };
    } catch {
        // Некоторые мобильные браузеры создают уведомление только через ServiceWorker.
    }
};
