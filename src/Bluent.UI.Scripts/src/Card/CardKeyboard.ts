let initialized = false;
let pressedCard: HTMLElement | null = null;

function getCard(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof Element))
        return null;

    return target.closest<HTMLElement>('[data-bui-card-interaction]');
}

function onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey)
        return;

    const card = getCard(event.target);
    if (!card || card.getAttribute('aria-disabled') === 'true' || document.activeElement !== card)
        return;

    const kind = card.getAttribute('data-bui-card-interaction');

    if (kind === 'button' && event.key === 'Enter') {
        event.preventDefault();
        card.click();
        return;
    }

    if ((kind === 'button' || kind === 'checkbox') && event.key === ' ') {
        // Space activates on keyup. Prevent the browser's page-scroll behavior here.
        event.preventDefault();
        pressedCard = card;
    }
}

function onKeyUp(event: KeyboardEvent): void {
    if (event.key !== ' ')
        return;

    const pressed = pressedCard;
    pressedCard = null;

    if (!pressed || event.defaultPrevented || document.activeElement !== pressed)
        return;

    event.preventDefault();
    pressed.click();
}

function clearPressedCard(event: FocusEvent): void {
    if (pressedCard && event.target === pressedCard)
        pressedCard = null;
}

export function initializeCardKeyboard(): void {
    if (initialized)
        return;

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('focusout', clearPressedCard, true);
    window.addEventListener('blur', () => { pressedCard = null; });
    initialized = true;
}
