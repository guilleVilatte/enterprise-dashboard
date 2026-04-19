const FIELDS = {
    teamSize: 'teamSize',
    role: 'role',
    companySize: 'company_size',
    industry: 'industry',
    country: 'country',
    use: 'use',
    workArea: 'workArea'
};

const QUESTIONS = {
    [FIELDS.role]: 'What’s your job role?',
    [FIELDS.industry]: 'What’s your main industry?',
    [FIELDS.companySize]: 'What’s your company size?',
    [FIELDS.country]: 'Where do you live?',
    [FIELDS.use]: 'Is this email address personal or used for work?',
    [FIELDS.workArea]: 'Who do you communicate the most with?'
};

const VALUES = {
    [FIELDS.teamSize]: [
        { label: 'Only one account', value: '1' },
        { label: 'Between 2 and 15 accounts', value: '2_15' },
        { label: 'Over 15 accounts', value: 'plus15' },
        { label: 'Shared inboxes', value: 'shared_mb' }
    ],
    [FIELDS.role]: [
        { label: 'IT', value: 'it' },
        { label: 'Sales Rep', value: 'sales_rep' },
        { label: 'Sales Manager', value: 'sales_manager' },
        { label: 'HR', value: 'hr' },
        { label: 'C-Level', value: 'c_level' },
        { label: 'Upper Management', value: 'upper_management' },
        { label: 'Engineering/Data', value: 'engineering_data' },
        { label: 'Marketing', value: 'marketing' },
        { label: 'Customer Service Rep', value: 'customer_service_rep' },
        { label: 'Operations', value: 'operations' },
        { label: 'Legal', value: 'legal' },
        { label: 'Customer Service Manager', value: 'customer_service_manager' },
        { label: 'Assistant', value: 'assistant' },
        { label: 'Virtual Assistant', value: 'virtual_assistant' },
        { label: 'Other', value: 'other' }
    ],
    [FIELDS.companySize]: [
        { label: 'Between 1 and 10 employees', value: '1_10' },
        { label: '11 to 50 employees', value: '11_50' },
        { label: '51 to 200 employees', value: '51_200' },
        { label: 'More than 200 employees', value: 'plus_200' }
    ],
    [FIELDS.industry]: [
        { label: 'Computer Software', value: 'computer_software' },
        { label: 'Financial Service', value: 'financial_service' },
        { label: 'NGO', value: 'ngo' },
        { label: 'IT', value: 'it' },
        { label: 'Logistics and Supply Chain', value: 'logistics' },
        { label: 'Manufacturing', value: 'manufactoring' },
        { label: 'Hospitality', value: 'hospitality' },
        { label: 'Management Consultancy', value: 'management_consultancy' },
        { label: 'Communications', value: 'communications' },
        { label: 'Healthcare', value: 'healthcare' },
        { label: 'Legal', value: 'legal' },
        { label: 'Education', value: 'education' },
        { label: 'Higher Education', value: 'higher_education' },
        { label: 'Other', value: 'other' }
    ],
    [FIELDS.metricsToImprove]: [
        { label: 'Respond to messages quicker', value: 'respond_quicker' },
        { label: 'Measure workload', value: 'workload' },
        { label: 'Spend less time with email', value: 'reduce_usage' },
        { label: 'Clean and organize my inbox', value: 'clean_inbox' },
        { label: 'Other', value: 'other' }
    ],
    [FIELDS.use]: [
        { label: 'Personal', value: 'personal' },
        { label: 'Work', value: 'work' }
    ],
    [FIELDS.workArea]: [
        { label: 'Clients', value: 'client-facing' },
        { label: 'Co-workers', value: 'internal' },
        { label: 'Mixed usage', value: 'mixed' }
    ]
};
export { FIELDS, QUESTIONS, VALUES };
