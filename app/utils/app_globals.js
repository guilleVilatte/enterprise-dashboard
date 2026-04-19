/** Lets async code (e.g. after fetchUser) update createApp globalProperties without circular imports. */
let _app = null;

export function registerAppInstance(app) {
    _app = app;
}

export function setGlobalWaffle(waffle) {
    if (_app) {
        _app.config.globalProperties.$waffle = waffle;
    }
}
