/* eslint-disable max-len */
import utils from '../../utils/utils';
import { FIELDS, VALUES } from '../onboarding/constants';

const formData = {
    TEAM_SIZE: {
        'single': '1',
        'team': '2_15',
        'enterprise': 'plus15',
        'sharedMb': 'shared_mb'
    },
    questions: [
        {
            field: 'team_size',
            title: 'How many accounts do you want to measure?',
            subtitle: 'Tell us a bit about yourself to customize your experience',
            choices: [
                {
                    value: VALUES[FIELDS.teamSize][0].value,
                    label: VALUES[FIELDS.teamSize][0].label,
                    icon: 'one_account',
                    team: false,
                    demo: false,
                    sideInfo: {
                        title: 'Take back control of your inbox',
                        subtitle: 'Email Meter is your email productivity assistant. It helps you spend less time on email — and more on the things that really matter.'
                    }
                },
                {
                    value: VALUES[FIELDS.teamSize][1].value,
                    label: VALUES[FIELDS.teamSize][1].label,
                    icon: 'between_2_15',
                    team: true,
                    demo: false,
                    sideInfo: {
                        title: 'Everything you need to keep your team on track',
                        subtitle: 'Email Meter brings visibility to your team’s inboxes, revealing insights to help you measure work, set targets and track progress.'
                    }
                },
                {
                    value: VALUES[FIELDS.teamSize][2].value,
                    label: VALUES[FIELDS.teamSize][2].label,
                    icon: 'company',
                    team: true,
                    demo: false,
                    sideInfo: {
                        title: 'Gain visibility over entire teams and departments',
                        subtitle: 'Our most advanced granular features and security to ensure responsiveness and performance across your organization'
                    }
                },
                {
                    value: VALUES[FIELDS.teamSize][3].value,
                    label: VALUES[FIELDS.teamSize][3].label,
                    icon: 'shared_mb',
                    team: true,
                    demo: true,
                    sideInfo: {
                        title: 'Get transparency for your shared inbox',
                        subtitle:
                            'It can be hard to see how work gets done when multiple employees use the same inbox. Measure individual productivity by monitoring workload, first response time, thread length and other vital trends.'
                    }
                }
            ],
            choicesClass: 'button-selector-with-icon',
            skip: false,
            image: 'placeholder',
            choiceImages: { '1': 'email_volume', '2_15': 'team_view', 'plus15': 'warning', 'shared_mb': 'warning_2' },
            sideInfo: {
                title: '',
                subtitle: 'Email Meter can help anyone manage their inbox better and be more productive, from single users and small teams to large enterprises.'
            }
        },
        {
            field: 'mobile-info',
            title: 'Everything you need to keep your team on track',
            subtitle: 'Tell us a bit about yourself',
            '2_15': {
                title: 'Everything you need to keep your team on track',
                subtitle: 'Email Meter brings visibility to your team’s inboxes, revealing insights to help you measure work, set targets and track progress.'
            },
            '1': {
                title: 'Everything you need to keep your team on track',
                subtitle: 'Email Meter brings visibility to your team’s inboxes, revealing insights to help you measure work, set targets and track progress.'
            },
            'plus15': {
                title: 'Gain visibility over entire teams and departments',
                subtitle: 'Our most advanced granular features and security to ensure responsiveness and performance across your organization',
                warning: true
            },
            'shared_mb': {
                title: 'Get transparency for your shared inbox',
                subtitle:
                    'It can be hard to see how work’s done when multiple employees use the same inbox. Measure individual productivity by monitoring workload, first response time, thread length and other vital trends.',
                warning: true
            },
            action: 'mobile',
            skip: true,
            choiceImages: { '1': 'email_volume', '2_15': 'team_view', 'plus15': 'warning', 'shared_mb': 'warning_2' },
            image: 'placeholder'
        },
        {
            field: 'add_team',
            title: "Let's grow your team!",
            subtitle: "Choose who you'd like to invite to be included in your Team",
            choices: [],
            choicesClass: 'button-selector-with-icon',
            action: 'addTeam',
            skip: false,
            image: 'team_view',
            sideInfo: {
                title: 'Everything you need to keep your team on track',
                subtitle: 'Email Meter brings visibility to your team’s inboxes, revealing insights to help you measure work, set targets and track progress.'
            }
        },
        {
            field: 'metrics_to_improve',
            title: 'What would best describe your main goal?',
            choices: utils
                .shuffle([
                    { value: VALUES[FIELDS.metricsToImprove][0].value, label: VALUES[FIELDS.metricsToImprove][0].label, icon: 'quicker' },
                    { value: VALUES[FIELDS.metricsToImprove][1].value, label: VALUES[FIELDS.metricsToImprove][1].label, icon: 'measure_workload' },
                    { value: VALUES[FIELDS.metricsToImprove][2].value, label: VALUES[FIELDS.metricsToImprove][2].label, icon: 'less_time' },
                    { value: VALUES[FIELDS.metricsToImprove][3].value, label: VALUES[FIELDS.metricsToImprove][3].label, icon: 'clean' }
                ])
                .concat([{ value: 'other', label: 'Other', icon: 'other' }]),
            choicesClass: 'button-selector-with-icon',
            image: 'metric_improve',
            choiceImages: { 'reduce_usage': 'less_time', 'respond_quicker': 'quicker_response', 'clean_inbox': 'clean', 'workload': 'workload', 'other': 'other' },
            skip: true,
            sideInfo: {
                title: '',
                subtitle: 'Email Meter shows you both sent and received email volumes over different time periods, helping you understand your workload.'
            }
        },
        {
            field: 'role',
            title: "What's your job role?",
            choices: utils.shuffle(VALUES[FIELDS.role].slice(0, -1)).concat([{ value: 'other', label: 'Other' }]),
            choicesClass: 'button-selector-rounded-inline',
            skip: true,
            image: 'job_role',
            sideInfo: {
                title: 'Do you reply faster than average for your position/department?',
                subtitle: 'Your answer will help us to bring you customized insights based on your job role.'
            }
        },
        {
            field: 'company_size',
            title: 'What’s your company size?',
            choices: VALUES[FIELDS.companySize],
            choicesClass: 'button-selector-rounded',
            skip: true,
            image: 'company_size',
            sideInfo: {
                title: 'Different team sizes, different needs',
                subtitle: 'Knowing your company size will help us build suggestions and insights that are unique to you.'
            }
        },
        {
            field: 'industry',
            title: 'What’s your main industry?',
            choices: utils.shuffle(VALUES[FIELDS.industry].slice(0, -1)).concat([{ value: 'other', label: 'Other' }]),
            choicesClass: 'button-selector-rounded-inline',
            skip: true,
            image: 'main_industry',
            sideInfo: {
                title: 'No two industries use email the same way',
                subtitle: 'Your answer will allow us to build custom insights and share curated success stories relevant to your industry.'
            }
        },
        {
            field: 'personal',
            title: 'Some final questions before you start',
            image: 'personal',
            sideInfo: {
                title: '',
                subtitle: 'Personal and work email is different, as is email in different countries. This information will allow us to show you more realistic comparisons.'
            }
        }
    ],
    STEPS: {
        'teamSize': 'team_size',
        'mobileInfo': 'mobile-info',
        'addTeam': 'add_team',
        'metriccs': 'metrics_to_improve',
        'role': 'role',
        'companySize': 'company_size',
        'industry': 'industry',
        'personal': 'personal'
    }
};

export const { TEAM_SIZE, questions, STEPS } = formData;
export default formData;
