module.exports = {
    'api': {
        '/api/accounts/user_info': {
            'email': 'angry@koala.com',
            'picture': 'https://sc02.alicdn.com/kf/HTB1HyH1OFXXXXbfaXXXq6xXFXXX0/The-11-inch-promotional-koala-bear-plush.jpg_50x50.jpg',
            'first_name': 'Angry',
            'last_name': 'Koala & CO',
            'first_log': 1530026730,
            'created': '1530016730',
            'permissions': {
                'can_be_deleted': true,
                'can_export_to_csv': false,
                'can_referral_program': true,
                'can_custom_report': false,
                'can_login': true,
                'can_manage_teams': false,
                'can_manage_users': false,
                'sync': true,
                'can_top_interactions': false,
                'can_view_all': false,
                'can_my_account_billing': false,
                'can_business_hours': false,
                'can_access_old_data': false,
                'can_advanced_filters': false,
                'can_see_my_team': true,
                'can_have_premium_metrics': false
            },
            'client': {
                'id': '21da99a2-8898-421a-98c5-207b0472f89d',
                'name': 'Koala Corporation',
                'onboarded': true,
                'size': 2,
                'is_trial': true,
                'trial_ending': null,
                'active_until': null,
                'product': 'basic',
                'product_is_active': true,
                'has_stripe_customer': false,
                'has_active_subscription': false
            },
            'is_admin': false,
            'google_user_id': '117832155499128189536',
            'is_team_member': false,
            'batch_done': true,
            'timezone': 'UTC',
            'allow_external_benchmarking': true,
            'email_weekly': false,
            'email_monthly': true,
            'business_hours_enabled': false,
            'business_hours': [[['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], '08:00:00', '17:00:00']],
            'query_global_settings': { 'exclude_automated': { 'type': 'automated', 'active': true, 'setValue': false } },
            'token_key': '0d1785a1671ce123457a04b79ec33e5bff879992',
            'short_id': '84023a4e',
            'is_trial': false,
            'survey_onboarding': true
        },
        '/api/accounts/batches/': {
            'count': 2,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': 'e5485406-e14b-4927-a5b8-d7cf07b84303',
                    'kind': 'onboarding',
                    'start_date': '2018-12-01T11:50:45Z',
                    'end_date': '2018-12-14T11:50:46Z',
                    'days': null,
                    'status': 'D',
                    'client_user': 'fdf4c956-47d0-4d06-88f0-ff7378c0bf51',
                    'progress': 100.0,
                    'total': 100
                },
                {
                    'id': 'e5485406-e14b-4927-a5b8-d7cf07b84304',
                    'kind': 'yearly2022',
                    'start_date': '2018-12-01T11:50:45Z',
                    'end_date': '2018-12-14T11:50:46Z',
                    'days': null,
                    'status': 'D',
                    'client_user': 'fdf4c956-47d0-4d06-88f0-ff7378c0bf51',
                    'progress': 100.0,
                    'total': 100
                }
            ]
        },
        '/api/accounts/onboarding-profile/': {
            'id': '5c151596-4e11-4715-89e9-08d261cf10da',
            'client_user': '36c6c37e-5f95-4995-92e5-288e2fe78121',
            'team_size': '2_15',
            'role': 'legal',
            'company_size': null,
            'industry': null,
            'metrics_to_improve': null,
            'country': 'US',
            'use': 'personal'
        },
        '/api/teams/invitations/received/': {
            'count': 0,
            'next': null,
            'previous': null,
            'results': []
        },
        '/api/billing/promotions/1MONTHFREE/': {
            'id': 'promo_1MONTHFREE',
            'object': 'promotion_code',
            'active': true,
            'code': '1MONTHFREE',
            'coupon': {
                'id': '1MONTHFREE',
                'object': 'coupon',
                'amount_off': null,
                'created': 1632217796,
                'currency': null,
                'duration': 'forever',
                'duration_in_months': null,
                'livemode': false,
                'max_redemptions': null,
                'metadata': {
                    'plan': 'plan_1234567890'
                },
                'name': 'Test only yearly',
                'percent_off': 50.0,
                'redeem_by': null,
                'times_redeemed': 8,
                'valid': true
            },
            'created': 1650896270,
            'customer': null,
            'expires_at': null,
            'livemode': false,
            'max_redemptions': null,
            'metadata': {},
            'restrictions': {
                'first_time_transaction': false,
                'minimum_amount': null,
                'minimum_amount_currency': null
            },
            'times_redeemed': 0
        },
        '/api/billing/promotions/TESTCODE/': {
            'id': 'promo_TESTCODE',
            'object': 'promotion_code',
            'active': true,
            'code': 'TESTCODE',
            'coupon': {
                'id': 'TESTCODE',
                'object': 'coupon',
                'amount_off': null,
                'created': 1632217796,
                'currency': null,
                'duration': 'forever',
                'duration_in_months': null,
                'livemode': false,
                'max_redemptions': null,
                'metadata': {
                    'plan': 'plan_1234567890'
                },
                'name': 'Test only yearly',
                'percent_off': 50.0,
                'redeem_by': null,
                'times_redeemed': 8,
                'valid': true
            },
            'created': 1650896270,
            'customer': null,
            'expires_at': null,
            'livemode': false,
            'max_redemptions': null,
            'metadata': {},
            'restrictions': {
                'first_time_transaction': false,
                'minimum_amount': null,
                'minimum_amount_currency': null
            },
            'times_redeemed': 0
        },
        '/api/billing/promotions/TESTCODE2/': {
            'id': 'promo_TESTCODE2',
            'object': 'promotion_code',
            'active': true,
            'code': 'TESTCODE2',
            'coupon': {
                'id': 'TESTCODE2',
                'object': 'coupon',
                'amount_off': null,
                'created': 1632217796,
                'currency': null,
                'duration': 'forever',
                'duration_in_months': null,
                'livemode': false,
                'max_redemptions': null,
                'metadata': {
                    'plan': 'plan_1234567891'
                },
                'name': 'Test only yearly',
                'percent_off': 100.0,
                'redeem_by': null,
                'times_redeemed': 8,
                'valid': true
            },
            'created': 1650896270,
            'customer': null,
            'expires_at': null,
            'livemode': false,
            'max_redemptions': null,
            'metadata': {},
            'restrictions': {
                'first_time_transaction': false,
                'minimum_amount': null,
                'minimum_amount_currency': null
            },
            'times_redeemed': 0
        },
        '/api/billing/plans': [
            {
                'stripe_id': 'plan_1234567890',
                'name': 'Monthly June 2019'
            },
            {
                'stripe_id': 'plan_1234567891',
                'name': 'Yearly June 2019'
            }
        ],
        '/api/teams/invitations/can-invite/': {},
        '/api/external-benchmarking/global/?year=2021&month=4': {
            'category': 'global',
            'value': null,
            'avg_received': 200,
            'min_out_received': 20,
            'max_out_received': 300,
            'p33_received': 80,
            'p66_received': 120,
            'avg_sent': 20,
            'min_out_sent': 5,
            'max_out_sent': 80,
            'p33_sent': 15,
            'p66_sent': 40,
            'avg_response_time': 1800.76,
            'min_out_response_time': 1000,
            'max_out_response_time': 3000,
            'p33_response_time': 1500,
            'p66_response_time': 2000
        },
        '/api/external-benchmarking/global': {
            'category': 'global',
            'value': null,
            'avg_received': 100,
            'min_out_received': 10,
            'max_out_received': 500,
            'p33_received': 80,
            'p66_received': 120,
            'avg_sent': 20,
            'min_out_sent': 5,
            'max_out_sent': 80,
            'p33_sent': 15,
            'p66_sent': 40,
            'avg_response_time': 1800.76,
            'min_out_response_time': 1000,
            'max_out_response_time': 3000,
            'p33_response_time': 1500,
            'p66_response_time': 2000
        },
        '/api/external-benchmarking/industry': {
            'category': 'industry',
            'value': null,
            'avg_received': 100,
            'min_out_received': 10,
            'max_out_received': 500,
            'p33_received': 80,
            'p66_received': 120,
            'avg_sent': 20,
            'min_out_sent': 5,
            'max_out_sent': 80,
            'p33_sent': 15,
            'p66_sent': 40,
            'avg_response_time': 1800.76,
            'min_out_response_time': 1000,
            'max_out_response_time': 3000,
            'p33_response_time': 1500,
            'p66_response_time': 2000
        },
        '/api/external-benchmarking/company_size': {
            'category': 'company_size',
            'value': '2_15',
            'avg_received': 150,
            'min_out_received': 10,
            'max_out_received': 400,
            'p33_received': 23,
            'p66_received': 150,
            'avg_sent': 20,
            'min_out_sent': 5,
            'max_out_sent': 80,
            'p33_sent': 15,
            'p66_sent': 70,
            'avg_response_time': 1800.76,
            'min_out_response_time': 1000,
            'max_out_response_time': 3000,
            'p33_response_time': 1200,
            'p66_response_time': 2400
        },
        '/api/external-benchmarking/role': {
            'category': 'role',
            'value': 'legal',
            'avg_received': 50,
            'min_out_received': 10,
            'max_out_received': 200,
            'p33_received': 40,
            'p66_received': 150,
            'avg_sent': 20,
            'min_out_sent': 5,
            'max_out_sent': 80,
            'p33_sent': 2,
            'p66_sent': 60,
            'avg_response_time': 1800.76,
            'min_out_response_time': 1000,
            'max_out_response_time': 3000,
            'p33_response_time': 12000,
            'p66_response_time': 2500
        },
        '/api/referral/status/': {
            'invitations': {
                'P': ['talarjoj@raz.pf', 'vuwbanugu@mi.eg'],
                'A': ['talarjoj@raz.pf', 'vuwbanugu@mi.eg'],
                'C': ['jazi@hiceuc.nr', 'mavwob@pewu.kr', 'silkah@meltudba.ca']
            },
            'premium_purchases': {
                'A': [
                    'rosgaj@holow.kg',
                    'uro@kavavufa.tl',
                    'jokjarsi@kulipmod.af.uk',
                    'oshu@okaudno.gw',
                    'ab@bajuc.io',
                    'sav@cobloj.gf.uk',
                    'or@dazutuw.hm',
                    'geboh@sarajat.rw',
                    'tafu@sinzen.ag.uk',
                    'satatap@wapo.tp',
                    'janazi@lanzifko.gb',
                    'bumkir@bivbij.cr.uk',
                    'navdazi@cu.lk'
                ],
                'C': ['johve@vihid.co.uk', 'luvagal@renzi.jo', 'omaivaviz@wefupavad.pr', 'ronda@duibehor.ht', 'goco@dopwobubu.no']
            },
            'totals': {
                'invitations': {},
                'premium_purchases': {}
            },
            'period_end': null
        }
    }
};
