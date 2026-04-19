/* eslint-disable max-lines,max-len */
const assert = require('assert');
const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Settings', function () {
    this.timeout(10000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    after(async () => {
        await browser.close();
    });

    describe('Navigation', () => {
        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Go To Settings', async () => {
            await browser.open(configUrls.report);

            await browser.waitFor('#main-menu');
            await browser.click('#main-menu .push-bottom .em-icon.menu-settings');
            await browser.waitForUrl(configUrls.settingsGeneral);
            await browser.assert.url(configUrls.settingsGeneral);
        });

        it('Basic User', async () => {
            await browser.open(configUrls.settingsGeneral);

            await browser.assert.textContains('#settings-navigation a', 'Settings');
            await browser.assert.not.textContains('#settings-navigation a', 'Team Management');
        });

        it('Premium User Without Team', async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            await browser.open(configUrls.settingsGeneral);

            await browser.assert.textContains('#settings-navigation a', 'Settings');
            await browser.assert.not.textContains('#settings-navigation a', 'Team Management');
        });

        it('Premium User With Team', async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.team);
            await browser.open(configUrls.settingsGeneral);

            await browser.assert.textContains('#settings-navigation a', 'Settings');
            await browser.assert.textContains('#settings-navigation a', 'Team Management');
        });
    });

    describe('General Settings', () => {
        beforeEach(async () => {
            await browser.open(configUrls.settingsGeneral);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Default Values', async () => {
            await browser.assert.checked('#monthly-setting input');
            await browser.assert.not.checked('#weekly-setting input');
            await browser.assert.value('#timezone-setting select', 'UTC');
        });

        it('Update Settings', async () => {
            const userInfoUrl = 'http://localhost:8021/api/accounts/user_info';
            const userData = Object.assign({}, apiEndpoints.getEndpoint('basic', '/api/accounts/user_info'), {
                timezone: 'Europe/Madrid',
                'email_monthly': false,
                'email_weekly': true
            });
            const settingsMock = await browser.requests.mock(userInfoUrl, {
                body: userData,
                method: 'PATCH'
            });
            await browser.click('#monthly-setting input');
            await browser.assert.not.checked('#monthly-setting input');

            await browser.click('#weekly-setting input');
            await browser.assert.checked('#weekly-setting input');

            await browser.select('#timezone-setting select', 'Europe/Madrid');
            await browser.assert.value('#timezone-setting select', 'Europe/Madrid');

            await browser.clickText('Save');
            await settingsMock.waitUntilCalled();

            await browser.assert.not.checked('#monthly-setting input');
            await browser.assert.checked('#weekly-setting input');
            await browser.assert.value('#timezone-setting select', 'Europe/Madrid');

            const requests = await browser.requests.filter.url(userInfoUrl).method('PATCH').requests;
            const postData = JSON.parse(requests[0].postData());
            assert.strictEqual(postData.email_monthly, false);
            assert.strictEqual(postData.email_weekly, true);
            assert.strictEqual(postData.timezone, 'Europe/Madrid');

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Done! You’ve updated your settings successfully.');
        });
    });

    describe('Advanced Settings', () => {
        beforeEach(async () => {
            await browser.open(configUrls.settings);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Delete Account', async () => {
            const deleteAccountMock = await browser.requests.mock('http://localhost:8021/api/accounts/delete-oauth-account/', {
                body: {},
                status: 204,
                method: 'DELETE'
            });

            await browser.clickText('#settings', 'Show Advanced Settings');
            await browser.clickText('#settings .advanced-settings', 'Delete');

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', 'Delete Account?');

            await browser.clickText('.modal-content', 'Yes, Delete Account');
            await deleteAccountMock.waitUntilCalled();
        });
    });

    describe('Team Management', () => {
        beforeEach(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.team);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Go To Add Members', async () => {
            await browser.open(`${configUrls.settings}/team-management`);

            await browser.clickText('#team-management', 'Add Members');
            await browser.waitForUrl(`${configUrls.settings}/team-management/grow`);
            await browser.assert.url(`${configUrls.settings}/team-management/grow`);
        });

        it('Go To Team Management from Grow Team', async () => {
            await browser.open(`${configUrls.settings}/team-management/grow`);

            await browser.clickText('#team-grow', '< Back to Team Management');
            await browser.waitForUrl(`${configUrls.settings}/team-management`);
            await browser.assert.url(`${configUrls.settings}/team-management`);
        });

        it('Team Grow', async () => {
            const sendEmailsData = {
                'count': 1,
                'next': null,
                'previous': null,
                'results': [
                    {
                        'id': '7d6c0681-2b9f-4b2a-9fa5-16d94ad7cd36',
                        'kind': 'team',
                        'created_by': '04963336-ad7f-4b8f-bc14-a37e1a0cb40f',
                        'sent_to': 'foo@bar.com',
                        'registered_user': null,
                        'status': 'P',
                        'team': 'fdfe7844-48e2-49f2-a450-0efc96a46173'
                    }
                ]
            };

            const sendEmailsMock = await browser.requests.mock('http://localhost:8021/api/teams/invitations/bulk/', {
                body: sendEmailsData,
                method: 'POST',
                status: 201
            });

            await browser.open(`${configUrls.settings}/team-management/grow`);

            const continueBtn = await browser.findByText('#team-grow', 'Continue');
            await browser.assert.disabled(continueBtn[0]);

            await browser.type('#team-grow .input', 'foo@bar.com');
            await browser.clickTextContaining('#team-grow', 'Invite');

            await browser.waitUntilEnabled(continueBtn[0]);
            await browser.clickText('#team-grow', 'Continue');

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', 'Last step — confirm your new members');
            await browser.assert.textContains('.modal-content', '$50/month');
            await browser.assert.textContains('.modal-content', 'foo@bar.com');

            await browser.clickText('.modal-content', 'Confirm');
            await sendEmailsMock.waitUntilCalled();

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.wait(1);
            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.wait(1);
            await browser.assert.not.visible('.modal-content');
        });

        it('Team Members', async () => {
            const teamsData = {
                'count': 1,
                'next': null,
                'previous': null,
                'results': [
                    {
                        'id': 'fdfe7844-48e2-49f2-a450-0efc96a46173',
                        'leader': '1b188442-c7e8-4091-a4e2-5880682af59a',
                        'client': '4ff4c7eb-1f31-4e9a-ab04-74561ecf1ae1',
                        'name': '',
                        'members': [
                            {
                                'id': 1,
                                'email': 'ford@emailmeter.com',
                                'google_user_id': '117832155499128189536',
                                'full_name': 'Ford Prefect',
                                'expires_at': null,
                                'status': 'A'
                            },
                            {
                                'id': 2,
                                'email': 'aldous@emailmeter.com',
                                'google_user_id': '117832155499128189537',
                                'full_name': 'Aldous Klementyna',
                                'expires_at': null,
                                'status': 'L'
                            },
                            {
                                'id': 3,
                                'email': 'pauline@emailmeter.com',
                                'google_user_id': '117832155499128189538',
                                'full_name': 'Pauline Hariwini',
                                'expires_at': null,
                                'status': 'I'
                            },
                            {
                                'id': 4,
                                'email': 'wasd@emailmeter.com',
                                'google_user_id': '117832165499128189538',
                                'full_name': 'Was Hariwini',
                                'expires_at': 1543622400,
                                'status': 'A'
                            }
                        ],
                        'managers': []
                    }
                ]
            };

            const teamsMock = await browser.requests.mock('http://localhost:8021/api/teams/', {
                body: teamsData,
                method: 'GET',
                status: 200
            });

            await browser.open(`${configUrls.settings}/team-management`);

            await browser.assert.textContains('#team-management', 'Team Members (4)');

            await browser.assert.textContains('#team-management #members-table tr:nth-child(1)', 'Ford Prefect');
            await browser.assert.textContains('#team-management #members-table tr:nth-child(1)', 'ford@emailmeter.com');
            await browser.assert.element('#team-management  #members-table tr:nth-child(1) i.em-icon.ok-circle', 1);
            await browser.assert.textContains('#team-management #members-table tr:nth-child(1)', 'Active member');

            await browser.assert.textContains('#team-management #members-table tr:nth-child(2)', 'Aldous Klementyna');
            await browser.assert.textContains('#team-management #members-table tr:nth-child(2)', 'aldous@emailmeter.com');
            await browser.assert.element('#team-management  #members-table tr:nth-child(2) i.em-icon.clock', 1);
            await browser.assert.textContains('#team-management #members-table tr:nth-child(2)', 'Loading data');

            await browser.assert.textContains('#team-management #members-table tr:nth-child(3)', 'Pauline Hariwini');
            await browser.assert.textContains('#team-management #members-table tr:nth-child(3)', 'pauline@emailmeter.com');
            await browser.assert.element('#team-management  #members-table tr:nth-child(3) i.em-icon.error-circle', 1);
            await browser.assert.textContains('#team-management #members-table tr:nth-child(3)', 'Lost access');

            await browser.assert.textContains('#team-management #members-table tr:nth-child(4)', 'Was Hariwini');
            await browser.assert.textContains('#team-management #members-table tr:nth-child(4)', 'wasd@emailmeter.com');
            await browser.assert.element('#team-management  #members-table tr:nth-child(4) i.em-icon.cancel-circle', 1);
            await browser.assert.textContains('#team-management #members-table tr:nth-child(4)', 'Member removed (Dec 1, 2018)');

            await browser.assert.textContains(
                '.notification',
                'We lost access to the following accounts over a week ago: pauline@emailmeter.com. Metrics won’t be accurate until they log in to Email Meter. Go to Team Management to check the status or read this article for more details.'
            );

            teamsMock.assert.called(1);
        });

        it('Delete Member', async () => {
            const deleteMemberMock = await browser.requests.mock('http://localhost:8021/api/teams/fdfe7844-48e2-49f2-a450-0efc96a46173/members/1/', {
                body: {},
                method: 'DELETE',
                status: 200
            });

            await browser.open(`${configUrls.settings}/team-management`);

            await browser.clickText('#team-management', 'Delete member', 0);

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', 'You’re about to delete a member');
            await browser.assert.textContains('.modal-content', 'Are you sure you want to delete ford@emailmeter.com?');

            await browser.clickText('.modal-content', 'Delete member');
            await deleteMemberMock.waitUntilCalled();

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });

        it('Delete Member (Keep)', async () => {
            await browser.open(`${configUrls.settings}/team-management`);
            await browser.clickText('#team-management', 'Delete member', 0);

            await browser.waitFor('.modal-content');

            await browser.clickText('.modal-content', 'Keep member');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });

        it('Pending Invitations', async () => {
            await browser.open(`${configUrls.settings}/team-management`);

            await browser.assert.textContains('#team-management', 'Invitations Pending (2)');

            await browser.assert.textContains('#team-management #invitations-table tr:nth-child(1)', 'terri30@gmail.com');
            await browser.assert.element('#team-management #invitations-table tr:nth-child(1) i.em-icon.clock', 1);
            await browser.assert.textContains('#team-management #invitations-table tr:nth-child(1)', 'Invitation pending');

            await browser.assert.textContains('#team-management #invitations-table tr:nth-child(2)', 'uparsons@butler-beasley.com');
            await browser.assert.element('#team-management #invitations-table tr:nth-child(2) i.em-icon.error-circle', 1);
            await browser.assert.textContains('#team-management #invitations-table tr:nth-child(2)', 'Invitation declined');
        });

        it('Resend Invitation', async () => {
            const resendInvitationMock = await browser.requests.mock('http://localhost:8021/api/teams/invitations/7d6c0681-2b9f-4b2a-9fa5-16d94ad7cd46/resend/', {
                body: {},
                status: 200,
                method: 'POST'
            });

            await browser.open(`${configUrls.settings}/team-management`);
            await browser.assert.element('#invitations');
            await browser.clickTextContaining('#invitations', 'Resend');
            await resendInvitationMock.waitUntilCalled();

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Sent! You’ve resent this message successfully.');
        });

        it('Cancel Invitation', async () => {
            const cancelInvitationMock = await browser.requests.mock('http://localhost:8021/api/teams/invitations/7d6c0681-2b9f-4b2a-9fa5-16d94ad7cd46/', {
                body: {},
                status: 200,
                method: 'DELETE'
            });

            await browser.open(`${configUrls.settings}/team-management`);

            await browser.clickText('#invitations', 'Delete');

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', "You're about to remove this invitation");
            await browser.assert.textContains('.modal-content', 'Are you sure you want to remove the invitation you sent to terri30@gmail.com?');

            await browser.clickTextContaining('.modal-content', 'Remove');
            await cancelInvitationMock.waitUntilCalled();

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Canceled! You’ve canceled this invitation successfully.');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });

        it('Cancel Invitation (Keep)', async () => {
            await browser.open(`${configUrls.settings}/team-management`);
            await browser.clickText('#invitations', 'Delete', 0);

            await browser.waitFor('.modal-content');

            await browser.clickText('.modal-content', 'Keep invitation');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });
    });
    describe('Business Hours', () => {
        beforeEach(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            await browser.open(configUrls.settings);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Switch disables inputs', async () => {
            const inputsDisabled = '#business-hours-setting > div.cursor-not-allowed > div.business-hours-disabled';
            await browser.waitFor(inputsDisabled);
            await browser.click('#business-hours-checkbox');
            await browser.waitUntilNotVisible(inputsDisabled);
            await browser.click('#business-hours-checkbox');
            await browser.waitFor(inputsDisabled);
        });

        it('Select ranges disabled', async () => {
            const from = '#business-hours-setting div.select:nth-child(1) > select';
            const to = '#business-hours-setting div.select:nth-child(3) > select';
            await browser.click('#business-hours-checkbox');
            await browser.waitFor(from);
            await browser.select(from, '5');
            await browser.waitFor((s) => document.querySelectorAll(s).length === 5, 250, `${to} > option:disabled`); // eslint-disable-line max-nested-callbacks
            await browser.select(to, '16');
            await browser.waitFor((s) => document.querySelectorAll(s).length === 7, 250, `${from} > option:disabled`); // eslint-disable-line max-nested-callbacks
        });

        it('Add and remove rows', async () => {
            const add = '#business-hours-setting div.cursor-pointer';
            const rows = '#business-hours-setting .bh-item';
            await browser.click('#business-hours-checkbox');
            await browser.waitFor((s) => document.querySelectorAll(s).length === 1, 100, rows); // eslint-disable-line max-nested-callbacks
            await browser.assert.elements(rows, 1);
            await browser.click(add);
            await browser.assert.elements(rows, 2);
            await browser.click(add);
            await browser.assert.elements(rows, 3);
            await browser.click(add);
            await browser.assert.elements(rows, 4);
            await browser.click(add);
            await browser.assert.elements(rows, 5);

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(1)');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item button.circle-button:nth-child(2)');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item button.circle-button:nth-child(3)');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(6) > .bh-item button.circle-button:nth-child(4)');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(7) > .bh-item button.circle-button:nth-child(5)');

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item .remove-btn');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item .remove-btn');

            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(2)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item button.circle-button:nth-child(3)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item button.circle-button:nth-child(5)', 'is-primary');
        });

        it('Data is sent correctly', async () => {
            await browser.click('#business-hours-checkbox');
            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(1)');

            const userData = Object.assign({}, apiEndpoints.getEndpoint('basic', '/api/accounts/user_info'), {
                timezone: 'Europe/Madrid',
                'email_monthly': false,
                'email_weekly': true,
                'business_hours': [[['Wed', 'Thu'], '2:00:00', '6:00:00']],
                'business_hours_enabled': true,
                'query_global_settings': { 'exclude_automated': { 'type': 'automated', 'active': true, 'setValue': false } }
            });
            const settingsMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userData,
                method: 'PATCH'
            });
            await browser.clickText('Save');
            await settingsMock.waitUntilCalled();
            await settingsMock.assert.postBody({
                'email_weekly': false,
                'email_monthly': true,
                'timezone': 'UTC',
                'business_hours_enabled': true,
                'business_hours': [[['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], '8:00:00', '17:00:00']],
                'query_global_settings': { 'exclude_automated': { 'type': 'automated', 'active': true, 'setValue': false } }
            });
        });

        it('Data is shown correctly from request', async () => {
            await browser.assert.not.checked('#business-hours-checkbox');
            await browser.waitFor((s) => document.querySelectorAll(s).length === 1, 100, '#business-hours-setting div.column > div.is-primary-light'); // eslint-disable-line max-nested-callbacks
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(1)', 'is-white');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(2)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(3)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(4)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(5)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(6)', 'is-primary');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(7)', 'is-white');

            await browser.assert.selectedOptions('#business-hours-setting div.select:nth-child(1) > select', '8');
            await browser.assert.selectedOptions('#business-hours-setting div.select:nth-child(3) > select', '17');
        });

        it('Errors are shown correctly from request', async () => {
            const add = '#business-hours-setting div.cursor-pointer';
            await browser.click('#business-hours-checkbox');
            await browser.click(add);
            await browser.click(add);
            await browser.click(add);
            await browser.click(add);

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item button.circle-button:nth-child(1)');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item div.select:nth-child(1) > select', '1');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item div.select:nth-child(3) > select', '2');

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item button.circle-button:nth-child(2)');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item div.select:nth-child(1) > select', '3');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item div.select:nth-child(3) > select', '4');

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item button.circle-button:nth-child(3)');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item div.select:nth-child(1) > select', '5');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item div.select:nth-child(3) > select', '6');

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(6) > .bh-item button.circle-button:nth-child(4)');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(6) > .bh-item div.select:nth-child(1) > select', '7');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(6) > .bh-item div.select:nth-child(3) > select', '8');

            await browser.click('#business-hours-setting .columns > .column.is-full:nth-child(7) > .bh-item button.circle-button:nth-child(5)');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(7) > .bh-item div.select:nth-child(1) > select', '9');
            await browser.select('#business-hours-setting .columns > .column.is-full:nth-child(7) > .bh-item div.select:nth-child(3) > select', '10');

            const settingsMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: {
                    'business_hours': {
                        error: 'overlaps',
                        overlaps: {
                            1: 2,
                            3: 4
                        }
                    }
                },
                method: 'PATCH',
                status: 422
            });
            await browser.clickText('Save');
            await settingsMock.waitUntilCalled();
            await browser.waitFor('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item.is-danger-light');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(3) > .bh-item', 'is-primary-light');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(4) > .bh-item', 'is-danger-light');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(5) > .bh-item', 'is-danger-light');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(6) > .bh-item', 'is-danger-light');
            await browser.assert.class('#business-hours-setting .columns > .column.is-full:nth-child(7) > .bh-item', 'is-danger-light');
        });
    });
});
