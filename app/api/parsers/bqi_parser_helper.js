import dayjs from 'dayjs';

function proccessByDaySeries(series, dimensionName, metricName) {
    return series.reduce((acc, el) => {
        const formattedDate = dayjs.utc(el[dimensionName]).unix() * 1000;
        return Object.assign({}, acc, { [formattedDate]: el[metricName] });
    }, {});
}

function proccessByDaySeriesList(series, dimensionName, metricName) {
    const teamData = {};
    series.forEach(el => {
        if (el.address) {
            const formattedDate = dayjs.utc(el[dimensionName]).unix() * 1000;
            if (!teamData[el.address]) teamData[el.address] = {};
            teamData[el.address][formattedDate] = el[metricName];
        }
    });
    return teamData;
}

function proccessResponseTimeTrendsWeighted(series) {
    const dimensionName = 'date';
    const metricName = 'avg_reply_time';
    const countName = 'replied_emails';
    const requestData = series.reduce((acc, el) => {
        const formattedDate = dayjs.utc(el[dimensionName]).unix() * 1000;
        return Object.assign({}, acc, { [formattedDate]: { value: el[metricName], weight: el[countName] } });
    }, {});

    return requestData;
}

function proccessResponseTimeTrendsWeightedList(series) {
    const dimensionName = 'date';
    const metricName = 'avg_reply_time';
    const countName = 'replied_emails';
    const teamData = {};
    series.forEach(el => {
        if (el.address) {
            const formattedDate = dayjs.utc(el[dimensionName]).unix() * 1000;
            if (!teamData[el.address]) teamData[el.address] = {};
            teamData[el.address][formattedDate] = { value: el[metricName], weight: el[countName] };
        }
    });
    return teamData;
}

function getMetricCountOrZero(metrics, selector, value) {
    const metric = metrics.filter(item => item[selector] === value);
    if (metric.length === 0) return 0;
    else return metric[0].count;
}

function heatmapFormat(metrics) {
    const days = dayjs.en.weekdays;
    const result = metrics
        .map(item => {
            return {
                name: `${dayjs()
                    .hour(item.hour)
                    .minute(0)
                    .format('HH:mm')}`,
                data: [
                    {
                        x: days[item.weekday][0],
                        y: item.count
                    }
                ]
            };
        })
        .reduce((list, item) => {
            const found = list.find(f => f.name === item.name);
            const value = item.data[0];
            if (!found) {
                list.push({ name: item.name, data: [value] });
            } else {
                found.data.push(value);
            }
            return list;
        }, [])
        .reverse();
    return result;
}

function processTimeDataSeries(series) {
    const result = {
        '< 15m': 0,
        '1h': 0,
        '4h': 0,
        '12h': 0,
        '1d': 0,
        '2d': 0,
        '> 2d': 0
    };
    for (let i = 0; i < series.length; i++) {
        result[series[i].intervals] = series[i].count;
    }
    return result;
}

function processTopInteractionField(rawInteractions) {
    return rawInteractions.map(element => {
        return {
            email: element.email_address,
            messages: element.messages,
            responseTime: element.response_time,
            contactTime: element.best_contact_time,
            receivedMessages: element.received_messages,
            sentMessages: element.sent_messages
        };
    });
}

function processTeamStats(rawTeamStats) {
    return rawTeamStats.map(item => ({
        googleUserId: item.gmail_user_id,
        fullName: item.name,
        email: item.email,
        received: item.received,
        sent: item.sent,
        responseRate: item.response_rate,
        avgResponse: item.avg_response
    }));
}

export default {
    proccessByDaySeries,
    proccessByDaySeriesList,
    proccessResponseTimeTrendsWeighted,
    proccessResponseTimeTrendsWeightedList,
    getMetricCountOrZero,
    heatmapFormat,
    processTimeDataSeries,
    processTopInteractionField,
    processTeamStats
};
