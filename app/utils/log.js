/* eslint-disable no-console */

const DEBUG_LOG = process.env.LOG;

export default class Log {
    static info(...args) {
        if (DEBUG_LOG) console.info(...args);
    }

    static warn(...args) {
        if (DEBUG_LOG) console.warn(...args);
    }

    static error(msg, extra) {
        if (DEBUG_LOG) console.error(msg, extra);
    }
}

/* eslint-enable no-console */
