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

const origin = ['http://localhost:8123', 'http://localhost:8124', 'http://viti.site:8123', 'http://viti.site:8124'];
const interfaceHost = (networkInterfaces.en0 || [])
    .concat(networkInterfaces.eth0 || [])
    .reverse()
    .pop();
if (interfaceHost) origin.concat(`http://${interfaceHost.address}:8123`);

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

function registerApi() {
    let endpoints = Object.assign({}, apiEndpoints.team, apiEndpoints.premium, apiEndpoints.basic, apiEndpoints.metrics, apiEndpoints.referral);
    const routes = Object.keys(endpoints);
    for (const endpoint of routes) {
        app.get(endpoint, (req, res) => {
            const extraApiData = extraApis
                .filter(apiName => Object.keys(apiEndpoints[apiName]).length > 0)
                .reduce((obj, apiName) => {
                    return Object.assign(obj, apiEndpoints[apiName]);
                }, {});
            endpoints = Object.assign({}, endpoints, extraApiData);
            const querystringParams = req.query;
            const whitelistedParamenters = ['group_by', 'unit', 'kind'];
            const queryFiltered = Object.keys(querystringParams)
                .filter(k => whitelistedParamenters.includes(k))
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
            registerApi();
        } else {
            app.use(
                '/',
                proxy(req => {
                    const isBQIP = req.path.match(/\/bqi/);
                    if (isBQIP) return 'http://localhost:18888';
                    return 'http://localhost:8020';
                })
            );
        }
        return new Promise(resolve => {
            server = app.listen(port, () => {
                resolve();
            });
        });
    },
    close() {
        if (server) server.close();
    }
};

if (require.main === module) {
    toExport.start(8022, false);
}

module.exports = toExport;
