module.exports = {
    prefix: '',
    purge: ['./app/**/*.html', './app/**/*.vue'],
    important: true,
    separator: ':',
    theme: {
        extend: {
            screens: {
                sm: { max: '768px' },
                md: '769px',
                lg: '1024px',
                xl: '1216px'
            },
            flex: {
                '1': '1 1 0%',
                auto: '1 1 auto',
                none: 'none'
            },
            cursor: {
                auto: 'auto',
                default: 'default',
                pointer: 'pointer',
                'not-allowed': 'not-allowed'
            },
            height: { full: '100%', fit: 'fit-content' },
            width: { full: '100%' },
            minWidth: theme => ({
                ...theme('spacing')
            }),
            maxWidth: theme => ({
                ...theme('spacing'),
                max: 'max-content'
            }),
            minHeight: theme => ({
                ...theme('spacing')
            }),
            maxHeight: theme => ({
                ...theme('spacing'),
                max: 'max-content'
            }),
            spacing: {
                px: '1px',
                '0': '0',
                '1': '0.25rem',
                '2': '0.5rem',
                '3': '0.75rem',
                '4': '1rem',
                '5': '1.25rem',
                '6': '1.5rem',
                '8': '2rem',
                '10': '2.5rem',
                '12': '3rem',
                '16': '4rem',
                '40': '10rem'
            },
            padding: theme => ({
                ...theme('spacing')
            }),
            margin: theme => ({
                auto: 'auto',
                '1px': '1px',
                '-1px': '-1px',
                ...theme('spacing')
            }),
            inset: theme => ({
                ...theme('spacing')
            }),
            borderWidth: {
                '0': '0'
            },
            borderRadius: {
                none: '0',
                md: '0.25rem',
                default: '6px'
            },
            boxShadow: {
                none: 'none',
                default: '0 1px 2px 0 rgba(0,0,0,.1)',
                '1': '0 1px 2px 0 rgba(0,0,0,.1)',
                '2': '0 2px 4px 0 rgba(0,0,0,.1)',
                '3': '0 4px 8px 0 rgba(0,0,0,.1)',
                '4': '0 12px 8px 0 rgba(0,0,0,.1)',
                '5': '0 24px 8px 0 rgba(0,0,0,.1)'
            },
            fontFamily: {
                'inter': ['Inter', 'sans-serif']
            },
            fontSize: {
                '2xs': '.625rem'
            }
        }
    },
    variants: {
        alignContent: [],
        alignItems: [],
        alignSelf: [],
        borderWidth: [],
        boxShadow: ['hover'],
        cursor: [],
        flex: [],
        flexDirection: ['responsive'],
        flexGrow: [],
        flexWrap: [],
        justifyContent: ['responsive'],
        margin: ['responsive'],
        overflow: [],
        padding: [],
        position: [],
        textColor: ['hover'],
        textDecoration: ['hover'],
        userSelect: [],
        width: ['responsive'],
        wordBreak: []
    },
    corePlugins: [
        'alignContent',
        'alignItems',
        'alignSelf',
        'borderRadius',
        'borderWidth',
        'boxShadow',
        'cursor',
        'display',
        'flex',
        'flexDirection',
        'flexGrow',
        'flexWrap',
        'fontFamily',
        'fontSize',
        'fontWeight',
        'gap',
        'gridColumn',
        'gridColumnStart',
        'gridColumnEnd',
        'gridTemplateColumns',
        'height',
        'inset',
        'lineHeight',
        'justifyContent',
        'margin',
        'minHeight',
        'minWidth',
        'maxHeight',
        'maxWidth',
        'outline',
        'overflow',
        'opacity',
        'padding',
        'placeholderColor',
        'position',
        'textAlign',
        'textColor',
        'textDecoration',
        'userSelect',
        'width',
        'whitespace',
        'wordBreak',
        'zIndex'
    ],
    plugins: []
};
