import { createRouter, createWebHistory } from 'vue-router';

import CustomMetric from '../components/alerting/custom_metric.vue';
import Benchmarks from '../components/benchmark/benchmarks.vue';
import SettingsBenchmarking from '../components/benchmark/settings.vue';
import GenericPaywall from '../components/paywall/generic_paywall.vue';
import SettingsGeneral from '../components/settings/general.vue';
import SettingsTeamManagementGrow from '../components/settings/team_grow.vue';
import SettingsTeamManagement from '../components/settings/team_management.vue';
import Account from '../pages/account.vue';
import Alerting from '../pages/alerting.vue';
import Cancelled from '../pages/cancelled.vue';
import Checkout from '../pages/checkout.vue';
import ComingSoon from '../pages/coming_soon.vue';
import ReferralMain from '../pages/referral_main.vue';
import Report from '../pages/report.vue';
import Settings from '../pages/settings.vue';
import Team from '../pages/team.vue';
import YearlyReport2022 from '../pages/year22.vue';
import PAGE_NAMES from './pages';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            redirect: {
                name: 'report',
                params: {
                    section: 'monthly'
                }
            }
        },
        {
            path: '/monthlyReport',
            redirect: {
                name: 'report',
                params: {
                    section: 'monthlyReport'
                }
            }
        },
        {
            path: '/report/:section',
            name: PAGE_NAMES.report,
            component: Report
        },
        // TODO remove get-premium once we do inner renaming
        {
            path: '/get-premium/',
            redirect: {
                name: PAGE_NAMES.getPremium,
                params: {
                    step: 'select-product'
                }
            }
        },
        {
            path: '/checkout/',
            redirect: {
                name: PAGE_NAMES.getPremium,
                params: {
                    step: 'select-product'
                }
            }
        },
        {
            path: '/get-premium/paywall',
            redirect: { name: PAGE_NAMES.genericPaywall }
        },
        {
            path: '/checkout/paywall',
            name: PAGE_NAMES.genericPaywall,
            component: GenericPaywall
        },
        {
            path: '/get-premium/:step?',
            redirect: { name: PAGE_NAMES.getPremium }
        },
        {
            path: '/checkout/:step?',
            name: PAGE_NAMES.getPremium,
            component: Checkout
        },
        {
            path: '/referral',
            name: PAGE_NAMES.referral,
            component: ReferralMain
        },
        {
            path: '/custom-metrics',
            name: PAGE_NAMES.customMetrics,
            component: Alerting
        },
        {
            path: '/custom-metrics/:customMetric',
            name: PAGE_NAMES.customMetric,
            component: CustomMetric
        },
        {
            path: '/benchmarks',
            name: PAGE_NAMES.benchmarks,
            component: Benchmarks
        },
        {
            path: '/settings',
            redirect: '/settings/general',
            name: PAGE_NAMES.settings,
            component: Settings,
            children: [
                {
                    path: 'general',
                    component: SettingsGeneral
                },
                {
                    path: 'team-management',
                    component: SettingsTeamManagement
                },
                {
                    path: 'team-management/grow',
                    component: SettingsTeamManagementGrow
                },
                {
                    path: 'benchmarking',
                    component: SettingsBenchmarking
                }
            ]
        },
        {
            path: '/account',
            name: PAGE_NAMES.account,
            component: Account
        },
        {
            path: '/coming-soon',
            name: PAGE_NAMES.comingSoon,
            component: ComingSoon
        },
        {
            path: '/cancelled',
            name: PAGE_NAMES.cancelled,
            component: Cancelled
        },
        {
            path: '/team/:section?',
            name: PAGE_NAMES.team,
            component: Team
        },
        {
            path: '/year22',
            name: PAGE_NAMES.year22,
            component: YearlyReport2022,
            meta: {
                reportTitle: 'Your 2022 Annual Report',
                timestampFrom: 1640995200,
                timestampTo: 1672531199
            }
        },
        {
            path: '/year22/loading',
            name: PAGE_NAMES.year22batch,
            component: YearlyReport2022
        },
        // Evita bucle: /login/basic en :8123 no debe quedar en la SPA (catch-all → / → login otra vez).
        ...(import.meta.env.DEV && !String(process.env.ENDPOINT_BACKEND || '').trim()
            ? [
                  {
                      path: '/login/basic',
                      beforeEnter(to) {
                          const port = String(process.env.DUMMY_API_PORT || '8022').trim() || '8022';
                          window.location.replace(`http://localhost:${port}${to.fullPath}`);
                          return false;
                      }
                  }
              ]
            : []),
        {
            path: '/:pathMatch(.*)*',
            redirect: '/'
        }
    ],
    scrollBehavior() {
        return { left: 0, top: 0 };
    }
});

const originalPush = router.push.bind(router);
router.push = function push(location) {
    return originalPush(location).catch((err) => {
        if (!err || err.name !== 'NavigationDuplicated') {
            throw err;
        }
    });
};

export default router;
