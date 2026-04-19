const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const path = require('path');
const proxy = require('express-http-proxy');
const qs = require('querystring');
const os = require('os');

const networkInterfaces = os.networkInterfaces();

const apiEndpoints = {
    basic: require('./config_basic').api,
    premium: require('./config_premium').api,
    team: require('./config_team').api,
    metrics: require('./config_bqi').api
};
const app = express();

const origin = [
    'http://localhost:8123',
    'http://localhost:8124',
    'http://127.0.0.1:8123',
    'http://127.0.0.1:8124',
    'http://[::1]:8123',
    'http://[::1]:8124',
    'http://viti.site:8123',
    'http://viti.site:8124'
];
const interfaceHost = (networkInterfaces.en0 || [])
    .concat(networkInterfaces.eth0 || [])
    .reverse()
    .pop();
if (interfaceHost && interfaceHost.address) {
    origin.push(`http://${interfaceHost.address}:8123`, `http://${interfaceHost.address}:8124`);
}

app.use(
    cors({
        origin,
        optionsSuccessStatus: 200,
        credentials: true
    })
);
app.use(bodyParser.json());

const templatesFolder = '../../dist/tests';
const staticFolder = '../../dist/tests';

let responseThrottling = 0;
const mainAppUrls = [
    '/',
    '/report',
    '/referral',
    '/report/weekly',
    '/report/monthly',
    '/report/custom',
    '/get-premium',
    '/get-premium/finish',
    '/get-premium/select-product',
    '/settings',
    '/settings/*',
    '/account',
    '/coming-soon',
    '/cancelled',
    '/team',
    '/team/*',
    '/year22',
    '/custom-metrics',
    '/custom-metrics/*'
];
const config = {
    file: 'index.html',
    urls: mainAppUrls
};

app.use(express.static(path.join(__dirname, staticFolder)));

function registerPages() {
    app.get(config.urls, (req, res) => {
        res.sendFile(path.join(__dirname, templatesFolder, config.file));
    });
}

let extraApis = [];

/** Django serves this for real auth; the dummy has no login UI — bounce back to the Vite app. */
function registerDummyAuthRoutes() {
    const handler = (req, res) => {
        const nextParam = req.query.next;
        let dest = 'http://localhost:8123/';
        if (typeof nextParam === 'string' && nextParam.length > 0) {
            try {
                const u = new URL(nextParam);
                const okHost = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]' || u.hostname === '::1';
                const okPort = !u.port || u.port === '8123' || u.port === '8124';
                if (u.protocol === 'http:' && okHost && okPort) {
                    dest = nextParam;
                }
            } catch {
                /* keep default */
            }
        }
        res.redirect(302, dest);
    };
    app.get('/login/basic', handler);
    app.get('/login/basic/', handler);
}

function registerApi() {
    let endpoints = Object.assign({}, apiEndpoints.team, apiEndpoints.premium, apiEndpoints.basic, apiEndpoints.metrics, ...(apiEndpoints.referral ? [apiEndpoints.referral] : []));
    const routes = Object.keys(endpoints);
    for (const endpoint of routes) {
        app.get(endpoint, (req, res) => {
            const extraApiData = extraApis
                .filter((apiName) => apiEndpoints[apiName] && Object.keys(apiEndpoints[apiName]).length > 0)
                .reduce((obj, apiName) => {
                    return Object.assign(obj, apiEndpoints[apiName]);
                }, {});
            endpoints = Object.assign({}, endpoints, extraApiData);
            const querystringParams = req.query;
            const whitelistedParamenters = ['group_by', 'unit', 'kind'];
            const queryFiltered = Object.keys(querystringParams)
                .filter((k) => whitelistedParamenters.includes(k))
                .reduce((a, k) => Object.assign({}, a, { [k]: querystringParams[k] }), {});
            if (Object.keys(queryFiltered).length === 0) {
                setTimeout(() => res.json(endpoints[endpoint]), responseThrottling);
            } else {
                const stringParams = qs.stringify(queryFiltered);
                if (endpoints[endpoint][stringParams]) {
                    setTimeout(() => res.json(endpoints[endpoint][stringParams]), responseThrottling);
                } else {
                    setTimeout(() => res.json(endpoints[endpoint]), responseThrottling);
                }
            }
        });
    }

    // Load waffle dummy data
    app.get(['/wafflejs'], (req, res) => {
        res.sendFile(path.join(__dirname, 'dummy_data', 'dummywaffle'));
    });
}

let server;
const toExport = {
    start(port = 8021, isTest) {
        const args = process.argv.slice(2);
        const isDummy = args[0] === '--dummy';
        app.get('/rol-switch/', (req, res) => {
            const tiers = req.query.tiers;
            extraApis = tiers.split(',');
            res.status(200).send();
        });
        app.get('/slow/', (req, res) => {
            const ms = Number.parseInt(req.query.ms);
            responseThrottling = ms;
            res.status(200).send();
        });
        registerPages();
        if (isTest || isDummy) {
            registerDummyAuthRoutes();
            registerApi();
        } else {
            app.use(
                '/',
                proxy((req) => {
                    const isBQIP = req.path.match(/\/bqi/);
                    if (isBQIP) return 'http://localhost:18888';
                    return 'http://localhost:8020';
                })
            );
        }
        return new Promise((resolve, reject) => {
            server = app.listen(port);
            server.once('listening', () => {
                // eslint-disable-next-line no-console
                console.log(`Dummy API: http://localhost:${port}/ (Ctrl+C to stop)`);
                resolve();
            });
            server.once('error', (err) => {
                if (err.code === 'EADDRINUSE') {
                    // eslint-disable-next-line no-console
                    console.error(
                        `\nPort ${port} is already in use — a dummy (or other service) is probably already running.\n` +
                            'You do not need a second instance for the Vite app.\n' +
                            `To free the port (Windows): netstat -ano | findstr :${port}   then   taskkill /PID <pid> /F\n`
                    );
                }
                reject(err);
            });
        });
    },
    close() {
        if (server) server.close();
    }
};

if (require.main === module) {
    const port = Number.parseInt(process.env.DUMMY_API_PORT || '8022', 10);
    toExport.start(port, false).catch((err) => {
        if (err && err.code === 'EADDRINUSE') {
            process.exit(0);
        }
        process.exit(1);
    });
}

module.exports = toExport;
