const dummyServer = require('./dummy_server/dummy_server');
const Wendigo = require('wendigo');
const WendigoVuePlugin = require('wendigo-vue-plugin');

before(async () => {
    Wendigo.registerPlugin(WendigoVuePlugin);
    return dummyServer.start(8021, true);
});

after(async () => {
    dummyServer.close();
    await Wendigo.stop();
});
