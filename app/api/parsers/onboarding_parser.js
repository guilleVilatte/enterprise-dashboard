import { UserOnboarding } from '../../models/user';

export default class parseOnboardingProfile {
    static parseOnboardingProfile(data) {
        return new UserOnboarding({
            companySize: data.company_size,
            industry: data.industry,
            metricsToImprove: data.metrics_to_improve,
            role: data.role,
            teamSize: data.team_size,
            country: data.country !== '' ? data.country : null,
            workArea: data.work_area,
            use: data.use
        });
    }

    static serializeOnboardinProfile(data) {
        const workArea = data.use === 'work' ? data.workArea : null;
        const serialized = {
            'company_size': data.companySize,
            'industry': data.industry,
            'metrics_to_improve': data.metricsToImprove,
            'role': data.role,
            'team_size': data.teamSize,
            'work_area': workArea,
            'use': data.use,
            'country': data.country || undefined
        };
        return serialized;
    }
}
