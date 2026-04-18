const BENCHMARKS_CAT = {
    global: 'global',
    industry: 'industry',
    role: 'role',
    companySize: 'companySize',
    country: 'country',
    use: 'use',
    workArea: 'workArea'
};

const BENCHMARKS = {
    global: { label: 'Global', category: BENCHMARKS_CAT.global },
    industry: { label: 'Your Industry', category: BENCHMARKS_CAT.industry },
    role: { label: 'Your Role', category: BENCHMARKS_CAT.role },
    companySize: { label: 'Companies of a Similar Size', category: BENCHMARKS_CAT.companySize }
};

const CATEGORY_VALUES = {
    'hr': { label: 'HR' },
    'c_level': { label: 'C-Level' },
    'engineering_data': { label: 'Engineering/Data' },
    '1_10': { label: '1-10 employee company' },
    '11_50': { label: '11-50 employee company' },
    '51_200': { label: '51-200 employee company' },
    'plus_200': { label: '200+ employee company' },
    'ngo': { label: 'NGO' },
    'it': { label: 'IT' }
};

export { BENCHMARKS, BENCHMARKS_CAT, CATEGORY_VALUES };
