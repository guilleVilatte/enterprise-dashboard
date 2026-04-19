const EDIT_ACTIONS = {
    create: 'create',
    delete: 'delete',
    editName: 'metricName',
    editBaseMetric: 'metricSelector',
    editFilters: 'filters',
    editTeam: 'teamMembers',
    duplicate: 'duplicate'
};

const TRIGGER_OPERATORS = [
    { value: 'gt', text: 'Is above' },
    { value: 'ge', text: 'Is above or equal to' },
    { value: 'lt', text: 'Is below' },
    { value: 'le', text: 'Is below or equal to' },
    { value: 'eq', text: 'Is equal to' }
];

const PERIOD_OPTIONS = [
    { value: 24 * 3600, text: 'Day' },
    { value: 7 * 24 * 3600, text: 'Week' },
    { value: 30 * 24 * 3600, text: 'Month' }
];

export { EDIT_ACTIONS, PERIOD_OPTIONS, TRIGGER_OPERATORS };
