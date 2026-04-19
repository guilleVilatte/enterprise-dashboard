import dayjs from 'dayjs';

import UserStore from '../../store/user_store';
import { parseQueryString, stringifyQuery } from '../../utils/query_params';
import AdvancedFilters from './advanced_filters';
import DateFilter from './date_filter';
import UsersFilter from './users_filter';

const AdvancedFiltersList = Object.keys(AdvancedFilters).reduce((acc, el) => {
    const newEl = el === undefined ? {} : { [AdvancedFilters[el].id]: AdvancedFilters[el] };
    return Object.assign({}, acc, newEl);
}, {});

const GLOBAL_SETTINGS_FILTERS = { 'automated': 'exclude_automated' };
// TODO: Move this file to other path

export default class FilterUtils {
    static parseUrl(query) {
        return {
            dateFilter: this._parseDateFilter(query),
            usersFilter: this._parseUserFilter(query),
            advancedFilters: this._parseAdvancedFilters(query)
        };
    }

    static parseBqiParams(query) {
        const advancedFilters = this._parseAdvancedFiltersBqi(query);
        return {
            dateFilter: this._parseDateFilter(query),
            usersFilter: this._parseUserFilter(query),
            advancedFilters: this.flattenAdvancedFilters(advancedFilters)
        };
    }

    static serializeParams(filters) {
        const temp = {};
        filters.forEach((el) => {
            Object.keys(el).forEach((k) => {
                if (temp[k]) temp[k] = `${temp[k]},${el[k]}`;
                else temp[k] = el[k];
            });
        });
        return [temp];
    }

    static flattenFilters(filters) {
        return this.baseFlattenFilters('serialize', filters);
    }

    static flattenFiltersBqi(filters) {
        return this.baseFlattenFilters('bqiSerialize', filters);
    }

    static _parseDateFilter(parsedQs) {
        const rawFrom = parsedQs?.timestamp_from;
        const rawTo = parsedQs?.timestamp_to;
        const fromUnix = Number(Array.isArray(rawFrom) ? rawFrom[0] : rawFrom);
        const toUnix = Number(Array.isArray(rawTo) ? rawTo[0] : rawTo);
        const tsFrom = dayjs.unix(fromUnix);
        const tsTo = dayjs.unix(toUnix);
        if (!tsFrom.isValid() || !tsTo.isValid()) return null;
        else return new DateFilter(tsFrom.unix(), tsTo.unix());
    }

    static _parseUserFilter(parsedQs) {
        const usersIds = parsedQs[UsersFilter.id];
        if (!usersIds || usersIds.length === 0) return null;
        const filter = new UsersFilter();
        filter.parse(usersIds);
        return filter;
    }

    static _parseElementName(element) {
        const parts = element.split('_');
        if (Object.keys(AdvancedFilters.ExclusiveAdvancedFilter.excludedOptions).includes(parts[0])) {
            return parts[1];
        } else {
            return parts[0];
        }
    }

    /**
     *
     * @param {string} element
     * @param {string} value
     */

    static _parseElementNameBqi(element, value) {
        if (element.endsWith('label__is') && ['TRASHED', 'INBOX'].includes(value)) return AdvancedFilters.StatusFilter.id;
        else if (value.includes('CATEGORY')) return AdvancedFilters.GmailTabFilter.id;
        const parts = element.split('__');
        return (parts[parts.length - 2] ?? parts[parts.length - 1]).split('_')[0];
    }

    static _parseAdvancedFilters(rawElements) {
        return Object.keys(rawElements)
            .map((el) => {
                const elementName = this._parseElementName(el);
                if (AdvancedFiltersList[elementName]) {
                    const filter = new AdvancedFiltersList[elementName]({});
                    filter.parse(rawElements[el], el);
                    return filter;
                } else return null;
            })
            .filter((f) => Boolean(f));
    }

