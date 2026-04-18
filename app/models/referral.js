export const INVITATION_STATUS = {
    // Left this here on purpose.
    // Should we implement this to check Sent state?
    // SENT: 'S'
    PENDING: 'P',
    ACCEPTED: 'A',
    CONSUMED: 'C'
};

export const PURCHASES_STATUS = {
    AVAILABLE: 'A',
    CONSUMED: 'C'
};

export const ReferralStatus = class {
    constructor(data) {
        this.invitations = data.invitations;
        this.purchases = data.purchases;
        this.premiumTimestampEnd = data.premiumTimestampEnd;
    }
};
