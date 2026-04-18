import dayjs from 'dayjs';

import dateHelpers from '../utils/date_helpers';

function getDateFilter(prev = false) {
    const today = dayjs.utc();
    let date;
    let maxDate = null;
    let d;
    if (today.get('date') > 8 && !prev) {
        d = today.subtract(1, 'month');
        date = d.unix() * 1000;
    } else {
        d = today.subtract(2, 'month');
        date = d.unix() * 1000;
    }
    maxDate = d.format('YYYY-MM');
    const dateFilter = dateHelpers.getPeriodSpan(date, 'month');
    date = dayjs(date);
    return { date: date, dateFilter: dateFilter, maxDate: maxDate, monthName: d.format('MMMM-YYYY') };
}

export default {
    getDateFilter
};