    static _parseAdvancedFiltersBqi(rawElements) {
        const singleFilters = [];
        Object.keys(rawElements).forEach((e) => {
            if (e.includes('timestamp')) singleFilters.push({ [e]: rawElements[e] });
            else {
                rawElements[e].split(',').forEach((val) => {
                    singleFilters.push({ [e]: val });
                });
            }
        });

        return singleFilters
            .map((el) => {
                const element = Object.entries(el)[0];
                if (['timestamp_from', 'timestamp_to', 'user_ids'].includes(element[0])) return null;
                const elementName = this._parseElementNameBqi(element[0], element[1]);
                if (AdvancedFiltersList[elementName]) {
                    const filter = new AdvancedFiltersList[elementName]({});
                    filter.bqiParse(element[1], element[0]);
                    return filter;
                } else return null;
            })
            .filter((f) => Boolean(f));
    }

    static baseFlattenFilters(flattenMethodName, filters) {
        const rawQuery = [filters.dateFilter, filters.usersFilter, ...(filters.advancedFilters || [])]
            .filter(Boolean)
            .map((f) => f[flattenMethodName]())
            .filter(Boolean)
            .join('&');

        const parsedQuery = parseQueryString(rawQuery);

        const cleanQuery = Object.keys(parsedQuery).reduce((acc, elem) => {
            if (parsedQuery[elem] instanceof Array) {
                const allElements = parsedQuery[elem].join(',').split(',');
                const deduplicated = new Set(allElements);
                acc[elem] = Array.from(deduplicated).join(',');
            } else acc[elem] = parsedQuery[elem];
            return acc;
        }, {});
        return stringifyQuery(cleanQuery);
    }

    static flattenAdvancedFilters(filters) {
        const appliedFilters = [];

        filters.forEach((filter) => {
            if (
                !filter.multipleValues ||
                !appliedFilters.find((appliedFilter) => {
                    if (filter && appliedFilter.name === filter.name && appliedFilter.target === filter.target && appliedFilter.excluded === filter.excluded) {
                        appliedFilter.value = appliedFilter.value.concat(filter.value);
                        return true;
                    }
                    return false;
                })
            ) {
                appliedFilters.push(filter);
            }
        });
        return appliedFilters;
    }

    static splitAdvancedFilters(filters) {
        const appliedFilters = [];
        filters.forEach((filter) => {
            if (!filter.multipleValues && filter.value.length > 1) {
                for (const val in filter.value) {
                    if (filter.value[val]) {
                        const tempMyObj = new AdvancedFiltersList[filter.name]({ excluded: filter.excluded, value: [filter.value[val]] });
                        appliedFilters.push(tempMyObj);
                    }
                }
            } else {
                appliedFilters.push(filter);
            }
        });
        return appliedFilters;
    }

    static globalSettingsFilters() {
        const settingFilters = [];
        const globalSettings = UserStore.state.user.config.queryGlobalSettings;
        Object.keys(globalSettings).forEach((key) => {
            if (globalSettings[key].active) settingFilters.push(new AdvancedFiltersList[globalSettings[key].type]({ value: [globalSettings[key].setValue] }));
        });
        if (settingFilters.length > 0) return `&${this.flattenFiltersBqi({ advancedFilters: settingFilters })}`;
        else return '';
    }

    static cleanSettings(filters) {
        if (!filters || !filters.length) return [];
        const globalSettings = UserStore.state.user.config.queryGlobalSettings;
        const cleanFilters = [];
        filters.forEach((filter) => {
            const settingFilter = Object.keys(GLOBAL_SETTINGS_FILTERS).includes(filter.name) && globalSettings[GLOBAL_SETTINGS_FILTERS[filter.name]]?.active;
            if (!settingFilter) {
                cleanFilters.push(filter);
            }
        });
        return cleanFilters;
    }

    static cleanUrlSettings(f) {
        const globalSettings = UserStore.state.user.config.queryGlobalSettings;
        const cleanFilters = {};
        Object.keys(f).forEach((filter) => {
            const settingFilter = Object.keys(GLOBAL_SETTINGS_FILTERS).includes(filter) && globalSettings[GLOBAL_SETTINGS_FILTERS[filter]]?.active;
            if (!settingFilter) {
                cleanFilters[filter] = f[filter];
            }
        });
        return cleanFilters;
    }
}
