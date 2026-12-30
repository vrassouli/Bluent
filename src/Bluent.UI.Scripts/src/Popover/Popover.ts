import { flip, shift, offset, arrow, size, computePosition, autoUpdate, type Middleware } from '@floating-ui/dom';
import { PopoverSettings } from './PopoverSettings';
export class Popover {
    private _dotNetRef: any;
    // Geometry resources belong to each surface, never to the singleton
    // Popover JS object hosting potentially many independent overlays.
    private readonly _triggerResizeObservers = new Map<string, ResizeObserver>();
    private readonly _surfaceResizeObservers = new Map<string, ResizeObserver>();
    private readonly _surfaceMutationObservers = new Map<string, MutationObserver>();
    private readonly _autoUpdates = new Map<string, () => void>();
    private readonly _positionRequests = new Map<string, number>();
    private readonly _positionTasks = new Map<string, Promise<boolean>>();
    private readonly _positionedRequests = new Map<string, number>();
    private _positionRequestSequence = 0;
    private readonly _tooltipPlacementClasses = [
        'top', 'top-start', 'top-end',
        'right', 'right-start', 'right-end',
        'bottom', 'bottom-start', 'bottom-end',
        'left', 'left-start', 'left-end',
    ];
    private _surfaceDirectionObserver: MutationObserver | null = null;
    private _menuContextObserver: MutationObserver | null = null;
    private readonly _menuSurfaceLanguages = new Map<string, {
        surface: HTMLElement;
        original: string | null;
        inherited: string | null;
    }>();
    // Non-modal popovers use Escape to dismiss only the most recently opened
    // surface. Only Escape returns focus to its trigger; an outside click does not.
    private readonly _openSurfaces: PopoverSettings[] = [];
    // A closing KeepSurface can retain its CSS show class through transitionend.
    // Track logical close separately so rebinds do not resurrect aria-expanded.
    private readonly _closingSurfaces = new Set<string>();
    // Defer JS-to-.NET hide acknowledgements until the current DOM event dispatch completes.
    // A trigger can be removed by a Blazor click while WebAssembly still owns the heap.
    private readonly _pendingHideInterop = new Map<string, number>();
    private _hideInteropSequence = 0;
    private readonly _triggerHandlers = new Map<string, Array<{
        target: EventTarget; event: string; listener: EventListener; capture?: boolean;
    }>>();
    private readonly _virtualReferences = new Map<string, { x: number; y: number; contextElement: HTMLElement }>();
    private readonly _contextMenuFocusTargets = new Map<string, HTMLElement | null>();
    // Preserve caller-authored disclosure ARIA on native targets. Bluent Button
    // explicitly opts into Popover ownership through its private managed marker.
    private readonly _contextMenuTargetDisclosureOwnership = new WeakMap<HTMLElement, boolean>();
    private readonly _contextMenuSuppressClicks = new Map<string, { pointerId: number; target: Node | null; until: number }>();
    private readonly _contextMenuLastOpens = new Map<string, { x: number; y: number; at: number; source: 'native' | 'touch' | 'keyboard' }>();
    private readonly _contextMenuLongPresses = new Map<string, {
        pointerId: number; x: number; y: number; target: EventTarget | null; timer: number; opened?: boolean;
    }>();
    // Managed click triggers and ContextMenu wrappers own disclosure ARIA.
    // Hover/focus Tooltip triggers and caller-authored native ARIA remain untouched.
    private readonly _managedTriggerAria = new Map<string, {
        settings: PopoverSettings;
        trigger: Element;
        expanded: boolean;
        controls: boolean;
        persistentControls: boolean;
    }>();
    // InteractiveServer may reconcile a managed trigger after Popover has
    // updated its live disclosure state. Observe only owned aria-expanded
    // changes and Blazor child replacement while managed disclosures exist.
    private _managedTriggerAriaObserver: MutationObserver | null = null;
    private _lastPointerMoveTarget: EventTarget | null = null;
    private _lastPointerMovePosition: { x: number; y: number } | null = null;
    private readonly _documentPointerEnter = (event: PointerEvent): void => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen')
            return;

