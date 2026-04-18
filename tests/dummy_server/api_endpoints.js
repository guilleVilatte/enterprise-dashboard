module.exports = {
    basic: JSON.parse(JSON.stringify(require('./config_basic').api)),
    premium: JSON.parse(JSON.stringify(require('./config_premium').api)),
    team: JSON.parse(JSON.stringify(require('./config_team').api)),
    getEndpoint(tier, endpoint) {
        return JSON.parse(JSON.stringify(this[tier][endpoint]));
    }
};
