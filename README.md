Email Meter Client Frontend
=================

The Client Frontend of Email Meter

To build:
1. `npm install`
2. `npm run serve` will run frontend app on 8123
3. Startup the API:
   1. `npm run start-api` will run against the backend
   2. `npm run start-dummy-api` will run against the dummy server
> As an alternative you can run `npm run serve:dummy` or `npm run serve:backend` (docker environment should be up a running in this case)

To switch between user roles with dummy server make a
`GET` request to `http://localhost:8022/rol-switch/?tiers=<rol1,rol2>` (comma separated)

Available roles are:
* `premium`
* `team`
* `basic`

To execute test:
* Option 1: `npm run full-test` will perform a whole project cleanup, build, and test
* Option 2: `npm test` expect the app to be compiled already

To execute linter:
* `npm run lint`

To Automatically fix linting problems (when possible):
* `npm run lint-fix`
