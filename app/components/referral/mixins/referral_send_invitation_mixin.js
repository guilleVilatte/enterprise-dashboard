import ReferralApi from '../../../api/referral_api';
import Log from '../../../utils/log';

export default {
    methods: {
        sendInvitation(email, cb, campaign) {
            ReferralApi.createInvitation(email, campaign)
                .then(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'success',
                        text: `Invitation sent successfully to ${email}`,
                        hasClose: false
                    });
                    if (cb) cb(true);
                })
                .catch((err) => {
                    let notificationText = `Error sending invitation to ${email}`;
                    if (err.sentTo) notificationText = err.sentTo[0];
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: notificationText,
                        hasClose: false
                    });
                    Log.error(new Error('Error while inviting (referral program)'), { ...err.debug });
                    if (cb) cb(false);
                });
        }
    }
};