        // pointerenter precedes pointermove for the same physical movement.
        // Accept its target only when the coordinates changed since the last
        // real pointermove; scroll/layout-only enter events keep the same point.
        const previous = this._lastPointerMovePosition;
        if (!previous || previous.x !== event.clientX || previous.y !== event.clientY)
            this._lastPointerMoveTarget = event.target;
    };
    private readonly _documentPointerMove = (event: PointerEvent): void => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
            this._lastPointerMoveTarget = event.target;
            this._lastPointerMovePosition = { x: event.clientX, y: event.clientY };
        }
    };
    private syncManagedTriggerAriaObserver(): void {
        let hasManagedDisclosure = false;
        this._managedTriggerAria.forEach(entry => {
            if (entry.expanded)
                hasManagedDisclosure = true;
        });

        if (!hasManagedDisclosure || this._disposed) {
            this._managedTriggerAriaObserver?.disconnect();
            this._managedTriggerAriaObserver = null;
            return;
        }

        if (!this._managedTriggerAriaObserver && document.documentElement) {
            this._managedTriggerAriaObserver = new MutationObserver(mutations => {
                if (mutations.some(mutation => this.isManagedTriggerMutation(mutation)))
                    this.reconcileManagedTriggerAria();
            });
            this._managedTriggerAriaObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['aria-expanded', 'aria-haspopup', 'aria-controls'],
                childList: true,
                subtree: true
            });
        }
    }

    private mutationNodesContain(nodes: NodeList, target: Element | null): boolean {
        if (!target)
            return false;

        for (let index = 0; index < nodes.length; index++) {
            const node = nodes[index];
            if (node === target || (node instanceof Element && node.contains(target)))
                return true;
        }
        return false;
    }

    private isManagedTriggerMutation(mutation: MutationRecord): boolean {
        let matchesManagedTrigger = false;
        this._managedTriggerAria.forEach(entry => {
            if (matchesManagedTrigger || !entry.expanded)
                return;

            if (mutation.type === 'attributes') {
                const target = mutation.target as Element;
                matchesManagedTrigger = target === entry.trigger || target.id === entry.settings.triggerId ||
                    (entry.settings.isContextMenu === true && entry.trigger.contains(target) &&
                        ['aria-expanded', 'aria-haspopup', 'aria-controls'].includes(mutation.attributeName || ''));
                return;
            }

            const current = this.getTrigger(entry.settings) as HTMLElement | null;
            matchesManagedTrigger = this.mutationNodesContain(mutation.removedNodes, entry.trigger as Element) ||
                this.mutationNodesContain(mutation.addedNodes, current) ||
                (entry.settings.isContextMenu === true && entry.trigger.contains(mutation.target as Node));
        });
        return matchesManagedTrigger;
    }

    private reconcileManagedTriggerAria(): void {
        if (this._disposed)
            return;

        this._managedTriggerAria.forEach((entry, triggerId) => {
            if (!entry.expanded)
                return;

            const trigger = this.getTrigger(entry.settings) as HTMLElement | null;
            if (!trigger)
                return;

            if (entry.trigger !== trigger)
                entry.trigger = trigger;

            const isOpen = this._openSurfaces.some(open => open.triggerId === triggerId) &&
                !this._closingSurfaces.has(triggerId);
            const expected = isOpen ? 'true' : 'false';
            if (trigger.getAttribute('aria-expanded') !== expected)
                trigger.setAttribute('aria-expanded', expected);
            this.syncContextMenuDescendantDisclosure(entry.settings, trigger, isOpen);
        });
    }

    // #418's opt-in flag is not yet declared in the #420 branch's public
    // PopoverSettings type. This private, read-only compatibility guard
    // preserves the current #420 contract until the foundation lands.
    private isOptInDisclosure(settings: PopoverSettings): boolean {
        return (settings as PopoverSettings & { accessibleTriggerState?: boolean }).accessibleTriggerState === true;
    }
    private isLabelInfoTrigger(trigger: Element | null): boolean {
        return trigger?.getAttribute('data-bui-label-info-trigger') === 'true';
    }
    private bindDisclosure(settings: PopoverSettings, trigger: Element): void {
        // Bluent Button and nested MenuItem triggers own their generated menu ARIA,
        // including keyboard-opened submenus whose pointer trigger is hover-only.
        const componentOwnsDisclosureState = trigger.getAttribute('data-bui-managed-menu-trigger') === 'true';
        const labelInfoTrigger = this.isLabelInfoTrigger(trigger);
        if (!this.isOptInDisclosure(settings) && !settings.triggerEvents?.includes('click') && !componentOwnsDisclosureState && !labelInfoTrigger)
            return;
        const expanded = componentOwnsDisclosureState || labelInfoTrigger || !trigger.hasAttribute('aria-expanded');
        const controls = componentOwnsDisclosureState || labelInfoTrigger || !trigger.hasAttribute('aria-controls');
        // The logical registry is authoritative once a surface is open. During
        // the short opening sequence the CSS show class can precede registry
        // insertion, so retain it only when the surface is not marked closing.
        // A KeepSurface closing transition may keep show briefly after hideSurface
        // has removed it from the registry; that must not resurrect disclosure.
        const initiallyVisible = this._openSurfaces.some(open => open.triggerId === settings.triggerId) ||
            (this.getSurface(settings)?.classList.contains('show') === true &&
                !this._closingSurfaces.has(settings.triggerId));
        if (expanded)
            trigger.setAttribute('aria-expanded', initiallyVisible ? 'true' : 'false');
        // Explicit #418 opt-in with mounted KeepSurface retains its IDREF
        // when collapsed. Ordinary #420 click disclosures expose controls
        // only while open, so no stale reference is left in the DOM.
        const persistentControls = this.isOptInDisclosure(settings) || componentOwnsDisclosureState || labelInfoTrigger;
        if (controls && persistentControls)
            trigger.setAttribute('aria-controls', settings.triggerId + '_surface');
        this._managedTriggerAria.set(settings.triggerId, { settings, trigger, expanded, controls, persistentControls });
        this.syncContextMenuDescendantDisclosure(settings, trigger, initiallyVisible);
        this.syncManagedTriggerAriaObserver();
    }
    private syncContextMenuDescendantDisclosure(settings: PopoverSettings, trigger: Element, visible: boolean): void {
        if (!settings.isContextMenu)
            return;

        const surfaceId = settings.triggerId + '_surface';
        // ContextMenu ChildContent may be a Bluent Button or a native HTML
        // control. Every eligible focusable descendant can invoke the same
        // contextual surface, so expose its disclosure state on the actual
        // keyboard target rather than only on the display:contents host.
        // Native form controls, contenteditable regions and explicit ignore areas
        // retain browser-owned context menus and must not be advertised here.
        trigger.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        ).forEach(target => {
            if (this.isContextMenuIgnored(target))
                return;
            const isBluentManaged = target.getAttribute('data-bui-managed-menu-trigger') === 'true';
            let ownsDisclosure = this._contextMenuTargetDisclosureOwnership.get(target);
            if (ownsDisclosure === undefined) {
                ownsDisclosure = isBluentManaged ||
                    (!target.hasAttribute('aria-haspopup') && !target.hasAttribute('aria-expanded') && !target.hasAttribute('aria-controls'));
                this._contextMenuTargetDisclosureOwnership.set(target, ownsDisclosure);
            }
            if (!ownsDisclosure)
                return;

            const expanded = visible ? 'true' : 'false';
            if (target.getAttribute('aria-haspopup') !== 'menu')
                target.setAttribute('aria-haspopup', 'menu');
            if (target.getAttribute('aria-expanded') !== expanded)
                target.setAttribute('aria-expanded', expanded);
            if (target.getAttribute('aria-controls') !== surfaceId)
                target.setAttribute('aria-controls', surfaceId);
        });
    }
    private setDisclosureExpanded(settings: PopoverSettings, visible: boolean): void {
        const entry = this._managedTriggerAria.get(settings.triggerId);
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        if (!entry || !trigger)
            return;

        // Blazor Server may replace the trigger element while keeping the same
        // component ID (for example during a render caused by focus or surface
        // dismissal). The managed ARIA record must follow the current DOM node;
        // otherwise Escape can hide the surface but leave aria-expanded=true on
        // the replacement trigger because the previous reference is detached.
        if (entry.trigger !== trigger)
            entry.trigger = trigger;

        if (entry.expanded)
            trigger.setAttribute('aria-expanded', visible ? 'true' : 'false');
        if (entry.controls) {
            if (visible || entry.persistentControls)
                trigger.setAttribute('aria-controls', settings.triggerId + '_surface');
            else if (trigger.getAttribute('aria-controls') === settings.triggerId + '_surface')
                trigger.removeAttribute('aria-controls');
        }
        this.syncContextMenuDescendantDisclosure(settings, trigger, visible);
    }

    private readonly _tooltipDescriptions = new Map<string, { trigger: HTMLElement; original: string | null }>();
    private readonly _tooltipSurfaceHandlers = new Map<string, { surface: HTMLElement; enter: EventListener; leave: EventListener }>();
    private readonly _pendingTooltipHides = new Map<string, number>();
    private readonly _menuTypeahead = new Map<HTMLElement, { value: string; timer: number }>();
    private readonly _onDocumentFocusIn = (event: FocusEvent): void => {
        const target = event.target as Element | null;
        const targetMenu = target?.closest('[role="menu"]') as HTMLElement | null;
        this._menuTypeahead.forEach((_entry, menu) => {
            if (targetMenu !== menu)
                this.resetMenuTypeahead(menu);
        });
    };
    private readonly _onDocumentCompositionStart = (event: CompositionEvent): void => {
        const target = event.target as HTMLElement | null;
        const menu = target?.closest('[role="menu"]') as HTMLElement | null;
        this.resetMenuTypeahead(menu ?? undefined);
    };
    private readonly _documentClickHandlers = new Map<string, EventListener>();
    // Label Info uses the shared Popover owner to dismiss when focus leaves its surface.
    private readonly _focusLeaveHandlers = new Map<string, EventListener>();
    // CSS transitionend can be absent (0-duration/reduced motion) or arrive
    // after a new Show. Hide completions are owned/cancellable per surface.
    private readonly _pendingHides = new Map<string, {
        surface: HTMLElement; listener: EventListener; timer: number; opened?: boolean;
    }>();
    // Only the most recent dismissal may repair focus after its asynchronous
    // Blazor hide acknowledgement. A newer Popover can open and close before
    // an older acknowledgement/timer runs, leaving the stack empty again;
    // checking only _openSurfaces.length would let that stale callback steal
    // focus back to an older trigger.
    private readonly _restoreFocusAfterHide = new Map<string, number>();
    private _focusRestoreGeneration = 0;
    private _focusRestoreIntent: {
        triggerId: string;
        generation: number;
        userInteracted: boolean;
        cleanup: () => void;
    } | null = null;
    private _disposed = false;
    private readonly _onDocumentKeyDown = (event: KeyboardEvent): void => {
        if (event.isComposing) {
            const target = event.target as HTMLElement | null;
            const menu = target?.closest('[role="menu"]') as HTMLElement | null;
            this.resetMenuTypeahead(menu ?? undefined);
            return;
        }
        if (event.defaultPrevented || event.repeat)
            return;
        if (this.handleMenuKeyDown(event)) {
            // Menu interactions are handled before Blazor's component key
            // callbacks; stop propagation so the same key cannot trigger a
            // second open/close or schedule a competing render/focus update.
            event.stopPropagation();
            return;
        }
        if (event.key !== 'Escape')
            return;

        const current = this._openSurfaces[this._openSurfaces.length - 1];
        if (!current)
            return;

        const surface = this.getSurface(current);
        if (!surface?.classList.contains('show'))
            return;

        // When an opt-in Popover is hosted inside an owning Modal,
        // unrelated Escape events must reach that Modal. A focused
        // child trigger or its active surface still dismisses first.
        const trigger = this.getTrigger(current);
        if (this.isOptInDisclosure(current) || this.isLabelInfoTrigger(trigger)) {
            const target = event.target as Node | null;
            if (!target || !(trigger?.contains(target) || surface.contains(target)))
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (current.isTooltip)
            this.hideSurface(current);
        else
            this.hideSurface(current, true);
    };

    constructor(dotNetRef: any) {
        this._dotNetRef = dotNetRef;
        // A scroll can move a hover-triggered submenu underneath a stationary
        // pointer and synthesize mouseenter. Track real pointer movement so
        // keyboard scrolling does not accidentally open hover submenus.
        document.addEventListener('pointerenter', this._documentPointerEnter, true);
        document.addEventListener('pointermove', this._documentPointerMove, true);
    }

    setPopover(settings: PopoverSettings) {
        if (this._disposed)
            return;
        // Rebinding must not accumulate handlers on the same trigger across
        // Blazor redraws or reuse of an existing ID.
        this.cancelTooltipHide(settings.triggerId);
        this.unbindTooltipSurface(settings.triggerId);
        this.updateTooltipDescription(settings.triggerId, false);
        this.unbindTrigger(settings.triggerId);
        const trigger = this.getTrigger(settings);
        const handlers: Array<{ target: EventTarget; event: string; listener: EventListener; capture?: boolean }> = [];
        if (trigger) {
            this.bindDisclosure(settings, trigger);
            if (settings.triggerEvents) {
                settings.triggerEvents.forEach((triggerEvent) => {
                    const listener: EventListener = (event: Event) => {
                        // Button-managed menus are opened by the awaited Blazor callback.
                        // Handling the same click here would race that callback and reopen
                        // a menu after its command has already closed it.
                        if (trigger.getAttribute('aria-haspopup') === 'menu' && event.type === 'click')
                            return;
                        if (triggerEvent === 'mouseenter') {
                            const pointerTarget = this._lastPointerMoveTarget;
                            if (!(pointerTarget instanceof Node) ||
                                (pointerTarget !== trigger && !trigger.contains(pointerTarget)))
                                return;
                        }
                        this.cancelTooltipHide(settings.triggerId);
                        // The first click may arrive before a non-KeepSurface
                        // Blazor render has committed its portal DOM. Always use
                        // the complete show path: it requests the render when
                        // needed, waits for the surface, then applies visibility,
                        // positioning and disclosure state in one owner flow.
                        void this.showSurface(settings);
                    };
                    trigger.addEventListener(triggerEvent, listener);
                    handlers.push({ target: trigger, event: triggerEvent, listener });
                });
            }

            const keydown: EventListener = event => this.onTriggerKeyDown(settings, event as KeyboardEvent);
            trigger.addEventListener('keydown', keydown);
            handlers.push({ target: trigger, event: 'keydown', listener: keydown });

            if (settings.hideEvents) {
                settings.hideEvents.forEach((hideEvent) => {
                    const listener: EventListener = () => {
                        if (settings.isTooltip && hideEvent === 'mouseleave')
                            this.scheduleTooltipHide(settings);
                        else
                            this.hideSurface(settings);
                    };
                    trigger.addEventListener(hideEvent, listener);
                    handlers.push({ target: trigger, event: hideEvent, listener });
                });
            }
            if (settings.isContextMenu)
                this.bindContextMenuTrigger(settings, trigger as HTMLElement, handlers);

        }
        this._triggerHandlers.set(settings.triggerId, handlers);
    }

    private bindContextMenuTrigger(
        settings: PopoverSettings,
        trigger: HTMLElement,
        handlers: Array<{ target: EventTarget; event: string; listener: EventListener; capture?: boolean }>): void {
        const triggerId = settings.triggerId;
        const contextmenu: EventListener = rawEvent => {
            const event = rawEvent as MouseEvent;
            if (this.isContextMenuIgnored(event.target))
                return;

            event.preventDefault();
            const pendingTouch = this._contextMenuLongPresses.get(triggerId);
            if (pendingTouch) {
                this._contextMenuSuppressClicks.set(triggerId, {
                    pointerId: pendingTouch.pointerId,
                    target: pendingTouch.target instanceof Node ? pendingTouch.target : null,
                    until: Date.now() + 800
                });
            }
            this.cancelContextMenuLongPress(triggerId);
            const point = this.getContextMenuPoint(event, trigger);
            this.openContextMenu(settings, trigger, point.x, point.y, event.target, 'native');
        };
        trigger.addEventListener('contextmenu', contextmenu);
        handlers.push({ target: trigger, event: 'contextmenu', listener: contextmenu });

        const keydown: EventListener = rawEvent => {
            const event = rawEvent as KeyboardEvent;
            const contextMenuKey = event.key === 'ContextMenu' || event.key === 'Apps' ||
                event.code === 'ContextMenu' || event.code === 'Apps';
            const shiftF10 = event.key === 'F10' && event.shiftKey;
            if ((!contextMenuKey && !shiftF10) || event.defaultPrevented ||
                event.altKey || event.ctrlKey || event.metaKey || this.isContextMenuIgnored(event.target))
                return;

            event.preventDefault();
            const point = this.getContextMenuPoint({
                detail: 0,
                clientX: 0,
                clientY: 0,
                target: event.target
            } as MouseEvent, trigger);
            this.openContextMenu(settings, trigger, point.x, point.y, event.target, 'keyboard');
        };
        trigger.addEventListener('keydown', keydown, true);
        handlers.push({ target: trigger, event: 'keydown', listener: keydown, capture: true });

        const pointerdown: EventListener = rawEvent => {
            const event = rawEvent as PointerEvent;
            if (event.pointerType !== 'touch')
                return;

            if (!event.isPrimary) {
                this.cancelContextMenuLongPress(triggerId);
                return;
            }

            if (!(event.target instanceof Node) || !trigger.contains(event.target) ||
                this.isContextMenuIgnored(event.target))
                return;

            this.cancelContextMenuLongPress(triggerId);
            const timer = window.setTimeout(() => {
                const pending = this._contextMenuLongPresses.get(triggerId);
                if (!pending || pending.pointerId !== event.pointerId)
                    return;

                pending.timer = 0;
                pending.opened = true;
                this._contextMenuSuppressClicks.set(triggerId, {
                    pointerId: pending.pointerId,
                    target: pending.target instanceof Node ? pending.target : null,
                    until: Date.now() + 800
                });
                this.openContextMenu(settings, trigger, pending.x, pending.y, pending.target, 'touch');
            }, 550);

            this._contextMenuLongPresses.set(triggerId, {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                target: event.target,
                timer
            });
            trigger.classList.add('bui-context-menu-pending');
        };

        const pointermove: EventListener = rawEvent => {
            const event = rawEvent as PointerEvent;
            const pending = this._contextMenuLongPresses.get(triggerId);
            if (!pending || event.pointerType !== 'touch' || pending.opened)
                return;

            if (!event.isPrimary) {
                this.cancelContextMenuLongPress(triggerId);
                return;
            }
            if (event.pointerId !== pending.pointerId)
                return;

            const dx = event.clientX - pending.x;
            const dy = event.clientY - pending.y;
            if (dx * dx + dy * dy > 64)
                this.cancelContextMenuLongPress(triggerId);
        };

        const pointerup: EventListener = rawEvent => {
            const event = rawEvent as PointerEvent;
            const pending = this._contextMenuLongPresses.get(triggerId);
            if (pending && event.pointerId === pending.pointerId)
                this.cancelContextMenuLongPress(triggerId);
        };

        const click: EventListener = rawEvent => {
            const suppression = this._contextMenuSuppressClicks.get(triggerId);
            if (!suppression)
                return;
            if (Date.now() > suppression.until) {
                this._contextMenuSuppressClicks.delete(triggerId);
                return;
            }

            const event = rawEvent as MouseEvent;
            const target = event.target instanceof Node ? event.target : null;
            const sameTarget = !!target && !!suppression.target &&
                (target === suppression.target || suppression.target.contains(target));
            const pointerId = 'pointerId' in event ? (event as PointerEvent).pointerId : undefined;
            if (!sameTarget || (pointerId !== undefined && pointerId !== suppression.pointerId))
                return;

            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            this._contextMenuSuppressClicks.delete(triggerId);
        };
        trigger.addEventListener('click', click, true);
        handlers.push({ target: trigger, event: 'click', listener: click, capture: true });

        const cancel: EventListener = () => this.cancelContextMenuLongPress(triggerId);
        const addWindowHandler = (event: string, listener: EventListener, capture = true) => {
            window.addEventListener(event, listener, capture);
            handlers.push({ target: window, event, listener, capture });
        };

        addWindowHandler('pointerdown', pointerdown);
        addWindowHandler('pointermove', pointermove);
        addWindowHandler('pointerup', pointerup);
        addWindowHandler('pointercancel', pointerup);
        addWindowHandler('scroll', cancel);
        addWindowHandler('blur', cancel, false);
    }

    private isContextMenuIgnored(target: EventTarget | null): boolean {
        const element = target instanceof Element
            ? target
            : target instanceof Node ? target.parentElement : null;
        if (!element)
            return false;

        return element.closest(
            'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-bui-context-menu-ignore]') !== null;
    }

    private getContextMenuPoint(event: MouseEvent, trigger: HTMLElement): { x: number; y: number } {
        const keyboardInvocation = event.detail === 0 && event.clientX === 0 && event.clientY === 0;
        if (!keyboardInvocation)
            return { x: event.clientX, y: event.clientY };

        const target = event.target instanceof Element ? event.target : trigger;
        const rect = target.getBoundingClientRect();
        const rtl = window.getComputedStyle(trigger).direction === 'rtl';
        return { x: rtl ? rect.right : rect.left, y: rect.bottom };
    }

    private getContextMenuFocusTarget(trigger: HTMLElement, target: EventTarget | null): HTMLElement | null {
        const active = document.activeElement as HTMLElement | null;
        if (active && active !== document.body && active !== document.documentElement &&
            active.isConnected && trigger.contains(active))
            return active;

        const targetElement = target instanceof Element
            ? target.closest<HTMLElement>('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
            : null;
        return targetElement && trigger.contains(targetElement) ? targetElement : trigger;
    }

    private openContextMenu(
        settings: PopoverSettings,
        trigger: HTMLElement,
        x: number,
        y: number,
        target: EventTarget | null,
        source: 'native' | 'touch' | 'keyboard'): void {
        const now = Date.now();
        const previous = this._contextMenuLastOpens.get(settings.triggerId);
        if (previous && previous.source !== source && now - previous.at < 900) {
            const dx = previous.x - x;
            const dy = previous.y - y;
            if (dx * dx + dy * dy <= 1024)
                return;
        }

        this._contextMenuFocusTargets.set(
            settings.triggerId,
            this.getContextMenuFocusTarget(trigger, target));

        this._contextMenuLastOpens.set(settings.triggerId, { x, y, at: now, source });
        this._virtualReferences.set(settings.triggerId, { x, y, contextElement: trigger });

        this._openSurfaces
            .filter(open => open.isContextMenu && open.triggerId !== settings.triggerId)
            .forEach(open => this.hideSurface(open, false));

        void this.showSurface(settings);
    }

    private cancelContextMenuLongPress(triggerId: string): void {
        const pending = this._contextMenuLongPresses.get(triggerId);
        if (pending)
            window.clearTimeout(pending.timer);
        this._contextMenuLongPresses.delete(triggerId);
        document.getElementById(triggerId)?.classList.remove('bui-context-menu-pending');
    }
    private unbindTrigger(triggerId: string): void {
        this.cancelContextMenuLongPress(triggerId);
        const handlers = this._triggerHandlers.get(triggerId) || [];
        for (const { target, event, listener, capture } of handlers)
            target.removeEventListener(event, listener, capture ?? false);
        this._triggerHandlers.delete(triggerId);
        this.unbindFocusLeave(triggerId);
        this.updateTooltipDescription(triggerId, false);
        const managed = this._managedTriggerAria.get(triggerId);
        if (managed) {
            if (managed.expanded && ['true', 'false'].includes(
                managed.trigger.getAttribute('aria-expanded') || ''))
                managed.trigger.removeAttribute('aria-expanded');
            if (managed.controls &&
                managed.trigger.getAttribute('aria-controls') === triggerId + '_surface')
                managed.trigger.removeAttribute('aria-controls');
            this._managedTriggerAria.delete(triggerId);
            this.syncManagedTriggerAriaObserver();
        }
    }

    private installOutsideClick(settings: PopoverSettings): void {
        this.unbindOutsideClick(settings.triggerId);
        const listener: EventListener = (event: Event) =>
            this.onDocumentClicked(settings, event as PointerEvent);
        this._documentClickHandlers.set(settings.triggerId, listener);
        document.addEventListener('click', listener, { once: true });
    }

    private unbindOutsideClick(triggerId: string): void {
        const listener = this._documentClickHandlers.get(triggerId);
        if (listener)
            document.removeEventListener('click', listener);
        this._documentClickHandlers.delete(triggerId);
    }

    private installFocusLeave(settings: PopoverSettings): void {
        if (!this.isLabelInfoTrigger(this.getTrigger(settings)))
            return;

        this.unbindFocusLeave(settings.triggerId);
        const listener: EventListener = (rawEvent: Event) => {
            if (this._disposed)
                return;
            const event = rawEvent as FocusEvent;
            const surface = this.getSurface(settings);
            const previous = event.target as Node | null;
            const next = event.relatedTarget as Node | null;
            // Only react when focus leaves this surface. `relatedTarget` is
            // sometimes BODY (or null) when Tab exits the final focusable
            // descendant; focusin alone misses that browser transition.
            if (previous && surface?.contains(previous) && (!next || !surface.contains(next)))
                this.hideSurface(settings, false);
        };
        this._focusLeaveHandlers.set(settings.triggerId, listener);
        document.addEventListener('focusout', listener, true);
    }

    private unbindFocusLeave(triggerId: string): void {
        const listener = this._focusLeaveHandlers.get(triggerId);
        if (listener)
            document.removeEventListener('focusout', listener, true);
        this._focusLeaveHandlers.delete(triggerId);
    }

    private updateTooltipDescription(triggerId: string, visible: boolean): void {
        const trigger = document.getElementById(triggerId) as HTMLElement | null;
        if (visible) {
            if (!trigger) return;
            const existing = this._tooltipDescriptions.get(triggerId);
            if (existing && existing.trigger !== trigger) this.updateTooltipDescription(triggerId, false);
            if (!this._tooltipDescriptions.has(triggerId))
                this._tooltipDescriptions.set(triggerId, { trigger, original: trigger.getAttribute('aria-describedby') });
            const tokens = (trigger.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
            const surfaceId = triggerId + '_surface';
            if (!tokens.includes(surfaceId)) tokens.push(surfaceId);
            trigger.setAttribute('aria-describedby', tokens.join(' '));
            return;
        }
        const entry = this._tooltipDescriptions.get(triggerId);
        if (!entry) return;
        const surfaceId = triggerId + '_surface';
        const tokens = (entry.trigger.getAttribute('aria-describedby') || '').split(/\s+/).filter(token => token && token !== surfaceId);
        const originalTokens = (entry.original || '').split(/\s+/).filter(Boolean);
        for (const token of originalTokens) if (!tokens.includes(token)) tokens.push(token);
        if (tokens.length > 0) entry.trigger.setAttribute('aria-describedby', tokens.join(' '));
        else entry.trigger.removeAttribute('aria-describedby');
        this._tooltipDescriptions.delete(triggerId);
    }

    private cancelTooltipHide(triggerId: string): void {
        const timer = this._pendingTooltipHides.get(triggerId);
        if (timer !== undefined) {
            window.clearTimeout(timer);
            this._pendingTooltipHides.delete(triggerId);
        }
    }

    private scheduleTooltipHide(settings: PopoverSettings): void {
        this.cancelTooltipHide(settings.triggerId);
        const timer = window.setTimeout(() => {
            this._pendingTooltipHides.delete(settings.triggerId);
            if (this._disposed) return;
            const trigger = this.getTrigger(settings) as HTMLElement | null;
            const surface = this.getSurface(settings) as HTMLElement | null;
            if (trigger?.matches(':hover') || document.activeElement === trigger || surface?.matches(':hover')) return;
            this.hideSurface(settings);
        }, 120);
        this._pendingTooltipHides.set(settings.triggerId, timer);
    }

    private bindTooltipSurface(settings: PopoverSettings, surface: HTMLElement): void {
        if (!settings.isTooltip) return;
        const existing = this._tooltipSurfaceHandlers.get(settings.triggerId);
        if (existing?.surface === surface) return;
        this.unbindTooltipSurface(settings.triggerId);
        const enter: EventListener = () => this.cancelTooltipHide(settings.triggerId);
        const leave: EventListener = () => this.scheduleTooltipHide(settings);
        surface.addEventListener('mouseenter', enter);
        surface.addEventListener('mouseleave', leave);
        this._tooltipSurfaceHandlers.set(settings.triggerId, { surface, enter, leave });
    }

    private unbindTooltipSurface(triggerId: string): void {
        const handlers = this._tooltipSurfaceHandlers.get(triggerId);
        if (handlers) {
            handlers.surface.removeEventListener('mouseenter', handlers.enter);
            handlers.surface.removeEventListener('mouseleave', handlers.leave);
            this._tooltipSurfaceHandlers.delete(triggerId);
        }
        this.cancelTooltipHide(triggerId);
    }

    private focusLabelInfoSurface(settings: PopoverSettings): void {
        if (!this.isLabelInfoTrigger(this.getTrigger(settings)))
            return;

        window.requestAnimationFrame(() => {
            if (this._disposed)
                return;
            const surface = this.getSurface(settings) as HTMLElement | null;
            if (!surface?.classList.contains('show'))
                return;
            const focusTarget = surface.querySelector('[data-bui-label-info-surface]') as HTMLElement | null;
            focusTarget?.focus({ preventScroll: true });
        });
    }

    // A single Blazor child Popover may be destroyed while the shared
    // container and sibling surfaces remain alive. This is NOT dispose().
    public destroyPopover(triggerId: string): void {
        if (this._disposed)
            return;
        const surface = document.getElementById(triggerId + '_surface');
        const menu = surface?.querySelector('[role="menu"]') as HTMLElement | null;
        if (menu)
            this.resetMenuTypeahead(menu);
        this.restoreMenuSurfaceLanguage(triggerId);
        const index = this._openSurfaces.findIndex(x => x.triggerId === triggerId);
        if (index >= 0)
            this._openSurfaces.splice(index, 1);
        if (this._openSurfaces.length === 0)
            this.unbindDocumentMenuListeners();
        this.cancelPendingHide(triggerId);
        this.cancelPendingHideInterop(triggerId);
        this._restoreFocusAfterHide.delete(triggerId);
        if (this._focusRestoreIntent?.triggerId === triggerId)
            this.clearFocusRestoreIntent(this._focusRestoreIntent);
        this._closingSurfaces.delete(triggerId);
        this.unbindTooltipSurface(triggerId);
        this.updateTooltipDescription(triggerId, false);
        this.unbindOutsideClick(triggerId);
        this.unbindFocusLeave(triggerId);
        surface?.classList.remove('show');
        surface?.classList.add('hidden');
        this.cleanupGeometry(triggerId, true);
        this.unbindTrigger(triggerId);
        this._virtualReferences.delete(triggerId);
        this._contextMenuFocusTargets.delete(triggerId);
        this._contextMenuLastOpens.delete(triggerId);
        this._contextMenuSuppressClicks.delete(triggerId);
    }

    public dispose(): void {
        if (this._disposed)
            return;
        this._disposed = true;
        document.removeEventListener('pointerenter', this._documentPointerEnter, true);
        document.removeEventListener('pointermove', this._documentPointerMove, true);
        this._lastPointerMoveTarget = null;
        this._lastPointerMovePosition = null;
        for (const id of Array.from(this._triggerHandlers.keys()))
            this.unbindTrigger(id);
        for (const id of Array.from(this._tooltipSurfaceHandlers.keys()))
            this.unbindTooltipSurface(id);
        this._surfaceDirectionObserver?.disconnect();
        this._surfaceDirectionObserver = null;
        this._menuContextObserver?.disconnect();
        this._menuContextObserver = null;
        this._managedTriggerAriaObserver?.disconnect();
        this._managedTriggerAriaObserver = null;
        Array.from(this._menuSurfaceLanguages.keys()).forEach(id => this.restoreMenuSurfaceLanguage(id));
        this._pendingTooltipHides.forEach(timer => window.clearTimeout(timer));
        this._pendingTooltipHides.clear();
        for (const id of Array.from(this._documentClickHandlers.keys()))
            this.unbindOutsideClick(id);
        for (const id of Array.from(this._focusLeaveHandlers.keys()))
            this.unbindFocusLeave(id);
        this.unbindDocumentMenuListeners();
        this._pendingHides.forEach((_pending, id) => this.cancelPendingHide(id));
        this._pendingHideInterop.clear();
        this._restoreFocusAfterHide.clear();
        this.clearFocusRestoreIntent();
        this._openSurfaces.length = 0;
        this._closingSurfaces.clear();
        this._virtualReferences.clear();
        this._contextMenuFocusTargets.clear();
        this._contextMenuLastOpens.clear();
        this._contextMenuSuppressClicks.clear();
        this._contextMenuLongPresses.clear();
        this._menuTypeahead.forEach(entry => window.clearTimeout(entry.timer));
        this._menuTypeahead.clear();
        // The library intentionally compiles TypeScript to ES5, so avoid
        // spreading Map iterators (which requires downlevelIteration).
        const geometryIds = new Set<string>();
        this._triggerResizeObservers.forEach((_value, id) => geometryIds.add(id));
        this._surfaceResizeObservers.forEach((_value, id) => geometryIds.add(id));
        this._surfaceMutationObservers.forEach((_value, id) => geometryIds.add(id));
        this._autoUpdates.forEach((_value, id) => geometryIds.add(id));
        geometryIds.forEach(id => this.cleanupGeometry(id, true));
    }

    private clearFocusRestoreIntent(intent = this._focusRestoreIntent): void {
        if (!intent)
            return;
        intent.cleanup();
        if (this._focusRestoreIntent === intent)
            this._focusRestoreIntent = null;
    }

    private beginFocusRestoreIntent(settings: PopoverSettings, generation: number): void {
        this.clearFocusRestoreIntent();
        const intent = {
            triggerId: settings.triggerId,
            generation,
            userInteracted: false,
            cleanup: (): void => { }
        };
        const recordUserIntent = (event: Event): void => {
            // Only trusted input should cancel the repair. Programmatic events
            // and Blazor render focus changes must not be mistaken for a user
            // choosing to move focus elsewhere.
            if (!event.isTrusted)
                return;
            intent.userInteracted = true;
            intent.cleanup();
        };
        intent.cleanup = (): void => {
            window.removeEventListener('pointerdown', recordUserIntent, true);
            window.removeEventListener('keydown', recordUserIntent, true);
            window.removeEventListener('click', recordUserIntent, true);
        };
        // Window capture has already passed when the document Escape handler
        // creates this intent, so the dismissal key itself cannot cancel it.
        window.addEventListener('pointerdown', recordUserIntent, true);
        window.addEventListener('keydown', recordUserIntent, true);
        window.addEventListener('click', recordUserIntent, true);
        this._focusRestoreIntent = intent;
    }

    public async showSurface(settings: PopoverSettings) {
        if (this._disposed)
            return;

        // Any subsequent open supersedes a pending focus restoration from a
        // previous surface, even if this surface also closes before that
        // previous InteractiveServer acknowledgement completes.
        this.clearFocusRestoreIntent();
        this._focusRestoreGeneration++;
        this._restoreFocusAfterHide.clear();
        this._closingSurfaces.delete(settings.triggerId);
        this.cancelPendingHideInterop(settings.triggerId);
        // A closing animation or pointer-leave timer must never hide a reopened surface.
        this.cancelTooltipHide(settings.triggerId);
        this.cancelPendingHide(settings.triggerId);
        let surface = <HTMLElement>this.getSurface(settings);

        if (!surface) {
            await this.renderSurface(settings);
            surface = await this.waitForSurface(settings);
        }
        if (!surface)
            return;

        const directionTrigger = this.getTrigger(settings) as HTMLElement | null;
        if (directionTrigger) {
            this.syncSurfaceDirection(settings, surface);
            this.observeSurfaceDirectionChanges();
        }
        if (directionTrigger && surface.querySelector('[role="menu"]')) {
            // Menu surfaces are detached from their trigger's DOM ancestry.
            // Preserve the trigger's computed writing direction on the floating
            // surface so logical start/end placement remains correct in RTL.
            this.syncMenuSurfaceDirection(settings, surface);
            this.syncMenuSurfaceLanguage(settings, surface);
            this.observeMenuContextChanges();
        }

        if (settings.sameWidth) {
            const trigger = this.getTrigger(settings);

            if (trigger && !this._triggerResizeObservers.has(settings.triggerId)) {
                const observer = new ResizeObserver(() => this.setSurfaceWidth(trigger, surface));
                observer.observe(trigger);
                this._triggerResizeObservers.set(settings.triggerId, observer);
            }
            this.setSurfaceWidth(trigger, surface);
        }
        surface.classList.remove('hidden');
        if (settings.isTooltip) {
            this.updateTooltipDescription(settings.triggerId, true);
            this.bindTooltipSurface(settings, surface);
        }
        if (settings.isTooltip) {
            // Position against the trigger before revealing the directional entrance.
            let positioned = await this.updatePosition(settings);
            while (!positioned &&
                !this._disposed &&
                !this._closingSurfaces.has(settings.triggerId) &&
                this.getSurface(settings) === surface &&
                this.getTrigger(settings)?.isConnected) {
                // Another open/ResizeObserver may have superseded this request.
                // Await that existing calculation; do not start a competing
                // request from each opening continuation.
                const latestPosition = this._positionTasks.get(settings.triggerId);
                if (latestPosition)
                    positioned = await latestPosition;
                else {
                    const latestRequest = this._positionRequests.get(settings.triggerId);
                    positioned = latestRequest !== undefined &&
                        this._positionedRequests.get(settings.triggerId) === latestRequest;
                    break;
                }
            }

            if (!positioned ||
                this._disposed ||
                this._closingSurfaces.has(settings.triggerId) ||
                this.getSurface(settings) !== surface)
                return;

            // Commit the initial transform before the .show transition begins.
            surface.getBoundingClientRect();
        }
        else {
            // Keep the existing non-Tooltip Popover opening behavior.
            void this.updatePosition(settings);
        }

        // Publish the visible surface and its logical open state before
        // synchronizing disclosure ARIA. Blazor Server may rebind/replace the
        // trigger during updatePosition or the opening render. If that rebind
        // happens before the surface is visible/registered, bindDisclosure
        // correctly starts collapsed; the final write below must then update
        // the current trigger after the open stack has been committed.
        if (!surface.classList.contains('show'))
            surface.classList.add('show');
        this.installOutsideClick(settings);

        const alreadyOpen = this._openSurfaces.findIndex(x => x.triggerId === settings.triggerId);
        if (alreadyOpen >= 0)
            this._openSurfaces.splice(alreadyOpen, 1);
        if (this._openSurfaces.length === 0)
            this.bindDocumentMenuListeners();
        this._openSurfaces.push(settings);
        this.setDisclosureExpanded(settings, true);
        this.installFocusLeave(settings);
        this.focusLabelInfoSurface(settings);

        // A semantic MenuList owns menu keyboard interaction even when its
        // consumer uses a generic Popover trigger (ToolbarButton, Overflow,
        // Dock or Drawing) rather than Menu's managed aria-haspopup trigger.
        // On first open, move focus into that menu only when focus still belongs
        // to the opener/surface (or Blazor replaced the opener and left body
        // focused). Never steal focus from an unrelated control, and do not
        // reset focus when an already-open surface is refreshed.
        const menuTrigger = this.getTrigger(settings) as HTMLElement | null;
        const activeAtOpen = document.activeElement as HTMLElement | null;
        const isFirstOpen = alreadyOpen < 0;
        const hasMenuList = !!surface.querySelector('[role="menu"]');
        const isManagedMenuTrigger = menuTrigger?.getAttribute('aria-haspopup') === 'menu';
        const menuSurfaceOwnsFocus = !!activeAtOpen && !!menuTrigger &&
            (activeAtOpen === menuTrigger || menuTrigger.contains(activeAtOpen) || surface.contains(activeAtOpen));
        const focusWasLostToDocument = !activeAtOpen || activeAtOpen === document.body ||
            activeAtOpen === document.documentElement;
        // A generic Popover trigger may be opened while focus remains on a
        // previously focused control (for example a sibling Toolbar menu
        // button). Once a real MenuList surface opens, focus must enter it so
        // the one shared menu dispatcher receives Arrow/Escape on that menu.
        // Ordinary Popovers have no role=menu and retain generic focus behavior.
        if (isFirstOpen && hasMenuList && (settings.isContextMenu || menuSurfaceOwnsFocus || focusWasLostToDocument)) {
            window.setTimeout(() => {
                if (this._disposed || !this._openSurfaces.some(open => open.triggerId === settings.triggerId))
                    return;
                const currentSurface = this.getSurface(settings) as HTMLElement | null;
                const currentTrigger = this.getTrigger(settings) as HTMLElement | null;
                const active = document.activeElement as HTMLElement | null;
                const focusStillOwned = settings.isContextMenu
                    ? (!active || active === activeAtOpen || active === document.body || active === document.documentElement ||
                        (!!currentSurface && currentSurface.contains(active)))
                    : (!active || active === document.body || active === document.documentElement ||
                        (!!currentTrigger && (active === currentTrigger || currentTrigger.contains(active))) ||
                        (!!currentSurface && currentSurface.contains(active)));
                if (!focusStillOwned)
                    return;
                const menu = currentSurface?.querySelector('[role="menu"]') as HTMLElement | null;
                if (menu)
                    this.focusMenuItem(menu, false);
            }, 0);
        }

        // Reopening replaces ONLY this trigger's updater, never the updater
        // for another concurrently visible Popover.
        const trigger = this.getTrigger(settings) as HTMLElement;
        if (trigger && surface) {
            this._autoUpdates.get(settings.triggerId)?.();
            this._autoUpdates.set(settings.triggerId,
                autoUpdate(this.getPositionReference(settings, trigger), surface, () => this.updatePosition(settings)));
        }
    }

    private handleMenuKeyDown(event: KeyboardEvent): boolean {
        const activeElement = document.activeElement as HTMLElement | null;
        if (!activeElement)
            return false;

        const menuSettings = this._openSurfaces.slice().reverse().find(settings => {
            const surface = this.getSurface(settings) as HTMLElement | null;
            const menu = surface?.querySelector('[role="menu"]');
            const trigger = this.getTrigger(settings) as HTMLElement | null;
            return !!menu && (menu.contains(activeElement) || (!!trigger &&
                (trigger === activeElement || trigger.contains(activeElement))));
        });
        if (!menuSettings)
            return false;

        const surface = this.getSurface(menuSettings) as HTMLElement | null;
        const menu = surface?.querySelector('[role="menu"]') as HTMLElement | null;
        const trigger = this.getTrigger(menuSettings) as HTMLElement | null;
        const activeItem = activeElement.closest('[role="menuitem"]') as HTMLElement | null;

        if (event.key === 'Tab') {
            this.hideSurface(menuSettings, false);
            return true;
        }

        if (trigger?.getAttribute('role') === 'menuitem' && menu) {
            const rtl = window.getComputedStyle(trigger).direction === 'rtl';
            const closeKey = rtl ? 'ArrowRight' : 'ArrowLeft';
            if (event.key === closeKey) {
                event.preventDefault();
                this.hideSurface(menuSettings, true);
                return true;
            }
        }

        if (menu && activeItem && menu.contains(activeItem)) {
            if (activeItem.getAttribute('aria-haspopup') === 'menu') {
                const rtl = window.getComputedStyle(activeItem).direction === 'rtl';
                const openKey = rtl ? 'ArrowLeft' : 'ArrowRight';
                if (event.key === openKey || event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    const disabled = activeItem.getAttribute('aria-disabled') === 'true' ||
                        (activeItem as HTMLButtonElement).disabled === true;
                    if (!disabled) {
                        activeItem.click();
                        void this.focusOpenedSubmenu(activeItem);
                    }
                    return true;
                }
            }

            const items = this.getNavigableMenuItems(menu);
            const index = items.indexOf(activeItem);
            const activeMenu = activeItem.closest('[role="menu"]') as HTMLElement | null;
            if (this.isMenuNavigationKey(event.key))
                this.resetMenuTypeahead(activeMenu ?? menu);

            if (event.key === 'ArrowDown' || event.key === 'ArrowUp' ||
                event.key === 'Home' || event.key === 'End') {
                if (items.length === 0)
                    return true;
                event.preventDefault();
                let next = index;
                if (event.key === 'Home')
                    next = 0;
                else if (event.key === 'End')
                    next = items.length - 1;
                else if (event.key === 'ArrowDown')
                    next = index < 0 ? 0 : (index + 1) % items.length;
                else
                    next = index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length;
                items[next].focus({ preventScroll: true });
                return true;
            }

            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                // A submenu's own Blazor callback opens its nested Popover.
                if (activeItem.getAttribute('aria-haspopup') === 'menu' ||
                    activeItem.getAttribute('aria-disabled') === 'true')
                    return true;
                activeItem.click();
                this.hideSurface(menuSettings, true);
                return true;
            }

            const characters = Array.from(event.key);
            if (characters.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey &&
                characters[0].trim().length > 0) {
                const character = this.normalizeMenuTypeaheadText(characters[0], menu);
                const previous = this._menuTypeahead.get(menu);
                let value = (previous?.value ?? '') + character;
                const valueCharacters = Array.from(value);
                if (valueCharacters.length > 1 && valueCharacters.every(ch => ch === valueCharacters[0]))
                    value = character;
                if (previous)
                    window.clearTimeout(previous.timer);
                const timer = window.setTimeout(() => this._menuTypeahead.delete(menu), 700);
                this._menuTypeahead.set(menu, { value, timer });
                const startIndex = index >= 0 ? index + 1 : 0;
                const rotated = items.slice(startIndex).concat(items.slice(0, startIndex));
                const match = rotated.find(item =>
                    this.normalizeMenuTypeaheadText(this.getMenuItemAccessibleText(item), menu).startsWith(value));
                if (match) {
                    event.preventDefault();
                    match.focus({ preventScroll: true });
                    return true;
                }
            }
        }
        return false;
    }

    private onTriggerKeyDown(settings: PopoverSettings, event: KeyboardEvent): void {
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        if (!trigger || trigger.getAttribute('aria-haspopup') !== 'menu')
            return;
        const submenu = trigger.getAttribute('role') === 'menuitem';
        if (submenu) {
            const rtl = window.getComputedStyle(trigger).direction === 'rtl';
            const openKey = rtl ? 'ArrowLeft' : 'ArrowRight';
            if (event.key === openKey) {
                event.preventDefault();
                void this.openMenu(settings, false);
            }
            return;
        }
        const surface = this.getSurface(settings) as HTMLElement | null;
        if (!surface?.querySelector('[role="menu"]'))
            return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            void this.openMenu(settings, event.key === 'ArrowUp');
        }
    }

    private async openMenu(settings: PopoverSettings, last: boolean): Promise<void> {
        let surface = this.getSurface(settings) as HTMLElement | null;
        if (!surface) {
            await this.renderSurface(settings);
            surface = await this.waitForSurface(settings);
        }
        if (!surface)
            return;
        if (!surface.classList.contains('show'))
            await this.showSurface(settings);
        await new Promise<void>(resolve => window.setTimeout(resolve, 0));
        surface = this.getSurface(settings) as HTMLElement | null;
        const menu = surface?.querySelector('[role="menu"]') as HTMLElement | null;
        if (menu)
            this.focusMenuItem(menu, last);
    }

    private async waitForSurface(settings: PopoverSettings): Promise<HTMLElement | null> {
        // A Blazor Server JS-invokable render request can resolve before its
        // SignalR render batch is committed to the browser. Keep the wait bounded
        // but long enough to cover that transport/render hand-off on a cold circuit.
        for (let attempt = 0; attempt < 60; attempt++) {
            const surface = this.getSurface(settings) as HTMLElement | null;
            if (surface)
                return surface;
            await new Promise<void>(resolve => window.setTimeout(resolve, 16));
        }
        return this.getSurface(settings) as HTMLElement | null;
    }

    private getNavigableMenuItems(menu: HTMLElement): HTMLElement[] {
        return Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter(item => {
            const style = window.getComputedStyle(item);
            return item.closest('[role="menu"]') === menu &&
                !item.closest('[hidden], [inert], [aria-hidden="true"]') &&
                !item.hidden && style.display !== 'none' &&
                style.visibility !== 'hidden' && style.visibility !== 'collapse';
        });
    }

    private getMenuItemAccessibleText(item: HTMLElement): string {
        const labelledBy = item.getAttribute('aria-labelledby');
        if (labelledBy) {
            const referencedText = labelledBy.split(/\s+/)
                .map(id => document.getElementById(id)?.textContent ?? '')
                .filter(value => value.trim().length > 0)
                .join(' ')
                .trim();
            if (referencedText)
                return referencedText;
        }

        const ariaLabel = item.getAttribute('aria-label')?.trim();
        if (ariaLabel)
            return ariaLabel;

        // The visible title is Bluent MenuItem's caller-facing label. Avoid
        // decorative checkmark/icon/chevron text when matching prefixes.
        const title = item.querySelector<HTMLElement>(':scope > .title');
        return (title?.innerText ?? title?.textContent ?? item.innerText ?? item.textContent ?? '').trim();
    }

    private normalizeMenuTypeaheadText(value: string, menu: HTMLElement): string {
        const languageOwner = menu.closest('[lang]') as HTMLElement | null;
        const language = languageOwner?.getAttribute('lang') || document.documentElement.lang;
        const canonical = value.normalize('NFC');
        let lowered: string;
        try {
            lowered = language ? canonical.toLocaleLowerCase(language) : canonical.toLocaleLowerCase();
        } catch {
            lowered = canonical.toLocaleLowerCase();
        }
        const normalized = lowered.normalize('NFC');
        return /^fa(?:-|$)/i.test(language)
            ? normalized.replace(/\u064a/g, '\u06cc').replace(/\u0643/g, '\u06a9')
            : normalized;
    }

    private isMenuNavigationKey(key: string): boolean {
        return ['Tab', 'Escape', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight',
            'Home', 'End', 'Enter', ' '].indexOf(key) >= 0;
    }

    private resetMenuTypeahead(menu?: HTMLElement): void {
        if (menu) {
            const entry = this._menuTypeahead.get(menu);
            if (!entry)
                return;
            window.clearTimeout(entry.timer);
            this._menuTypeahead.delete(menu);
            return;
        }

        this._menuTypeahead.forEach(entry => window.clearTimeout(entry.timer));
        this._menuTypeahead.clear();
    }

    private bindDocumentMenuListeners(): void {
        document.addEventListener('keydown', this._onDocumentKeyDown, true);
        document.addEventListener('focusin', this._onDocumentFocusIn, true);
        document.addEventListener('compositionstart', this._onDocumentCompositionStart, true);
    }

    private unbindDocumentMenuListeners(): void {
        document.removeEventListener('keydown', this._onDocumentKeyDown, true);
        document.removeEventListener('focusin', this._onDocumentFocusIn, true);
        document.removeEventListener('compositionstart', this._onDocumentCompositionStart, true);
    }

    private async focusOpenedSubmenu(trigger: HTMLElement): Promise<void> {
        const surfaceId = trigger.getAttribute('aria-controls');
        if (!surfaceId)
            return;

        // The submenu is a separate Blazor Popover. Its Show callback can
        // complete after this keydown (especially on InteractiveServer), and
        // a render may move focus before its own focus handoff runs. Wait for
        // that exact portal to become visible, then focus its first enabled item.
        // Use a timer rather than requestAnimationFrame: this handoff must also
        // complete when the browser throttles animation frames for an idle portal.
        for (let attempt = 0; attempt < 120; attempt++) {
            const surface = document.getElementById(surfaceId);
            if (surface?.classList.contains('show')) {
                const menu = surface.querySelector('[role="menu"]') as HTMLElement | null;
                if (menu) {
                    this.focusMenuItem(menu, false);
                    return;
                }
            }
            await new Promise<void>(resolve => window.setTimeout(resolve, 16));
        }
    }

    private syncSurfaceDirection(settings: PopoverSettings, surface?: HTMLElement | null): void {
        const target = surface ?? (this.getSurface(settings) as HTMLElement | null);
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        if (!target || !trigger)
            return;

        // Menu portals own direction through the scoped menu-context observer.
        // Do not let the general Popover observer remove/overwrite that dir
        // attribute; both observers watch documentElement subtree mutations.
        if (target.querySelector('[role="menu"]'))
            return;

        const direction = window.getComputedStyle(trigger).direction;
        const directionOwner = trigger.closest('[dir]');

        // The global Popover host is rendered under body, not beside the
        // trigger. When direction comes from html/body, keep the portal
        // inheriting it instead of snapshotting it: document-level LTR/RTL
        // changes then reach every open menu synchronously. A nearer scoped
        // dir owner is copied because that local ancestor is not in the portal
        // surface's DOM ancestry.
        if (!directionOwner || directionOwner === document.documentElement || directionOwner === document.body) {
            target.removeAttribute('dir');
            return;
        }

        if (target.dir !== direction)
            target.dir = direction;
    }

    private observeSurfaceDirectionChanges(): void {
        if (this._surfaceDirectionObserver || !document.documentElement)
            return;

        this._surfaceDirectionObserver = new MutationObserver(() => {
            this._openSurfaces.forEach(settings => this.syncSurfaceDirection(settings));
        });
        // Direction can be changed on the document or on any ancestor of a
        // trigger. Portalled menu surfaces must follow those changes while open.
        this._surfaceDirectionObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['dir'],
            subtree: true,
        });
    }

    private syncMenuSurfaceDirection(settings: PopoverSettings, surface?: HTMLElement | null): void {
        const target = surface ?? (this.getSurface(settings) as HTMLElement | null);
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        if (!target || !trigger || !target.querySelector('[role="menu"]'))
            return;

        const direction = window.getComputedStyle(trigger).direction;
        const directionOwner = trigger.closest('[dir]');

        // The global Popover host is rendered under body, not beside the
        // trigger. When direction comes from html/body, keep the portal
        // inheriting it instead of snapshotting it: document-level LTR/RTL
        // changes then reach every open menu synchronously. A nearer scoped
        // dir owner is copied because that local ancestor is not in the portal
        // surface's DOM ancestry.
        if (!directionOwner || directionOwner === document.documentElement || directionOwner === document.body) {
            target.removeAttribute('dir');
            return;
        }

        if (target.dir !== direction)
            target.dir = direction;
    }

    private syncMenuSurfaceLanguage(settings: PopoverSettings, surface?: HTMLElement | null): void {
        const target = surface ?? (this.getSurface(settings) as HTMLElement | null);
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        if (!target || !trigger || !target.querySelector('[role="menu"]'))
            return;

        let state = this._menuSurfaceLanguages.get(settings.triggerId);
        if (!state || state.surface !== target) {
            state = { surface: target, original: target.getAttribute('lang'), inherited: null };
            this._menuSurfaceLanguages.set(settings.triggerId, state);
        }

        // An explicitly authored language on the surface wins. Otherwise copy
        // a scoped trigger ancestor: the detached portal no longer inherits it.
        if (state.original !== null)
            return;

        const owner = trigger.closest('[lang]') as HTMLElement | null;
        const isDocumentLanguage = !owner || owner === document.documentElement || owner === document.body;
        const language = isDocumentLanguage ? null : owner.getAttribute('lang');
        if (language) {
            if (target.getAttribute('lang') !== language)
                target.setAttribute('lang', language);
            state.inherited = language;
        } else {
            if (state.inherited !== null && target.getAttribute('lang') === state.inherited)
                target.removeAttribute('lang');
            state.inherited = null;
        }
    }

    private restoreMenuSurfaceLanguage(triggerId: string): void {
        const state = this._menuSurfaceLanguages.get(triggerId);
        if (!state)
            return;
        if (state.original !== null)
            state.surface.setAttribute('lang', state.original);
        else if (state.inherited !== null && state.surface.getAttribute('lang') === state.inherited)
            state.surface.removeAttribute('lang');
        this._menuSurfaceLanguages.delete(triggerId);
    }

    private observeMenuContextChanges(): void {
        if (this._menuContextObserver || !document.documentElement)
            return;

        this._menuContextObserver = new MutationObserver(() => {
            this._openSurfaces.forEach(settings => {
                this.syncMenuSurfaceDirection(settings);
                this.syncMenuSurfaceLanguage(settings);
            });
        });
        // Local dir/lang is severed by a portal, so keep both inherited
        // interaction contexts synchronized while any menu is open.
        this._menuContextObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['dir', 'lang'],
            subtree: true,
        });
    }

    private focusMenuItem(menu: HTMLElement, last: boolean): void {
        const items = this.getNavigableMenuItems(menu);
        (last ? items[items.length - 1] : items[0])?.focus({ preventScroll: true });
    }

    private getFocusRestoreTarget(settings: PopoverSettings): HTMLElement | null {
        const contextTarget = settings.isContextMenu
            ? this._contextMenuFocusTargets.get(settings.triggerId)
            : null;
        if (contextTarget?.isConnected)
            return contextTarget;
        return this.getTrigger(settings) as HTMLElement | null;
    }

    private restoreFocus(settings: PopoverSettings): void {
        const trigger = this.getFocusRestoreTarget(settings);
        if (!trigger || !trigger.isConnected || (trigger as HTMLButtonElement).disabled === true)
            return;
        trigger.focus({ preventScroll: true });
    }

    private getPositionReference(settings: PopoverSettings, trigger: HTMLElement) {
        const point = settings.isContextMenu ? this._virtualReferences.get(settings.triggerId) : undefined;
        if (!point)
            return trigger;

        return {
            contextElement: point.contextElement,
            getBoundingClientRect: () => new DOMRect(point.x, point.y, 0, 0)
        };
    }
    private async updatePosition(settings: PopoverSettings): Promise<boolean> {
        const surface = <HTMLElement>this.getSurface(settings);
        const trigger = this.getTrigger(settings) as HTMLElement | null;
        const arrowElement = this.getArrow(settings);

        if (!surface || !trigger)
            return false;

        const requestId = ++this._positionRequestSequence;
        this._positionRequests.set(settings.triggerId, requestId);

        const isDateFieldCalendar = surface.querySelector('.datefield-calendar-popup') !== null;
        // Apply the anchor gap before collision detection so flip/shift account
        // for the real floating rectangle, including its offset from the trigger.
        // Cross-axis shifting is required for side placements (e.g. nested menus)
        // to keep a submenu inside a narrow viewport when neither side fully fits.
        const reference = this.getPositionReference(settings, trigger);
        const middleware: Middleware[] = [
            offset(settings.offset),
            flip({ padding: settings.padding }),
            shift({ padding: settings.padding, crossAxis: true }),
        ];
        if (isDateFieldCalendar) {
            // The base shift keeps overlays within the horizontal bounds. A tall
            // calendar also needs a vertical shift after its anchor offset so its
            // heading and focused day remain on screen in compact viewports.
            middleware.push(shift({ padding: settings.padding, crossAxis: true }));
            middleware.push(size({
                padding: settings.padding,
                apply({ availableHeight, elements }: { availableHeight: number; elements: { floating: HTMLElement } }) {
                    const viewportHeight = elements.floating.ownerDocument.documentElement.clientHeight;
                    const viewportPadding = typeof settings.padding === 'number'
                        ? settings.padding * 2
                        : (settings.padding?.top ?? 0) + (settings.padding?.bottom ?? 0);
                    const maxHeight = viewportHeight > 0 ? viewportHeight - viewportPadding : availableHeight;
                    elements.floating.style.maxHeight = Math.max(0, maxHeight) + 'px';
                },
            }));
        }
        middleware.push(arrow({ element: arrowElement }));

        const positionTask = computePosition(reference, surface, {
            placement: settings.placement,
            middleware,
        }).then(({ x, y, placement, middlewareData }) => {
            // Discard results from a superseded request, a hidden surface or disposal.
            if (this._disposed ||
                this._positionRequests.get(settings.triggerId) !== requestId ||
                this.getSurface(settings) !== surface ||
                !trigger.isConnected ||
                !surface.isConnected)
                return false;

            Object.assign(surface.style, {
                left: x + 'px',
                top: y + 'px',
            });

            if (settings.isTooltip)
                this.updateTooltipPlacement(surface, trigger, placement);

            const { x: arrowX, y: arrowY } = middlewareData.arrow;
            const staticSide = {
                top: 'bottom',
                right: 'left',
                bottom: 'top',
                left: 'right',
            }[placement.split('-')[0]];

            if (arrowElement) {
                Object.assign((<HTMLElement>arrowElement).style, {
                    left: arrowX != null ? arrowX + 'px' : '',
                    top: arrowY != null ? arrowY + 'px' : '',
                    right: '',
                    bottom: '',
                    [staticSide]: '-4px',
                });
            }

            this._positionedRequests.set(settings.triggerId, requestId);
            return true;
        });

        this._positionTasks.set(settings.triggerId, positionTask);
        try {
            return await positionTask;
        }
        finally {
            if (this._positionTasks.get(settings.triggerId) === positionTask)
                this._positionTasks.delete(settings.triggerId);
        }
    }
    private updateTooltipPlacement(
        surface: HTMLElement,
        trigger: HTMLElement,
        placement: string): void {
        surface.classList.remove(...this._tooltipPlacementClasses);
        surface.classList.add(placement);

        const [side, alignment] = placement.split('-');
        const direction = window.getComputedStyle(trigger).direction;
        const inlineStart = direction === 'rtl' ? 'right' : 'left';
        const inlineEnd = direction === 'rtl' ? 'left' : 'right';
        const horizontalOrigin = alignment === 'start'
            ? inlineStart
            : alignment === 'end'
                ? inlineEnd
                : 'center';
        const verticalOrigin = alignment === 'start'
            ? 'top'
            : alignment === 'end'
                ? 'bottom'
                : 'center';

        let transformOrigin: string;
        if (side === 'top')
            transformOrigin = horizontalOrigin + ' bottom';
        else if (side === 'bottom')
            transformOrigin = horizontalOrigin + ' top';
        else if (side === 'left')
            transformOrigin = 'right ' + verticalOrigin;
        else
            transformOrigin = 'left ' + verticalOrigin;

        surface.style.transformOrigin = transformOrigin;
    }
    private async renderSurface(settings: PopoverSettings) {
        await this._dotNetRef.invokeMethodAsync('RenderSurface', settings);

        const surface = <HTMLElement>this.getSurface(settings);
        if (surface) {
            // Dynamic Blazor Surface removal must only clean its own tracked
            // ResizeObservers/MutationObservers, not sibling Popovers.
            this.cleanupSurfaceObservers(settings.triggerId);
            const resize = new ResizeObserver(() => this.updatePosition(settings));
            resize.observe(surface);
            this._surfaceResizeObservers.set(settings.triggerId, resize);

            if (surface.parentElement) {
                const mutation = new MutationObserver(mutations => {
                    if (mutations.some(entry =>
                        Array.from(entry.removedNodes).includes(surface)))
                        this.cleanupGeometry(settings.triggerId, true);
                });
                mutation.observe(surface.parentElement, { childList: true });
                this._surfaceMutationObservers.set(settings.triggerId, mutation);
            }
        }
    }

    private onDocumentClicked(settings: PopoverSettings, args: PointerEvent) {
        this._documentClickHandlers.delete(settings.triggerId);
        if (this._disposed)
            return;
        var trigger = this.getTrigger(settings);
        var surface = this.getSurface(settings);

        if (trigger && surface) {
            if (trigger.contains(<Node>args.target) || surface.contains(<Node>args.target) || args.defaultPrevented) {
                this.installOutsideClick(settings);
            }
            else {
                this.hideSurface(settings);
            }
        }
    }

    // private onDocumentScroll(settings: PopoverSettings) {
    //     this.updatePosition(settings);
    // }

    private cancelPendingHide(triggerId: string): void {
        const pending = this._pendingHides.get(triggerId);
        if (!pending)
            return;
        pending.surface.removeEventListener('transitionend', pending.listener);
        window.clearTimeout(pending.timer);
        this._pendingHides.delete(triggerId);
    }

    private static transitionMilliseconds(surface: HTMLElement): number {
        // A computed CSS duration may be 0s under forced/reduced motion and
        // transitionend is not guaranteed to fire. Follow the longest track.
        const computed = window.getComputedStyle(surface);
        const times = (value: string): number[] => value.split(',').map(raw => {
            const term = raw.trim();
            const numeric = parseFloat(term) || 0;
            return term.endsWith('ms') ? numeric : numeric * 1000;
        });
        const durations = times(computed.transitionDuration);
        const delays = times(computed.transitionDelay);
        const count = Math.max(durations.length, delays.length);
        let maximum = 0;
        for (let i = 0; i < count; i++)
            maximum = Math.max(maximum,
                durations[i % durations.length] + delays[i % delays.length]);
        return maximum;
    }

    public hideSurface(settings: PopoverSettings, restoreFocus = false) {
        // A newer close request supersedes every older asynchronous repair.
        // When this dismissal owns focus restoration, its generation is
        // captured below and revalidated after the Blazor hide acknowledgement.
        this.clearFocusRestoreIntent();
        const focusRestoreGeneration = ++this._focusRestoreGeneration;
        this._restoreFocusAfterHide.clear();
        if (settings.isTooltip) this.cancelTooltipHide(settings.triggerId);
        const surface = this.getSurface(settings) as HTMLElement | null;
        const menu = surface?.querySelector('[role="menu"]') as HTMLElement | null;
        if (menu)
            this.resetMenuTypeahead(menu);
        this.restoreMenuSurfaceLanguage(settings.triggerId);
        if (surface)
            this._closingSurfaces.add(settings.triggerId);
        else
            this._closingSurfaces.delete(settings.triggerId);
        const index = this._openSurfaces.findIndex(x => x.triggerId === settings.triggerId);
        if (index >= 0)
            this._openSurfaces.splice(index, 1);
        if (this._openSurfaces.length === 0)
            this.unbindDocumentMenuListeners();
        this.unbindOutsideClick(settings.triggerId);
        this.unbindFocusLeave(settings.triggerId);
        this.setDisclosureExpanded(settings, false);
        if (restoreFocus) {
            this._restoreFocusAfterHide.set(settings.triggerId, focusRestoreGeneration);
            this.restoreFocus(settings);
            this.beginFocusRestoreIntent(settings, focusRestoreGeneration);
        }

        if (!surface) {
            this._closingSurfaces.delete(settings.triggerId);
            this._restoreFocusAfterHide.delete(settings.triggerId);
            this.clearFocusRestoreIntent();
            if (settings.isTooltip) {
                this.updateTooltipDescription(settings.triggerId, false);
                this.unbindTooltipSurface(settings.triggerId);
            }
            this.cleanupGeometry(settings.triggerId, true);
            return;
        }
        if (!surface.classList.contains('show')) {
            if (!this._pendingHides.has(settings.triggerId))
                this.doHideSurface(settings, surface);
            return;
        }

        this.cancelPendingHide(settings.triggerId);
        const duration = Popover.transitionMilliseconds(surface);
        surface.classList.remove('show');
        if (duration <= 0) {
            this.doHideSurface(settings, surface);
            return;
        }
        const complete = () => {
            // Do not dismiss a surface which has been reopened.
            this.cancelPendingHide(settings.triggerId);
            if (!surface.classList.contains('show') && !this._disposed)
                this.doHideSurface(settings, surface);
        };
        const listener: EventListener = event => {
            if (event.target === surface &&
                (['opacity', 'transform'].includes((event as TransitionEvent).propertyName)))
                complete();
        };
        surface.addEventListener('transitionend', listener);
        // Fallback for detached DOM, interrupted transitions and browsers that
        // do not deliver transitionend. The timer is cancelled upon reopen.
        const timer = window.setTimeout(complete, Math.ceil(duration) + 80);
        this._pendingHides.set(settings.triggerId, { surface, listener, timer });
    }

    private cancelPendingHideInterop(triggerId: string): void {
        this._pendingHideInterop.delete(triggerId);
    }

    private scheduleHideSurfaceInterop(settings: PopoverSettings, surface: HTMLElement): Promise<unknown> {
        const triggerId = settings.triggerId;
        const requestId = ++this._hideInteropSequence;
        this._pendingHideInterop.set(triggerId, requestId);

        // Blazor may still be dispatching a managed DOM event (for example, a
        // click that removes a tooltip trigger). Re-entering .NET synchronously
        // from that event can hit the WebAssembly heap-locked assertion.
        return Promise.resolve().then(() => {
            if (this._disposed || this._pendingHideInterop.get(triggerId) !== requestId)
                return;

            this._pendingHideInterop.delete(triggerId);
            // A same-tick reopen supersedes this close acknowledgement.
            if (surface.classList.contains('show'))
                return;

            return this._dotNetRef.invokeMethodAsync('HideSurface', settings);
        });
    }

    private doHideSurface(settings: PopoverSettings, surface: HTMLElement) {
        this._closingSurfaces.delete(settings.triggerId);
        if (settings.isTooltip) {
            this.updateTooltipDescription(settings.triggerId, false);
            this.unbindTooltipSurface(settings.triggerId);
        }
        surface?.classList.add('hidden');

        const restoreFocusGeneration = this._restoreFocusAfterHide.get(settings.triggerId);
        this._restoreFocusAfterHide.delete(settings.triggerId);
        const focusRestoreIntent = this._focusRestoreIntent;
        const restoreFocus = restoreFocusGeneration === this._focusRestoreGeneration &&
            focusRestoreIntent?.triggerId === settings.triggerId &&
            focusRestoreIntent.generation === restoreFocusGeneration;
        // Escape restores focus immediately when hide is requested. Its later
        // transition completion may run after the user has opened another
        // surface; in that case the newer surface now owns focus and the stale
        // close completion must not steal it back.
        if (restoreFocus && this._openSurfaces.length === 0)
            this.restoreFocus(settings);

        const hideTask = this.scheduleHideSurfaceInterop(settings, surface);
        if (restoreFocus && focusRestoreIntent) {
            // InteractiveServer can complete a render after the portal is
            // hidden and move focus to a neighboring trigger when the original
            // trigger node is reconciled. Repair that programmatic move, but
            // never override a subsequent trusted pointer/keyboard/click action.
            void hideTask.then(() => {
                window.setTimeout(() => {
                    // A newer surface may already have opened AND closed by
                    // this point. An empty stack alone is not enough: only the
                    // exact latest dismissal may perform the delayed repair.
                    if (this._disposed || this._openSurfaces.length > 0 ||
                        this._focusRestoreGeneration !== restoreFocusGeneration) {
                        this.clearFocusRestoreIntent(focusRestoreIntent);
                        return;
                    }

                    // Reconcile disclosure against the latest trigger node after
                    // the server render, then restore focus only if the user has
                    // not deliberately moved it elsewhere in the meantime.
                    this.setDisclosureExpanded(settings, false);
                    const active = document.activeElement as HTMLElement | null;
                    const needsFocusRestore = !active || !active.isConnected ||
                        active === document.body || active === document.documentElement ||
                        (!!surface && surface.contains(active)) || active !== this.getFocusRestoreTarget(settings);
                    if (!focusRestoreIntent.userInteracted && needsFocusRestore)
                        this.restoreFocus(settings);
                    this.clearFocusRestoreIntent(focusRestoreIntent);
                }, 0);
            }).catch(() => {
                // The immediate restoration above remains valid when a Server
                // circuit disconnects before its hide acknowledgement arrives.
                this.clearFocusRestoreIntent(focusRestoreIntent);
            });
        } else {
            void hideTask.catch(error => {
                if (!this._disposed)
                    console.error('Bluent Popover hide acknowledgement failed.', error);
            });
        }

        // Leave surface observation until removal: hidden KeepSurface
        // instances retain their DOM, and unrelated surfaces stay active.
        this.cleanupGeometry(settings.triggerId, false);
    }

    private cleanupSurfaceObservers(triggerId: string): void {
        this._surfaceResizeObservers.get(triggerId)?.disconnect();
        this._surfaceMutationObservers.get(triggerId)?.disconnect();
        this._surfaceResizeObservers.delete(triggerId);
        this._surfaceMutationObservers.delete(triggerId);
    }

    private cleanupGeometry(triggerId: string, removeSurfaceObservers: boolean): void {
        this._positionRequests.delete(triggerId);
        this._positionedRequests.delete(triggerId);
        this._positionTasks.delete(triggerId);
        this._triggerResizeObservers.get(triggerId)?.disconnect();
        this._triggerResizeObservers.delete(triggerId);
        this._autoUpdates.get(triggerId)?.();
        this._autoUpdates.delete(triggerId);
        if (removeSurfaceObservers)
            this.cleanupSurfaceObservers(triggerId);
    }

    private getTrigger(settings: PopoverSettings) {
        return document.querySelector(`#${settings.triggerId}`);
    }

    private getSurface(settings: PopoverSettings) {
        return document.querySelector(this.getSurafeSelector(settings));
    }

    private getArrow(settings: PopoverSettings) {
        return document.querySelector(`${this.getSurafeSelector(settings)}>.arrow`);
    }

    private getSurafeSelector(settings: PopoverSettings): string {
        return `#${settings.triggerId}_surface`;
    }

    private setSurfaceWidth(trigger: Element, surface: HTMLElement) {
        if (trigger && surface) {
            surface.style.width = `${trigger.getBoundingClientRect().width}px`;
        }
    }

    static create(dotNetRef: any): Popover {
        return new Popover(dotNetRef);
    }
}
