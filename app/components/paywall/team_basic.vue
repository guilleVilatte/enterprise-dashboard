<template>
    <div>
        <div class="flex items-center">
            <h1>My Team</h1>
            <pill class="ml-3" type="team" :animated="false">TEAMS FEATURE</pill>
        </div>

        <hr />

        <div :class="{ 'card rounded-md shadow-md p-2': !isMobileOrTablet }">
            <div :class="{ 'p-4': !isMobileOrTablet }">
                <div v-if="!isMobileOrTablet">
                    <h2>Team View</h2>
                    <hr />
                </div>
                <div class="metrics-container">
                    <div v-if="!isMobileOrTablet" class="grid grid-cols-5">
                        <div v-for="{ icon, text } in headers" :key="text" class="flex flex-col items-center">
                            <!-- eslint-disable-next-line vue/no-v-html -->
                            <div class="icon-container" v-html="icon"></div>
                            <div class="flex justify-center mt-2">
                                <span class="column-title">{{ text }}</span>
                                <!-- eslint-disable-next-line vue/no-v-html -->
                                <div class="filter-icon-container ml-2" v-html="ICONS.filter"></div>
                            </div>
                        </div>
                    </div>
                    <hr v-if="!isMobileOrTablet" />
                    <div :class="{ 'grid grid-cols-5': !isMobileOrTablet, 'card rounded-md shadow-md': isMobileOrTablet }">
                        <div :class="{ 'flex flex-col p-4': isMobileOrTablet }">
                            <span class="has-text-black font-semibold" :class="{ 'text-sm': isMobileOrTablet }">{{ userInfo.name }}</span>
                            <span :class="{ 'text-sm': isMobileOrTablet }">{{ userInfo.email }}</span>
                        </div>
                        <hr v-if="isMobileOrTablet" class="m-0" />
                        <div :class="{ 'col-span-4 grid grid-cols-4': !isMobileOrTablet, 'p-4': isMobileOrTablet }">
                            <div class="flex items-center justify-center">
                                <div :class="{ 'flex-1': isMobileOrTablet }">
                                    <span v-if="isMobileOrTablet" class="text-sm">{{ headers[0].text }}</span>
                                </div>
                                <div class="flex" :class="{ 'items-center': isMobileOrTablet }">
                                    <span v-if="isMetricsReady" class="text-xl font-semibold">{{ currentPeriodData.totalEmailsReceived }}</span>
                                    <skeleton v-else class="mr-2" :x="56" :y="30"></skeleton>
                                    <i
                                        v-if="isMetricsReady"
                                        class="em-icon text-sm ml-2"
                                        :class="comparations.totalEmailsReceived.positive ? 'arrow-up text-success-300' : 'arrow-down text-error-300'"
                                    ></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <span v-if="isMetricsReady" class="text-xs" :class="comparations.totalEmailsReceived.positive ? 'text-success-300' : 'text-error-300'"
                                            >{{ comparations.totalEmailsReceived.text }}%</span
                                        >
                                        <skeleton v-else :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex items-center justify-center" :class="{ 'mt-3': isMobileOrTablet }">
                                <div :class="{ 'flex-1': isMobileOrTablet }">
                                    <span v-if="isMobileOrTablet" class="text-sm">{{ headers[1].text }}</span>
                                </div>
                                <div class="flex" :class="{ 'items-center': isMobileOrTablet }">
                                    <span v-if="isMetricsReady" class="text-xl font-semibold">{{ currentPeriodData.totalEmailsSent }}</span>
                                    <skeleton v-else class="mr-2" :x="56" :y="30"></skeleton>
                                    <i
                                        v-if="isMetricsReady"
                                        class="em-icon text-sm ml-2"
                                        :class="comparations.totalEmailsSent.positive ? 'arrow-up text-success-300' : 'arrow-down text-error-300'"
                                    ></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <span v-if="isMetricsReady" class="text-xs" :class="comparations.totalEmailsSent.positive ? 'text-success-300' : 'text-error-300'"
                                            >{{ comparations.totalEmailsSent.text }}%</span
                                        >
                                        <skeleton v-else :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex items-center justify-center" :class="{ 'mt-3': isMobileOrTablet }">
                                <div :class="{ 'flex-1': isMobileOrTablet }">
                                    <span v-if="isMobileOrTablet" class="text-sm">{{ headers[2].text }}</span>
                                </div>
                                <div class="flex" :class="{ 'items-center': isMobileOrTablet }">
                                    <span v-if="isMetricsReady" class="text-xl font-semibold">{{ currentPeriodData.responseRate.toFixed(0) }}%</span>
                                    <skeleton v-else class="mr-2" :x="36" :y="30"></skeleton>
                                    <i v-if="isMetricsReady" class="em-icon text-sm ml-2" :class="comparations.responseRate.positive ? 'arrow-up text-success-300' : 'arrow-down text-error-300'"></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <span v-if="isMetricsReady" class="text-xs" :class="comparations.responseRate.positive ? 'text-success-300' : 'text-error-300'"
                                            >{{ comparations.responseRate.text }}%</span
                                        >
                                        <skeleton v-else :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex items-center justify-center" :class="{ 'mt-3': isMobileOrTablet }">
                                <div :class="{ 'flex-1': isMobileOrTablet }">
                                    <span v-if="isMobileOrTablet" class="text-sm">{{ headers[3].text }}</span>
                                </div>
                                <div class="flex" :class="{ 'items-center': isMobileOrTablet }">
                                    <span v-if="isMetricsReady" class="text-xl font-semibold">{{ formatDate(currentPeriodData.averageResponseTime) }}</span>
                                    <skeleton v-else class="mr-2" :x="90" :y="30"></skeleton>
                                    <i
                                        v-if="isMetricsReady"
                                        class="em-icon text-sm ml-2"
                                        :class="comparations.averageResponseTime.positive ? 'arrow-up text-error-300' : 'arrow-down text-success-300'"
                                    ></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <span v-if="isMetricsReady" class="text-xs" :class="comparations.averageResponseTime.positive ? 'text-error-300' : 'text-success-300'"
                                            >{{ comparations.averageResponseTime.text }}%</span
                                        >
                                        <skeleton v-else :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr v-if="!isMobileOrTablet" />
                    <div :class="{ 'grid grid-cols-5': !isMobileOrTablet, 'card rounded-md shadow-md mt-3': isMobileOrTablet }">
                        <div :class="{ 'p-4': isMobileOrTablet }">
                            <skeleton :animated="false" :x="isMobileOrTablet ? 75 : 140" :y="22"></skeleton>
                            <skeleton :animated="false" class="mt-1" :x="isMobileOrTablet ? 162 : 150" :y="isMobileOrTablet ? 21 : 17"></skeleton>
                        </div>
                        <hr v-if="isMobileOrTablet" class="m-0" />
                        <div :class="{ 'col-span-4 grid grid-cols-4': !isMobileOrTablet, 'p-4 flex flex-col': isMobileOrTablet }">
                            <div :class="{ 'flex flex-row mt-3': isMobileOrTablet }">
                                <div v-if="isMobileOrTablet" class="flex-1">
                                    <skeleton :animated="false" :x="132" :y="21"></skeleton>
                                </div>
                                <div class="flex items-center justify-center">
                                    <skeleton :animated="false" :x="isMobileOrTablet ? 52 : 14" :y="30"></skeleton>
                                    <i class="em-icon arrow-down text-error-300 text-sm ml-2"></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <skeleton :animated="false" :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>

                            <div :class="{ 'flex flex-row mt-3': isMobileOrTablet }">
                                <div v-if="isMobileOrTablet" class="flex-1">
                                    <skeleton :animated="false" :x="102" :y="21"></skeleton>
                                </div>
                                <div class="flex items-center justify-center">
                                    <skeleton :animated="false" :x="isMobileOrTablet ? 52 : 14" :y="30"></skeleton>
                                    <i class="em-icon arrow-up text-success-300 text-sm ml-2"></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <skeleton :animated="false" :x="isMobileOrTablet ? 31 : 35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>

                            <div :class="{ 'flex flex-row mt-3': isMobileOrTablet }">
                                <div v-if="isMobileOrTablet" class="flex-1">
                                    <skeleton :animated="false" :x="99" :y="21"></skeleton>
                                </div>
                                <div class="flex items-center justify-center">
                                    <skeleton :animated="false" :x="isMobileOrTablet ? 56 : 14" :y="30"></skeleton>
                                    <i class="em-icon arrow-down text-error-300 text-sm ml-2"></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <skeleton :animated="false" :x="35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>

                            <div :class="{ 'flex flex-row mt-3': isMobileOrTablet }">
                                <div v-if="isMobileOrTablet" class="flex-1">
                                    <skeleton :animated="false" :x="134" :y="21"></skeleton>
                                </div>
                                <div class="flex items-center justify-center">
                                    <skeleton :animated="false" :x="isMobileOrTablet ? 37 : 56" :y="30"></skeleton>
                                    <i class="em-icon arrow-down text-error-300 text-sm ml-2"></i>
                                    <div class="flex flex-col" :class="{ 'w-10 items-end': isMobileOrTablet, 'ml-2': !isMobileOrTablet }">
                                        <skeleton :animated="false" :x="isMobileOrTablet ? 31 : 35" :y="18"></skeleton>
                                        <span class="text-xxs font-semibold">AVG</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr v-if="!isMobileOrTablet" />
                    <div v-if="!isMobileOrTablet" class="grid grid-cols-5">
                        <div>
                            <skeleton :animated="false" :x="140" :y="22"></skeleton>
                            <skeleton :animated="false" class="mt-1" :x="150" :y="17"></skeleton>
                        </div>
                        <div class="flex items-center justify-center">
                            <skeleton :animated="false" :x="56" :y="30"></skeleton>
                            <i class="em-icon arrow-down text-success-300 text-sm mx-2"></i>
                            <div class="flex flex-col">
                                <skeleton :animated="false" :x="25" :y="18"></skeleton>
                                <span class="text-xxs font-semibold">AVG</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-center">
                            <skeleton :animated="false" :x="36" :y="30"></skeleton>
                            <i class="em-icon arrow-down text-error-300 text-sm mx-2"></i>
                            <div class="flex flex-col">
                                <skeleton :animated="false" :x="31" :y="18"></skeleton>
                                <span class="text-xxs font-semibold">AVG</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-center">
                            <skeleton :animated="false" :x="14" :y="30"></skeleton>
                            <i class="em-icon arrow-up text-success-300 text-sm mx-2"></i>
                            <div class="flex flex-col">
                                <skeleton :animated="false" :x="35" :y="18"></skeleton>
                                <span class="text-xxs font-semibold">AVG</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-center">
                            <skeleton :animated="false" :x="14" :y="30"></skeleton>
                            <i class="em-icon arrow-down text-error-300 text-sm mx-2"></i>
                            <div class="flex flex-col">
                                <skeleton :animated="false" :x="35" :y="18"></skeleton>
                                <span class="text-xxs font-semibold">AVG</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                class="background-gray-900 rounded-md has-text-gray-300"
                :class="{ 'grid grid-cols-2 gap-12 py-10 px-8': !isMobileOrTablet, 'p-4 sticky mt-3 -mx-1 left-0 bottom-16': isMobileOrTablet }"
            >
                <div>
                    <h2 class="font-semibold" :class="{ 'text-2xl': !isMobileOrTablet, 'text-lg': isMobileOrTablet }">Looks like it’s just you!</h2>
                    <h3 :class="{ 'text-2xl': !isMobileOrTablet, 'text-lg': isMobileOrTablet }">Upgrade to Teams to monitor multiple inboxes</h3>
                    <p :class="{ 'text-sm': isMobileOrTablet }" class="mt-2">You’ll be able to quickly check in on your team, so you can see who is overloaded and who might be able to lend a hand.</p>
                    <router-link tag="button" :to="{ path: ctaLink }" class="button is-premium border-0 px-4 py-2 font-semibold" :class="{ 'mt-6': !isMobileOrTablet, 'mt-4': isMobileOrTablet }"
                        >Upgrade to Teams</router-link
                    >
                </div>
                <div v-if="!isMobileOrTablet">
                    <div v-for="({ icon, title, text }, i) in perks" :key="title" class="flex items-center" :class="{ 'mt-4': i !== 0 }">
                        <!-- eslint-disable-next-line vue/no-v-html -->
                        <div class="mr-4" v-html="icon"></div>
                        <div class="flex flex-col">
                            <span class="text-xs font-semibold">{{ title }}</span>
                            <span class="text-xs">{{ text }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import METRIC_TYPE from '../../models/metric_type';
import dateHelpers from '../../utils/date_helpers';
import Pill from '../base/pill.vue';
import Skeleton from '../base/skeleton.vue';

const ICONS = {
    /* eslint-disable max-len */
    teamMember: `<svg width="21" height="20" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd"d="M10.5 12C12.7091 12 14.5 10.2091 14.5 8C14.5 5.79086 12.7091 4 10.5 4C8.29086 4 6.5 5.79086 6.5 8C6.5 10.2091 8.29086 12 10.5 12ZM10.5 10C11.6046 10 12.5 9.10457 12.5 8C12.5 6.89543 11.6046 6 10.5 6C9.39543 6 8.5 6.89543 8.5 8C8.5 9.10457 9.39543 10 10.5 10Z" fill="#545A63"/><path fill-rule="evenodd" clip-rule="evenodd"d="M17.098 14.5253C16.7009 15.1032 16.2298 15.6263 15.6984 16.081C14.1064 15.3857 12.3483 15 10.5 15C8.65174 15 6.89357 15.3857 5.30158 16.081C5.0163 15.8369 4.7484 15.5731 4.5 15.2916C4.28571 15.0489 4.08592 14.793 3.90199 14.5253C5.89313 13.5485 8.13251 13 10.5 13C12.8675 13 15.1069 13.5485 17.098 14.5253Z" fill="#545A63"/><path fill-rule="evenodd" clip-rule="evenodd"d="M10.5 20C16.0228 20 20.5 15.5228 20.5 10C20.5 4.47715 16.0228 0 10.5 0C4.97715 0 0.5 4.47715 0.5 10C0.5 15.5228 4.97715 20 10.5 20ZM10.5 18C14.9183 18 18.5 14.4183 18.5 10C18.5 5.58172 14.9183 2 10.5 2C6.08172 2 2.5 5.58172 2.5 10C2.5 12.0289 3.25527 13.8814 4.5 15.2916C5.96589 16.9525 8.11061 18 10.5 18Z" fill="#545A63"/></svg>`,
    message: `<svg width="21" height="16" viewBox="0 0 21 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 4L9.39 9.26C9.71866 9.47928 10.1049 9.5963 10.5 9.5963C10.8951 9.5963 11.2813 9.47928 11.61 9.26L19.5 4M3.5 15H17.5C18.0304 15 18.5391 14.7893 18.9142 14.4142C19.2893 14.0391 19.5 13.5304 19.5 13V3C19.5 2.46957 19.2893 1.96086 18.9142 1.58579C18.5391 1.21071 18.0304 1 17.5 1H3.5C2.96957 1 2.46086 1.21071 2.08579 1.58579C1.71071 1.96086 1.5 2.46957 1.5 3V13C1.5 13.5304 1.71071 14.0391 2.08579 14.4142C2.46086 14.7893 2.96957 15 3.5 15Z"stroke="#545A63"stroke-width="2"stroke-linecap="round"stroke-linejoin="round"/></svg>`,
    responseRate: `<svg width="19" height="18" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.15707 6.36417L6.13548 11.3426L6.20433 11.4034C6.39625 11.5447 6.66719 11.5309 6.84433 11.3625L6.90338 11.2957C7.04722 11.1004 7.03039 10.8233 6.85356 10.6465C6.85356 10.6465 6.85356 10.6465 6.85355 10.6464L3.56046 7.35356L2.70684 6.5H3.914H13.5H13.5072L13.5144 6.50021L13.6907 6.5053L13.698 6.50551L13.7052 6.50593C15.5429 6.61241 17 8.13587 17 10V16.9856L17.0049 17.0709C17.039 17.3132 17.2481 17.5 17.5 17.5C17.7761 17.5 18 17.2761 18 17V10.0054L17.9956 9.79923C17.8908 7.40732 15.918 5.5 13.5 5.5H3.914H2.70684L3.56046 4.64644L6.84259 1.36452L6.90338 1.29567C7.04722 1.10039 7.03039 0.823285 6.85355 0.646447C6.65829 0.451184 6.34171 0.451184 6.14645 0.646447L1.14645 5.64645C1.13329 5.65961 1.11999 5.67434 1.10404 5.69452L1.10052 5.69914L1.09791 5.70273L1.0979 5.70272C1.0891 5.71458 1.08055 5.7272 1.07231 5.74056C1.06876 5.74639 1.06586 5.75142 1.06362 5.75553L1.06215 5.75822L1.06214 5.75821C1.05659 5.76821 1.05128 5.7786 1.04628 5.78925L0.593673 5.57678M1.15707 6.36417L1.03537 5.81457C1.03904 5.80538 1.0428 5.79672 1.04673 5.7883L0.593673 5.57678M1.15707 6.36417L1.09806 6.29761C1.08879 6.28502 1.08038 6.27249 1.07272 6.25996L1.07273 6.25996L1.07116 6.25742C1.06851 6.25314 1.06551 6.24803 1.06211 6.24188L0.624671 6.48406M1.15707 6.36417L1.09805 6.2976C1.09794 6.29746 1.09784 6.29733 1.09774 6.29719L1.09771 6.29722L1.08692 6.28505L0.8667 6.46878L0.696335 6.59531M0.593673 5.57678C0.585679 5.5939 0.578196 5.6112 0.571104 5.62894C0.563316 5.64842 0.556123 5.6682 0.549738 5.68786M0.593673 5.57678C0.603377 5.55611 0.613794 5.53571 0.624876 5.51572C0.631499 5.50361 0.638607 5.49139 0.645995 5.47929L0.549738 5.68786M0.549738 5.68786C0.544729 5.70315 0.540098 5.71854 0.535721 5.73416C0.529833 5.75556 0.52464 5.77725 0.52024 5.79927L0.549738 5.68786ZM0.624671 6.48406C0.613794 6.46429 0.603377 6.44389 0.593654 6.4231C0.585679 6.4061 0.578196 6.3888 0.571225 6.37134C0.563316 6.35158 0.556123 6.3318 0.549547 6.31174M0.624671 6.48406L1.06274 6.24302C1.05687 6.23236 1.05145 6.22171 1.04658 6.2113L1.04633 6.21076C1.04266 6.20295 1.03906 6.19465 1.03558 6.18593L1.03541 6.1855C1.03157 6.17591 1.02812 6.16644 1.02495 6.15685M0.624671 6.48406C0.631499 6.49639 0.638607 6.50861 0.646067 6.52066C0.661719 6.54628 0.67849 6.57113 0.696335 6.59531M0.549547 6.31174L1.02525 6.15776C1.02515 6.15746 1.02505 6.15715 1.02495 6.15685M0.549547 6.31174C0.544729 6.29685 0.540098 6.28146 0.535845 6.26599C0.529834 6.24444 0.52464 6.22275 0.520165 6.20079C0.516702 6.18338 0.513628 6.16595 0.511018 6.14847C0.508101 6.12942 0.505748 6.10969 0.503978 6.0898M0.549547 6.31174L1.01032 6.10206M1.02495 6.15685C1.0224 6.14891 1.02003 6.141 1.01797 6.13347L1.01747 6.13168C1.01486 6.12232 1.01248 6.11251 1.01032 6.10206M1.02495 6.15685L1.01032 6.10206M0.696335 6.59531C0.698717 6.59851 0.701121 6.60171 0.703547 6.6049L0.85861 6.47553L0.696335 6.59531ZM1.01032 6.10206C1.00837 6.09216 1.00679 6.08306 1.00554 6.07463L1.00554 6.07463L1.00526 6.07278C1.00404 6.06486 1.00291 6.05563 1.00201 6.04548L0.503978 6.0898M0.503978 6.0898C0.501895 6.06599 0.500635 6.04268 0.500186 6.01935L0.500107 6.01111L0.698505 6.01551L0.69914 6.01553L0.999507 6.0222L1.00006 6.00974L1.00006 6.00967L1.00009 6.00914M0.503978 6.0898L1.00208 6.04623C1.00095 6.03333 1.00032 6.02135 1.00009 6.00974L1.00009 6.00967L1.00009 6.00914M1.00009 6.00914L1.00293 5.94515M1.00009 6.00914L1.00293 5.94515M1.00293 5.94515C1.00363 5.93867 1.00445 5.93225 1.00539 5.92588C1.00682 5.91669 1.00843 5.90766 1.01016 5.89917L1.01016 5.89917L1.01055 5.89724C1.01243 5.88783 1.01474 5.87805 1.01752 5.86783C1.02007 5.85881 1.0225 5.8508 1.02489 5.84352L1.02528 5.84232C1.02807 5.83375 1.03145 5.82436 1.03536 5.81458L1.00293 5.94515ZM1.10612 6.30816C1.10342 6.30472 1.10078 6.30126 1.09819 6.29779L1.13851 6.34544C1.12713 6.33353 1.11633 6.32108 1.10617 6.30812L1.10612 6.30816Z" fill="#ACB5C3"stroke="#545A63"/></svg>`,
    responseTime: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 6V10L13 13M19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C8.8181 19 7.64778 18.7672 6.55585 18.3149C5.46392 17.8626 4.47177 17.1997 3.63604 16.364C2.80031 15.5282 2.13738 14.5361 1.68508 13.4442C1.23279 12.3522 1 11.1819 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1C12.3869 1 14.6761 1.94821 16.364 3.63604C18.0518 5.32387 19 7.61305 19 10Z"stroke="#545A63"stroke-width="2"stroke-linecap="round"stroke-linejoin="round"/></svg>`,
    filter: `<svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 0.666667C12 1 11.6667 1.33333 11.3333 1.33333H0.666667C0.305585 1.3125 0 1.04582 0 0.666667C0 0.298477 0.298477 0 0.666667 0H11.3333C11.6667 0 12 0.333333 12 0.666667Z" fill="#7B838E"/><path d="M10 4C10 4.36819 9.70152 4.66667 9.33333 4.66667H2.66667C2.30559 4.64583 2 4.37915 2 4C2 3.63181 2.29848 3.33333 2.66667 3.33333H9.33333C9.69441 3.35417 10 3.62085 10 4Z" fill="#7B838E"/><path d="M8.66667 7.33333C8.66667 7.70152 8.36819 8 8 8H4C3.66667 8 3.33333 7.73333 3.33333 7.33333C3.33333 7 3.63181 6.66667 4 6.66667H8C8.36108 6.6875 8.66667 6.95418 8.66667 7.33333Z" fill="#7B838E"/></svg>`,
    teamReports: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="16" fill="#3B3D40"/><path d="M18.5 12.6666C18.5 13.3297 18.2366 13.9656 17.7678 14.4344C17.2989 14.9032 16.663 15.1666 16 15.1666C15.337 15.1666 14.7011 14.9032 14.2322 14.4344C13.7634 13.9656 13.5 13.3297 13.5 12.6666C13.5 12.0036 13.7634 11.3677 14.2322 10.8989C14.7011 10.43 15.337 10.1666 16 10.1666C16.663 10.1666 17.2989 10.43 17.7678 10.8989C18.2366 11.3677 18.5 12.0036 18.5 12.6666ZM22.6667 14.3333C22.6667 14.7753 22.4911 15.1992 22.1785 15.5118C21.8659 15.8244 21.442 16 21 16C20.558 16 20.134 15.8244 19.8215 15.5118C19.5089 15.1992 19.3333 14.7753 19.3333 14.3333C19.3333 13.8913 19.5089 13.4673 19.8215 13.1548C20.134 12.8422 20.558 12.6666 21 12.6666C21.442 12.6666 21.8659 12.8422 22.1785 13.1548C22.4911 13.4673 22.6667 13.8913 22.6667 14.3333ZM19.3333 20.1666C19.3333 19.2826 18.9821 18.4347 18.357 17.8096C17.7319 17.1845 16.8841 16.8333 16 16.8333C15.1159 16.8333 14.2681 17.1845 13.643 17.8096C13.0179 18.4347 12.6667 19.2826 12.6667 20.1666V22.6666H19.3333V20.1666ZM12.6667 14.3333C12.6667 14.7753 12.4911 15.1992 12.1785 15.5118C11.866 15.8244 11.442 16 11 16C10.558 16 10.134 15.8244 9.82149 15.5118C9.50893 15.1992 9.33333 14.7753 9.33333 14.3333C9.33333 13.8913 9.50893 13.4673 9.82149 13.1548C10.134 12.8422 10.558 12.6666 11 12.6666C11.442 12.6666 11.866 12.8422 12.1785 13.1548C12.4911 13.4673 12.6667 13.8913 12.6667 14.3333ZM21 22.6666V20.1666C21.0012 19.3194 20.7861 18.4858 20.375 17.745C20.7445 17.6504 21.1306 17.6415 21.5041 17.7189C21.8775 17.7963 22.2283 17.958 22.5297 18.1916C22.8312 18.4251 23.0753 18.7245 23.2434 19.0668C23.4116 19.4091 23.4993 19.7853 23.5 20.1666V22.6666H21ZM11.625 17.745C11.214 18.4858 10.9988 19.3194 11 20.1666V22.6666H8.5V20.1666C8.49984 19.785 8.58705 19.4084 8.75496 19.0657C8.92286 18.723 9.16699 18.4232 9.46865 18.1895C9.77031 17.9557 10.1215 17.7941 10.4953 17.7171C10.869 17.64 11.2555 17.6496 11.625 17.745Z" fill="#E7EAEE"/></svg>`,
    customMetrics: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="16" fill="#3B3D40"/><path d="M9.3335 16.8334C9.3335 16.6124 9.42129 16.4004 9.57757 16.2442C9.73385 16.0879 9.94582 16.0001 10.1668 16.0001H11.8335C12.0545 16.0001 12.2665 16.0879 12.4228 16.2442C12.579 16.4004 12.6668 16.6124 12.6668 16.8334V21.0001C12.6668 21.2211 12.579 21.4331 12.4228 21.5893C12.2665 21.7456 12.0545 21.8334 11.8335 21.8334H10.1668C9.94582 21.8334 9.73385 21.7456 9.57757 21.5893C9.42129 21.4331 9.3335 21.2211 9.3335 21.0001V16.8334ZM14.3335 13.5001C14.3335 13.2791 14.4213 13.0671 14.5776 12.9108C14.7339 12.7545 14.9458 12.6667 15.1668 12.6667H16.8335C17.0545 12.6667 17.2665 12.7545 17.4228 12.9108C17.579 13.0671 17.6668 13.2791 17.6668 13.5001V21.0001C17.6668 21.2211 17.579 21.4331 17.4228 21.5893C17.2665 21.7456 17.0545 21.8334 16.8335 21.8334H15.1668C14.9458 21.8334 14.7339 21.7456 14.5776 21.5893C14.4213 21.4331 14.3335 21.2211 14.3335 21.0001V13.5001ZM19.3335 11.0001C19.3335 10.7791 19.4213 10.5671 19.5776 10.4108C19.7339 10.2545 19.9458 10.1667 20.1668 10.1667H21.8335C22.0545 10.1667 22.2665 10.2545 22.4228 10.4108C22.579 10.5671 22.6668 10.7791 22.6668 11.0001V21.0001C22.6668 21.2211 22.579 21.4331 22.4228 21.5893C22.2665 21.7456 22.0545 21.8334 21.8335 21.8334H20.1668C19.9458 21.8334 19.7339 21.7456 19.5776 21.5893C19.4213 21.4331 19.3335 21.2211 19.3335 21.0001V11.0001Z" fill="#E7EAEE"/></svg>`,
    customReports: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="16" fill="#3B3D40"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12.6668 9.33325C12.4458 9.33325 12.2339 9.42105 12.0776 9.57733C11.9213 9.73361 11.8335 9.94557 11.8335 10.1666V10.9999H11.0002C10.5581 10.9999 10.1342 11.1755 9.82165 11.4881C9.50909 11.8006 9.3335 12.2246 9.3335 12.6666V20.9999C9.3335 21.4419 9.50909 21.8659 9.82165 22.1784C10.1342 22.491 10.5581 22.6666 11.0002 22.6666H21.0002C21.4422 22.6666 21.8661 22.491 22.1787 22.1784C22.4912 21.8659 22.6668 21.4419 22.6668 20.9999V12.6666C22.6668 12.2246 22.4912 11.8006 22.1787 11.4881C21.8661 11.1755 21.4422 10.9999 21.0002 10.9999H20.1668V10.1666C20.1668 9.94557 20.079 9.73361 19.9228 9.57733C19.7665 9.42105 19.5545 9.33325 19.3335 9.33325C19.1125 9.33325 18.9005 9.42105 18.7442 9.57733C18.588 9.73361 18.5002 9.94557 18.5002 10.1666V10.9999H13.5002V10.1666C13.5002 9.94557 13.4124 9.73361 13.2561 9.57733C13.0998 9.42105 12.8878 9.33325 12.6668 9.33325ZM12.6668 13.4999C12.4458 13.4999 12.2339 13.5877 12.0776 13.744C11.9213 13.9003 11.8335 14.1122 11.8335 14.3333C11.8335 14.5543 11.9213 14.7662 12.0776 14.9225C12.2339 15.0788 12.4458 15.1666 12.6668 15.1666H19.3335C19.5545 15.1666 19.7665 15.0788 19.9228 14.9225C20.079 14.7662 20.1668 14.5543 20.1668 14.3333C20.1668 14.1122 20.079 13.9003 19.9228 13.744C19.7665 13.5877 19.5545 13.4999 19.3335 13.4999H12.6668Z" fill="#E7EAEE"/></svg>`
    /* eslint-enable max-len */
};

export default {
    name: 'PaywallTeamBasic',
    components: { Pill, Skeleton },
    data() {
        return {
            ICONS,
            headers: [
                {
                    icon: ICONS.teamMember,
                    text: 'Team Member'
                },
                {
                    icon: ICONS.message,
                    text: 'Received Messages'
                },
                {
                    icon: ICONS.message,
                    text: 'Sent Messages'
                },
                {
                    icon: ICONS.responseRate,
                    text: 'Response Rate'
                },
                {
                    icon: ICONS.responseTime,
                    text: 'AVG Response Time'
                }
            ],
            perks: [
                {
                    icon: ICONS.teamReports,
                    title: 'Team Reports',
                    text: 'Track your team’s workload and response times to improve clarity and visibility. Spot problems early with easy-to-read visual reports.'
                },
                {
                    icon: ICONS.customMetrics,
                    title: 'Custom Metrics & Alerts',
                    text: 'Create custom metrics with your own team’s KPIs. Set up alerts to be automatically notified when something important happens.'
                },
                {
                    icon: ICONS.customReports,
                    title: 'Custom Reports',
                    text: 'Select the level of detail you want to see. Filter your data, and create easy-to-understand reports that you can export to CSV.'
                }
            ],
            ctaLink: '/get-premium/select-product?kind=team',
            currentPeriodData: null,
            previousPeriodData: null
        };
    },
    computed: {
        ...mapGetters(['isMobileOrTablet']),
        ...mapState('filter', ['metrics']),
        /**
         * @returns {{name: string, email: string}}
         */
        userInfo() {
            return {
                name: `${this.$store.state.user.user.firstName} ${this.$store.state.user.user.lastName}`,
                email: this.$store.state.user.user.email
            };
        },
        isMetricsReady() {
            return this.currentPeriodData !== null && this.previousPeriodData !== null;
        },
        isMetricsInStore() {
            return Object.keys(METRIC_TYPE.TEAM_PAYWALL).every(metricName => this.metrics?.[metricName]?.status === 'LOADED');
        },
        formattedResponseTime() {
            if (this.isMetricsInStore) return dateHelpers.formatDate(this.metrics.averageResponseTime.value);
            else return null;
        },
        comparations() {
            if (this.currentPeriodData && this.previousPeriodData) {
                return {
                    totalEmailsReceived: this.compare(this.currentPeriodData.totalEmailsReceived, this.previousPeriodData.totalEmailsReceived),
                    totalEmailsSent: this.compare(this.currentPeriodData.totalEmailsSent, this.previousPeriodData.totalEmailsSent),
                    averageResponseTime: this.compare(this.currentPeriodData.averageResponseTime, this.previousPeriodData.averageResponseTime),
                    responseRate: this.compare(this.currentPeriodData.responseRate, this.previousPeriodData.responseRate)
                };
            } else return null;
        }
    },
    watch: {
        isMetricsInStore: {
            handler() {
                if (!this.isMetricsInStore) {
                    if (!this.currentPeriodData) this.loadCurrentMonthMetricData();
                } else {
                    // eslint-disable-next-line no-lonely-if
                    if (!this.currentPeriodData) {
                        this.currentPeriodData = Object.keys(METRIC_TYPE.TEAM_PAYWALL).reduce((acc, metricName) => {
                            let newVal;
                            if (metricName === METRIC_TYPE.TEAM_PAYWALL.totalReceivedAndAnswered.name) {
                                newVal = { responseRate: (100 * this.metrics.totalReceivedAndAnswered.value) / this.metrics.totalEmailsReceived.value };
                            } else {
                                newVal = {
                                    [metricName]: this.metrics[metricName].value
                                };
                            }
                            return Object.assign({}, acc, newVal);
                        }, {});
                        this.loadPreviousMonthMetricData();
                    } else if (!this.previousPeriodData) {
                        this.previousPeriodData = Object.keys(METRIC_TYPE.TEAM_PAYWALL).reduce((acc, metricName) => {
                            let newVal;
                            if (metricName === METRIC_TYPE.TEAM_PAYWALL.totalReceivedAndAnswered.name) {
                                newVal = { responseRate: (100 * this.metrics.totalReceivedAndAnswered.value) / this.metrics.totalEmailsReceived.value };
                            } else {
                                newVal = {
                                    [metricName]: this.metrics[metricName].value
                                };
                            }
                            return Object.assign({}, acc, newVal);
                        }, {});
                        this.$store.commit('filter/resetMetrics', METRIC_TYPE.TEAM_PAYWALL);
                    }
                }
            },
            immediate: true
        }
    },
    methods: {
        _loadMonthMetricData(month) {
            const dateFilter = dateHelpers.getPeriodSpan(
                dayjs
                    .utc()
                    .subtract(month, 'month')
                    .unix() * 1000,
                'month'
            );
            this.$store.dispatch('filter/changeFilters', {
                page: this.$route.path,
                filters: { dateFilter },
                metrics: METRIC_TYPE.TEAM_PAYWALL,
                globalSettings: this.$store.state.user.user.permissions(this.$em.constants.USER_PERMISSIONS.canAdvancedFilters)
            });
        },
        loadCurrentMonthMetricData() {
            this._loadMonthMetricData(1);
        },
        loadPreviousMonthMetricData() {
            this._loadMonthMetricData(2);
        },
        compare(a, b) {
            const percent = 100 * ((a - b) / b);
            return { positive: percent > 0, text: percent.toFixed(0) };
        },
        formatDate(seconds) {
            return dateHelpers.formatDate(seconds);
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-300: #e7eaee;
$gray-400: #d0d5dd;
$gray-700: #545a63;
$error-300: #e03e4e;
$success-300: #04c871;
$gray-900: #1d1e20;
$premium: #ffd41a;

hr {
    @apply my-4;
    background-color: $gray-400;
}

h1,
h2 {
    @apply text-xl font-semibold;
}

.column-title {
    @apply text-xs;
}

.icon-container {
    $size: 20px;
    width: $size;
    height: $size;
}

.filter-icon-container {
    $size: 16px;
    width: $size;
    height: $size;
    @apply flex items-center;
}

.metrics-container {
    color: $gray-700;
}

.text-error-300 {
    color: $error-300;
}

.text-success-300 {
    color: $success-300;
}

.text-xxs {
    font-size: 10px;
}

.background-gray-900 {
    background-color: $gray-900;
}

.has-text-gray-300 {
    color: $gray-300;
}

.button.is-premium {
    background-color: $premium;
    color: black;
}
</style>
