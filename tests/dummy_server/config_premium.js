const configBasic = require('./config_basic');

const userInfo = JSON.parse(JSON.stringify(configBasic.api['/api/accounts/user_info']));
userInfo.client.product = 'premium';
userInfo.client.has_active_subscription = true; // eslint-disable-line camelcase
userInfo.permissions = {
    'can_be_deleted': true,
    'can_export_to_csv': true,
    'can_referral_program': false,
    'can_custom_report': true,
    'can_login': true,
    'can_manage_teams': true,
    'can_manage_users': false,
    'sync': true,
    'can_top_interactions': true,
    'can_view_all': false,
    'can_my_account_billing': true,
    'can_business_hours': true,
    'can_access_old_data': true,
    'can_advanced_filters': true,
    'can_see_my_team': true,
    'can_have_premium_metrics': true,
    'can_alerting': true
};

module.exports = {
    'api': {
        '/api/accounts/user_info': userInfo,
        '/api/accounts/batches/': {
            'count': 1,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': 'e5485406-e14b-4927-a5b8-d7cf07b84303',
                    'kind': 'premium',
                    'start_date': '2018-12-01T11:50:45Z',
                    'end_date': '2018-12-14T11:50:46Z',
                    'days': null,
                    'status': 'D',
                    'client_user': 'fdf4c956-47d0-4d06-88f0-ff7378c0bf51',
                    'progress': 90.0,
                    'total': 100
                }
            ]
        },
        '/api/billing/customer/': {
            'customer': {
                'id': 'cus_E4JVZr41JEtnyH',
                'description': 'This is a test customer',
                'email': 'wattsnicole@thomas.org',
                'shipping': {
                    'address': {
                        'city': 'Madrid',
                        'country': 'ES',
                        'line1': 'Calle del Eucalipto 123',
                        'line2': '',
                        'postal_code': '28012',
                        'state': 'M'
                    },
                    'name': 'Joe Koala',
                    'phone': null
                },
                'sources': {
                    'object': 'list',
                    'data': [
                        {
                            'id': 'card_1DcAsOGvaNOCXIpXiZ44btDZ',
                            'brand': 'Visa',
                            'customer': 'cus_E4JVZr41JEtnyH',
                            'exp_month': 12,
                            'exp_year': 2019,
                            'last4': '4242'
                        }
                    ],
                    'has_more': false,
                    'total_count': 1,
                    'url': '/v1/customers/cus_E4JVZr41JEtnyH/sources'
                },
                'subscriptions': {
                    'object': 'list',
                    'data': [
                        {
                            'id': 'sub_E4JVfok27J3MFf',
                            'plan': {
                                'id': 'plan_E1MeszvQJQ2Qbg',
                                'amount': 5000,
                                'interval': 'month',
                                'nickname': 'Pro Batch [Test Mod]',
                                'metadata': {
                                    'displayName': 'Pro Batch [Test Mod]'
                                }
                            },
                            'quantity': 1,
                            'start': 1543580050,
                            'status': 'active',
                            'current_period_end': 4773298189,
                            'tax_percent': null,
                            'trial_end': null,
                            'trial_start': null,
                            'discount': {
                                'end': Math.round(new Date().getTime() / 1000) + 24 * 3600,
                                'coupon': {
                                    'name': 'Coupon Name',
                                    'percent_off': 50,
                                    'duration_in_months': 1
                                }
                            }
                        }
                    ],
                    'has_more': false,
                    'total_count': 1,
                    'url': '/v1/customers/cus_E4JVZr41JEtnyH/subscriptions'
                },
                'tax_info': null,
                'tax_info_verification': null
            },
            'payment_method': {
                'id': 'pm_1GvhBJGvaNOCXIpXIjQ56c5M',
                'object': 'payment_method',
                'billing_details': {
                    'address': {
                        'city': null,
                        'country': null,
                        'line1': null,
                        'line2': null,
                        'postal_code': null,
                        'state': null
                    },
                    'email': null,
                    'name': 'dddd',
                    'phone': null
                },
                'card': {
                    'brand': 'visa',
                    'checks': {
                        'address_line1_check': null,
                        'address_postal_code_check': null,
                        'cvc_check': 'pass'
                    },
                    'country': 'IE',
                    'exp_month': '02',
                    'exp_year': '2022',
                    'fingerprint': 'hvK3P0glZkezl3Om',
                    'funding': 'credit',
                    'generated_from': null,
                    'last4': '3220',
                    'networks': {
                        'available': ['visa'],
                        'preferred': null
                    },
                    'three_d_secure_usage': {
                        'supported': true
                    },
                    'wallet': null
                },
                'created': 1592561446,
                'customer': 'cus_HUgYDdXbxO6QTg',
                'livemode': false,
                'metadata': {},
                'type': 'card'
            }
        },
        '/api/billing/invoices/': {
            'object': 'list',
            'data': [
                {
                    'id': 'in_1DcAsoGvaNOCXIpXqjneWEiQ',
                    'total': 5000,
                    'date': 1543580050,
                    'hosted_invoice_url': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF',
                    'invoice_pdf': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF/pdf',
                    'lines': {
                        'object': 'list',
                        'data': [
                            {
                                'id': 'sli_63110a6e0b5c70',
                                'description': '1 mailbox × Email Meter Pro (at $50.00 / month)'
                            }
                        ],
                        'has_more': false,
                        'total_count': 1,
                        'url': '/v1/invoices/in_1DcAsoGvaNOCXIpXqjneWEiQ/lines'
                    },
                    'number': '4A4FE65-0003'
                },
                {
                    'id': 'in_1DcAsoGvaNOCXIpXqjneWEiQ',
                    'total': 5000,
                    'date': 1540900800,
                    'hosted_invoice_url': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF',
                    'invoice_pdf': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF/pdf',
                    'lines': {
                        'object': 'list',
                        'data': [
                            {
                                'id': 'sli_63110a6e0b5c70',
                                'description': '1 mailbox × Email Meter Pro (at $50.00 / month)'
                            }
                        ],
                        'has_more': false,
                        'total_count': 1,
                        'url': '/v1/invoices/in_1DcAsoGvaNOCXIpXqjneWEiQ/lines'
                    },
                    'number': '4A4FE65-0002'
                },
                {
                    'id': 'in_1DcAsoGvaNOCXIpXqjneWEiQ',
                    'total': 5000,
                    'date': 1538308800,
                    'hosted_invoice_url': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF',
                    'invoice_pdf': 'https://pay.stripe.com/invoice/invst_ayUrGfle9VRMc5One6kaFu20mF/pdf',
                    'lines': {
                        'object': 'list',
                        'data': [
                            {
                                'id': 'sli_63110a6e0b5c70',
                                'description': '1 mailbox × Email Meter Pro (at $50.00 / month)'
                            }
                        ],
                        'has_more': false,
                        'total_count': 1,
                        'url': '/v1/invoices/in_1DcAsoGvaNOCXIpXqjneWEiQ/lines'
                    },
                    'number': '4A4FE65-0001'
                }
            ],
            'has_more': false,
            'url': '/v1/invoices'
        },
        '/api/teams/': {
            'count': 1,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': 'fdfe7844-48e2-49f2-a450-0efc96a46173',
                    'leader': {
                        'user_id': '1b188442-c7e8-4091-a4e2-5880682af59a',
                        'email': 'angry@koala.com',
                        'google_user_id': '117832155499128189536',
                        'full_name': 'Angry Koala',
                        'status': 'A',
                        'expires_at': null
                    },
                    'client': '4ff4c7eb-1f31-4e9a-ab04-74561ecf1ae1',
                    'name': '',
                    'members': [],
                    'managers': []
                }
            ]
        },
        '/api/teams/invitations/': {
            'count': 0,
            'next': null,
            'previous': null,
            'results': []
        },
        '/api/alerting/custom-metrics/': {
            'count': 4,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': '6c07c54a-be4e-441a-abb1-baf700dffb7a',
                    'client_user': '0dfa4bd5-b108-409f-982e-f047e8833506',
                    'name': 'My Custom 1',
                    'slug': 'my_custom_1',
                    'query': 'total_received_emails',
                    'modified': '2021-02-25T09:16:36.177473Z',
                    'formattedBaseMetric': 'Total Received Emails',
                    'query_params': {
                        'label__is': 'CATEGORY_SOCIAL',
                        'timestamp_to': '1612137599',
                        'domain_from__is': 'emailmeter1.com',
                        'timestamp_from': '1609459200',
                        'user_ids': '117832155499128189536'
                    }
                },
                {
                    'id': '4d687f7a-2f8a-49ae-8b89-d65ee33e8f10',
                    'client_user': '0dfa4bd5-b108-409f-982e-f047e8833506',
                    'name': 'My Custom 2',
                    'slug': 'my_custom_2',
                    'query': 'total_received_emails',
                    'modified': '2021-02-25T09:16:36.177473Z',
                    'formattedBaseMetric': 'Total Received Emails',
                    'query_params': {
                        'timestamp_to': '1612137599',
                        'domain_from__is': 'emailmeter2.com',
                        'timestamp_from': '1609459200',
                        'user_ids': '117832155499128189536',
                        'label__is': 'CATEGORY_SOCIAL'
                    }
                },
                {
                    'id': '5089447a-a31f-43a2-a102-d31619ee79ef',
                    'created': '2021-04-16T10:50:48.777898Z',
                    'modified': '2021-04-16T10:50:48.777923Z',
                    'slug': 'avg-resp',
                    'client_user': '3c40ce8d-4f0d-45cf-b31f-f9a982cadf39',
                    'name': 'Avg Resp',
                    'query': 'avg_response_time',
                    'query_params': { 'label__is': 'CATEGORY_SOCIAL,IMPORTANT', 'domain_from__is': 'emailmeter.com,gitlab.com' }
                },
                {
                    'id': '26cc1829-c5f4-4750-af87-43990584e912',
                    'created': '2021-04-14T10:34:35.957289Z',
                    'modified': '2021-04-14T10:34:35.957314Z',
                    'slug': 'sent-to-people',
                    'client_user': '3c40ce8d-4f0d-45cf-b31f-f9a982cadf39',
                    'name': 'Sent to people',
                    'query': 'total_sent_emails',
                    'query_params': { 'domain_from__is': 'emailmeter.com', 'label__is': 'CATEGORY_SOCIAL' }
                }
            ]
        },
        '/api/alerting/alerts/': {
            'count': 3,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': '594d22f8-79e3-41f1-9c22-e1782bb4edde',
                    'created': '2021-04-16T09:48:35.042295Z',
                    'custom_metric': '6c07c54a-be4e-441a-abb1-baf700dffb7a',
                    'name': 'alert2',
                    'value': 200.0,
                    'trigger_operator': 'gt',
                    'window_in_seconds': 86400,
                    'is_active': true
                },
                {
                    'id': 'ee5044e8-bb0e-4070-8b3b-4136ab94108f',
                    'created': '2021-04-16T09:48:35.042295Z',
                    'custom_metric': '6c07c54a-be4e-441a-abb1-baf700dffb7a',
                    'name': 'alert1',
                    'value': 200.0,
                    'trigger_operator': 'gt',
                    'window_in_seconds': 86400,
                    'is_active': true
                },
                {
                    'id': 'c3ecd563-03cc-4da8-969e-f6bf37196307',
                    'created': '2021-04-16T09:48:35.042295Z',
                    'modified': '2021-04-16T12:56:02.034502Z',
                    'custom_metric': '26cc1829-c5f4-4750-af87-43990584e912',
                    'name': 'sent salta',
                    'value': 10000.0,
                    'trigger_operator': 'lt',
                    'window_in_seconds': 86400,
                    'is_active': true
                },
                {
                    'id': 'a4919672-d956-4f30-89af-a413344fa537',
                    'created': '2021-04-16T12:58:19.828891Z',
                    'modified': '2021-04-19T09:16:52.216454Z',
                    'custom_metric': '5089447a-a31f-43a2-a102-d31619ee79ef',
                    'name': 'ART salta seguro',
                    'value': 999999981.0,
                    'trigger_operator': 'lt',
                    'window_in_seconds': 2592000,
                    'is_active': true
                }
            ]
        },
        '/api/alerting/alerts/594d22f8-79e3-41f1-9c22-e1782bb4edde/actions/email/': {
            'count': 1,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': 1,
                    'created': '2021-02-25T17:29:12.615462Z',
                    'modified': '2021-02-25T17:29:12.615484Z',
                    'emails': ['friend@friends.com'],
                    'message': 'Awesome custom message'
                }
            ]
        },
        '/api/alerting/alerts/ee5044e8-bb0e-4070-8b3b-4136ab94108f/actions/email/': {
            'count': 1,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': 2,
                    'created': '2021-02-25T17:29:12.615462Z',
                    'modified': '2021-02-25T17:29:12.615484Z',
                    'emails': ['friend@friends.com'],
                    'message': 'Awesome custom message'
                }
            ]
        }
    }
};
