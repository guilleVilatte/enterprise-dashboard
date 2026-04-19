import ApiBase from './api_base';
import ReferralParser from './parsers/referral_parser';

const ENDPOINT_BQIP = process.env.ENDPOINT_BQIP;
const YEARLY_2022 = '/api/campaigns/yearly-report-2022/invitations/';

export default class ReferralApi extends ApiBase {
    static getStatus() {
        return this.fetchData('/api/referral/status/').then((data) => {
            return ReferralParser.parseStatus(data);
        });
    }

    static getSuggestions() {
        return this.fetchData('/bqi/suggestions', ENDPOINT_BQIP);
    }

    static getYearly2022Suggestions() {
        return this.fetchData('/bqi/yearly2022-suggestions', ENDPOINT_BQIP);
    }

    static createInvitation(email, campaign) {
        let url;

        // Left like this in case we want to keep it for
        // future cases. I've made up the error, the default
        // case should be changed/checked.
        switch (campaign) {
            case 'yearly2022':
                url = YEARLY_2022;
                break;
            default:
                throw new Error(`campaign value ${campaign} not found`);
        }
        return this.postData(url, {
            sent_to: email // eslint-disable-line camelcase
        });
    }

    static redeemPremium() {
        return this.postData('/api/referrals/invitations/redeem/', {});
    }
}
