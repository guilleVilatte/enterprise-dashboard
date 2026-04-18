module.exports = {
    setupIntent: {
        'id': 'seti_1IDu0lGvaNOCXIpXlMxTqaxI',
        'object': 'setup_intent',
        'allowed_source_types': ['card'],
        'amount': 18000,
        'canceled_at': null,
        'cancellation_reason': null,
        'capture_method': 'automatic',
        'client_secret': 'seti_1IDu0lGvaNOCXIpXlMxTqaxI_secret_OIV0i977CJ5RVeORwHxNOqqOH',
        'confirmation_method': 'automatic',
        'created': 1592307352,
        'currency': 'usd',
        'description': null,
        'last_payment_error': null,
        'livemode': false,
        'next_action': {
            'type': 'use_stripe_sdk',
            'use_stripe_sdk': {
                'type': 'stripe_3ds2_challenge',
                'stripe_js': {
                    'three_d_secure_2_source': 'src_1Gud53GvaNOCXIpXVzxGLCW0',
                    'directory_server_name': 'visa',
                    'server_transaction_id': 'c38e0ea3-0a89-4734-ae43-4e60ab723051',
                    'acs_transaction_id': '9de6f8e3-0b4d-406c-b5c7-6ab08a635a84',
                    'acs_url': 'https://testmode-acs.stripe.com/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge',
                    'creq':
                        'eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6ImMzOGUwZWEzLTBhODktNDczNC1hZTQzLTRlNjBhYjcyMzA1MSIsImFjc1RyYW5zSUQiOiI5ZGU2ZjhlMy0wYjRkLTQwNmMtYjVjNy02YWIwOGE2MzVhODQiLCJjaGFsbGVuZ2VXaW5kb3dTaXplIjoiMDUiLCJtZXNzYWdlVHlwZSI6IkNSZXEiLCJtZXNzYWdlVmVyc2lvbiI6IjIuMS4wIn0=',
                    'three_ds_optimizations': 'k'
                }
            }
        },
        'next_source_action': {
            'type': 'use_stripe_sdk',
            'use_stripe_sdk': {
                'type': 'stripe_3ds2_challenge',
                'stripe_js': {
                    'three_d_secure_2_source': 'src_1Gud53GvaNOCXIpXVzxGLCW0',
                    'directory_server_name': 'visa',
                    'server_transaction_id': 'c38e0ea3-0a89-4734-ae43-4e60ab723051',
                    'acs_transaction_id': '9de6f8e3-0b4d-406c-b5c7-6ab08a635a84',
                    'acs_url': 'https://testmode-acs.stripe.com/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge',
                    'creq':
                        'eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6ImMzOGUwZWEzLTBhODktNDczNC1hZTQzLTRlNjBhYjcyMzA1MSIsImFjc1RyYW5zSUQiOiI5ZGU2ZjhlMy0wYjRkLTQwNmMtYjVjNy02YWIwOGE2MzVhODQiLCJjaGFsbGVuZ2VXaW5kb3dTaXplIjoiMDUiLCJtZXNzYWdlVHlwZSI6IkNSZXEiLCJtZXNzYWdlVmVyc2lvbiI6IjIuMS4wIn0=',
                    'three_ds_optimizations': 'k'
                }
            }
        },
        'payment_method': 'pm_1Gud52GvaNOCXIpXCWZeWrge',
        'payment_method_types': ['card'],
        'receipt_email': null,
        'setup_future_usage': 'off_session',
        'shipping': null,
        'source': null,
        'status': 'requires_source_action'
    },
    setupIntentUrl: 'https://api.stripe.com/v1/setup_intents/seti_1IDu0lGvaNOCXIpXlMxTqaxI',
    confirmUrl: 'https://api.stripe.com/v1/setup_intents/seti_1IDu0lGvaNOCXIpXlMxTqaxI/confirm',
    challengeUrl: 'https://testmode-acs.stripe.com/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge',
    challengeCompleteUrl: 'https://api.stripe.com/v1/3ds2/challenge_complete',
    completeUrl: 'https://testmode-acs.stripe.com/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge/complete',
    challengeCompleteResponse: {
        'id': 'threeds2_1Gv01dGvaNOCXIpX3ilwa4Gw',
        'object': 'three_d_secure_2',
        'ares': {
            'acsChallengeMandated': 'Y',
            'acsSignedContent': null,
            'acsTransID': '58a2f538-8ca2-4f14-97fe-2f92ae5699ad',
            'acsURL': 'https://testmode-acs.stripe.com/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gv01dGvaNOCXIpX3ilwa4Gw/challenge',
            'authenticationType': '01',
            'cardholderInfo': null,
            'messageExtension': null,
            'messageType': 'ARes',
            'messageVersion': '2.1.0',
            'sdkTransID': null,
            'threeDSServerTransID': '2d407fbe-b656-4c10-ab34-9974f46932dd',
            'transStatus': 'C'
        },
        'created': 1592395553,
        'creq':
            'eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6IjJkNDA3ZmJlLWI2NTYtNGMxMC1hYjM0LTk5NzRmNDY5MzJkZCIsImFjc1RyYW5zSUQiOiI1OGEyZjUzOC04Y2EyLTRmMTQtOTdmZS0yZjkyYWU1Njk5YWQiLCJjaGFsbGVuZ2VXaW5kb3dTaXplIjoiMDUiLCJtZXNzYWdlVHlwZSI6IkNSZXEiLCJtZXNzYWdlVmVyc2lvbiI6IjIuMS4wIn0=',
        'error': null,
        'fallback_redirect_url': null,
        'livemode': false,
        'source': 'src_1Gv01cGvaNOCXIpXVmph7qQv',
        'state': 'succeeded'
    },
    stripe3dSecureHtml: `<html>

    <head>
    </head>

    <body>
      <div class="ButtonGroup source-actions-3ds">
        <form method="post"
          action="/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge/complete"
          class="ActionForm">
          <input type="hidden" name="challenge" value="deny">
          <button id="test-source-fail-3ds" class="Button" type="submit">
            Fail
          </button>
        </form>

        <form method="post"
          action="/3d_secure_2_test/acct_1BdG5WGvaNOCXIpX/threeds2_1Gud53GvaNOCXIpX1za47JxD/challenge/complete"
          class="ActionForm">
          <input type="hidden" name="challenge" value="allow">
          <button id="test-source-authorize-3ds" class="Button Button--default" type="submit">
            Complete
          </button>
        </form>
      </div>
      </div>
      <script>
        document.getElementById("test-source-authorize-3ds").click();
      </script>
    </body>

    </html>`,
    stripe3dSecureChallengeCompleteHtml: `<html>
    <head>
        <link rel="icon" type="image/png" href="data:image/png;base64,iVBORw0KGgo=" />
    </head>

    <body>
        <script id="trampoline-payload" type="application/json">
            eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6IjJkNDA3ZmJlLWI2NTYtNGMxMC1h
                        YjM0LTk5NzRmNDY5MzJkZCIsImFjc0NvdW50ZXJBdG9TIjoiMDAxIiwiYWNz
                        VHJhbnNJRCI6IjU4YTJmNTM4LThjYTItNGYxNC05N2ZlLTJmOTJhZTU2OTlh
                        ZCIsImNoYWxsZW5nZUNvbXBsZXRpb25JbmQiOiJZIiwibWVzc2FnZVR5cGUi
                        OiJDUmVzIiwibWVzc2FnZVZlcnNpb24iOiIyLjEuMCIsInRyYW5zU3RhdHVz
                        IjoiWSJ9
        </script>
        <script src="/3d_secure_2/trampoline.js"></script>
    </body>
</html>
`
};
