import ApiBase from './api_base';
import BatchParser from './parsers/batch_parser';
import OnboardingParser from './parsers/onboarding_parser';
import UserParser from './parsers/user_parser';
import poll from './poller';

const URLS = {
    userInfo: '/api/accounts/user_info',
    batch: '/api/accounts/batches/?kind=',
    batches: '/api/accounts/batches/',
    deleteAccount: '/api/accounts/delete-oauth-account/',
    onboardingProfile: '/api/accounts/onboarding-profile/',
    yearly2022campaign: '/api/campaigns/yearly-report-2022/'
};

export default class UserApi extends ApiBase {
    static info() {
        return this.fetchData(URLS.userInfo).then((data) => {
            window.USER_TOKEN = data.token_key;
            return UserParser.parseUser(data);
        });
    }

    static deleteAccount() {
        return this.postData(URLS.deleteAccount, {}, 'DELETE');
    }

    static updateUserConfig(config) {
        return this.postData(URLS.userInfo, config, 'PATCH').then((data) => {
            return UserParser.parseUser(data).config;
        });
    }

    static hasActiveBatch(kind) {
        return this.fetchData(`${URLS.batch}${kind}`).then((data) => {
            if (data.count > 0) {
                const batchData = BatchParser.parseBatchData(data.results[0]);
                return !batchData.isComplete();
            }

            return false;
        });
    }

    static getBatchProgress(kind, timelapse = 1000, callback) {
        return poll(
            `${URLS.batch}${kind}`,
            (data) => {
                if (data.count > 0) {
                    const batches = data.results;
                    return batches.every((rawBatch) => {
                        const batch = BatchParser.parseBatchData(rawBatch);
                        callback(batch);
                        return batch.isComplete();
                    });
                }
                return true;
            },
            () => {
                return true;
            },
            timelapse
        );
    }

    static getAllBatches() {
        return this.fetchData(`${URLS.batches}`).then((data) => {
            const batches = data.results;
            if (batches.length > 0) {
                return batches.map((batchData) => BatchParser.parseBatchData(batchData));
            } else {
                return [];
            }
        });
    }

    static updateOnboardingProfile(config) {
        return this.postData(URLS.onboardingProfile, config, 'PATCH');
    }

    static getOnboardingProfile() {
        return this.fetchData(URLS.onboardingProfile).then((data) => {
            return OnboardingParser.parseOnboardingProfile(data);
        });
    }

    static doYearly2022Batch() {
        return this.postData(URLS.yearly2022campaign, {}, 'POST').catch(() => Promise.resolve());
    }
}
