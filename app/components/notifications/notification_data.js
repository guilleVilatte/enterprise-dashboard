export class NotificationData {
    // eslint-disable-next-line max-params
    constructor({ text, title, notificationStatus, iconType, hasClose, barCssClass, timeLapse, events, isHtml }) {
        this.text = text;
        this.title = title;
        this.notificationStatus = notificationStatus;
        this.notificationCssClass = `is-${this.notificationStatus}`;
        this.hasIcon = ['full', 'circle'].includes(iconType);
        this.iconType = iconType;
        this.hasClose = hasClose ?? true;
        this.isHtml = isHtml;
        this.currentBarProgress = null;
        if (events) events({ barUpdater: (progress) => (this.currentBarProgress = progress) });
        this.barCssClass = barCssClass;
        this.timeLapse = timeLapse;
        this.key = new Date().getTime();
    }
}
