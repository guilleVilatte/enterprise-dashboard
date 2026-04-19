/**
 * Fork of vue-click-outside@1.1.0 for Vue 3 / @vue/compat.
 * Upstream `isServer` did `vNode.componentInstance.$isServer` but in Vue 3
 * `componentInstance` is often null (typeof still !== 'undefined'), which throws.
 * Also prefers `binding.instance` over `vNode.context` (Vue 3 directive API).
 */
function validate(binding) {
    if (typeof binding.value !== 'function') {
        console.warn('[Vue-click-outside:] provided expression', binding.expression, 'is not a function.');
        return false;
    }
    return true;
}

function isPopup(popupItem, elements) {
    if (!popupItem || !elements) return false;

    for (let i = 0, len = elements.length; i < len; i++) {
        try {
            if (popupItem.contains(elements[i])) {
                return true;
            }
            if (elements[i].contains(popupItem)) {
                return false;
            }
        } catch {
            return false;
        }
    }
    return false;
}

function isServer(vNode) {
    if (!vNode) return false;
    const inst = vNode.componentInstance;
    if (inst == null) return false;
    return Boolean(inst.$isServer);
}

function directiveContext(binding, vNode) {
    return binding.instance ?? vNode?.context ?? null;
}

export default {
    bind(el, binding, vNode) {
        if (!validate(binding)) return;

        function handler(e) {
            const ctx = directiveContext(binding, vNode);
            if (!ctx) return;

            const elements = e.path || (e.composedPath && e.composedPath());
            elements && elements.length > 0 && elements.unshift(e.target);

            if (el.contains(e.target) || isPopup(ctx.popupItem, elements)) return;

            el.__vueClickOutside__.callback(e);
        }

        el.__vueClickOutside__ = {
            handler,
            callback: binding.value
        };
        const clickHandler = 'ontouchstart' in document.documentElement ? 'touchstart' : 'click';
        if (!isServer(vNode)) document.addEventListener(clickHandler, handler);
    },

    update(el, binding) {
        if (validate(binding) && el.__vueClickOutside__) el.__vueClickOutside__.callback = binding.value;
    },

    unbind(el, binding, vNode) {
        const clickHandler = 'ontouchstart' in document.documentElement ? 'touchstart' : 'click';
        if (!isServer(vNode) && el.__vueClickOutside__) {
            document.removeEventListener(clickHandler, el.__vueClickOutside__.handler);
        }
        delete el.__vueClickOutside__;
    }
};
