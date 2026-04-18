export const STATUS = {
    LOADED: 'LOADED',
    LOADING: 'LOADING',
    ERROR: 'ERROR'
};

class MetricValueError extends Error {}

export class MetricData {
    constructor(status = STATUS.LOADING, value = null) {
        this._status = status;
        this._value = value;
    }

    get status() {
        return this._status;
    }

    set status(newStatus) {
        if (Object.keys(STATUS).includes(newStatus)) {
            this._status = newStatus;
        } else {
            throw new MetricValueError(`${newStatus} is not a valid status`);
        }
    }

    get value() {
        if (this._status !== STATUS.LOADED) throw new MetricValueError(`Metric is not yet loaded (${this._status})`);
        else return this._value;
    }

    set value(newValue) {
        this._value = newValue;
    }
}
