import {useEffect} from 'react';
import {
    MESSAGE_BOX_ROLES as ROLES,
    MESSAGE_BOX_STATE_CLASSES as STATE_CLASSES,
    SCROLL_HIDE_DELAY_MS,
    STUCK_DATE_SHIFT_THRESHOLD_PX,
} from '../../constants/message-box';

// Поиск элементов только по data-role, CSS-классы для этого не используются
const byRole = (role) => `[data-role="${role}"]`;

// Плашки дат как в Telegram: залипшая плашка видна только во время прокрутки и прячется
// через SCROLL_HIDE_DELAY_MS после её остановки; не залипшие плашки видны всегда.
// listRef — ref на прокручиваемый список, contentKey — данные, при смене которых подписка пересоздаётся.
export const useStuckDates = (listRef, contentKey) => {
    useEffect(() => {
        const list = listRef.current;
        if (!list) {
            return;
        }

        let hideTimer = null;

        // Плашка залипла, если она сдвинута sticky относительно верха своей группы
        const updateStuckDates = () => {
            list.querySelectorAll(byRole(ROLES.GROUP)).forEach((group) => {
                const date = group.querySelector(byRole(ROLES.DATE));
                if (!date) {
                    return;
                }

                const shift = date.getBoundingClientRect().top - group.getBoundingClientRect().top;
                date.classList.toggle(STATE_CLASSES.DATE_STUCK, shift > STUCK_DATE_SHIFT_THRESHOLD_PX);
            });
        };

        const onScroll = () => {
            updateStuckDates();

            list.classList.add(STATE_CLASSES.LIST_SCROLLING);
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => list.classList.remove(STATE_CLASSES.LIST_SCROLLING), SCROLL_HIDE_DELAY_MS);
        };

        updateStuckDates();
        list.addEventListener('scroll', onScroll, {passive: true});

        return () => {
            list.removeEventListener('scroll', onScroll);
            clearTimeout(hideTimer);
        };
    }, [listRef, contentKey]);
};
