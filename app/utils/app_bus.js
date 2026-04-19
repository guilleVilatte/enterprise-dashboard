const EVENTS = {
    notification: 'show-notification',
    resendReferralEmail: 'resend-referral-email',
    showModal: 'show-modal',
    closeModal: 'close-modal',
    setCsvConfig: 'top-interactions-csv-config',
    alertingEditAction: 'alerting-menu-action',
    openAlertingMenu: 'alerting-menu',
    setAlertWindow: 'set-alert-window',
    acceptInvitation: 'accept-invitation'
};

export default class AppBus {
    constructor() {
        this._listeners = Object.create(null);
        this.events = EVENTS;
    }

    emit(eventName, ...args) {
        const list = this._listeners[eventName];
        if (!list) return;
        list.slice().forEach((cb) => {
            try {
                cb(...args);
            } catch (e) {
                console.error(e);
            }
        });
    }

    on(eventName, cb) {
        if (!this._listeners[eventName]) this._listeners[eventName] = [];
        this._listeners[eventName].push(cb);
    }

    off(eventName, cb) {
        const list = this._listeners[eventName];
        if (!list) return;
        const i = list.indexOf(cb);
        if (i !== -1) list.splice(i, 1);
    }
}
