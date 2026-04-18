/* eslint-disable max-lines */
const configBasic = require('./config_basic');

const userInfo = JSON.parse(JSON.stringify(configBasic.api['/api/accounts/user_info']));
userInfo.client.product = 'premium';
userInfo.client.has_active_subscription = true; // eslint-disable-line camelcase
userInfo.permissions = {
    'can_be_deleted': false,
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
    'can_alerting': true
};

module.exports = {
    'api': {
        '/api/accounts/user_info': userInfo,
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
                    'members': [
                        {
                            'id': 1,
                            'email': 'ford@emailmeter.com',
                            'google_user_id': '117832155499128189436',
                            'full_name': 'Ford Prefect',
                            'expires_at': null,
                            'status': 'A'
                        },
                        {
                            'id': 2,
                            'email': 'aldous@emailmeter.com',
                            'google_user_id': '117832155499328189537',
                            'full_name': 'Aldous Klementyna',
                            'expires_at': null,
                            'status': 'L'
                        }
                    ],
                    'managers': []
                }
            ]
        },
        '/api/teams/invitations/': {
            'count': 5,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': '7d6c0681-2b9f-4b2a-9fa5-16d94ad7cd46',
                    'kind': 'team',
                    'created_by': '04963336-ad7f-4b8f-bc14-a37e1a0cb40f',
                    'sent_to': 'terri30@gmail.com',
                    'registered_user': null,
                    'status': 'P',
                    'team': 'fdfe7844-48e2-49f2-a450-0efc96a46173'
                },
                {
                    'id': 'b2363926-36c1-4472-9417-fc2258651fd6',
                    'kind': 'team',
                    'created_by': '04963336-ad7f-4b8f-bc14-a37e1a0cb40f',
                    'sent_to': 'uparsons@butler-beasley.com',
                    'registered_user': null,
                    'status': 'R',
                    'team': 'fdfe7844-48e2-49f2-a450-0efc96a46173'
                }
            ]
        },
        '/api/alerting/custom-metrics/': {
            'count': 1,
            'next': null,
            'previous': null,
            'results': [
                {
                    'id': '434bbe4a-f88d-49c2-918a-ea28f8f8d221',
                    'created': '2021-07-28T14:28:08.844499Z',
                    'modified': '2021-07-28T14:28:08.844529Z',
                    'slug': 'test',
                    'client_user': '3c40ce8d-4f0d-45cf-b31f-f9a982cadf39',
                    'name': 'test',
                    'query': 'total_received_emails',
                    'query_params': { 'user_ids': '117832155499128189436,117832155499128189536,117832155499328189537' }
                }
            ]
        }
    }
};
