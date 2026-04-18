1.3.0
=====
* Business hours (waffle switch business_hours)
* Pass extra request info to bugnag
* New data layer event on checkout
* Change phone number


1.2.3
=====
* Dayjs instead of momentjs
* Upgrade Wendigo
* Reports (custom): Allow one click to select 1 day range


1.2.2
=====
* Fix (report): not able to apply custom filters if coming from a route without timestamps
* Tests (filter nabvar): basic test suite for advanced filters


1.2.1
=====
* Fix (report): custom not loading if weekly or monthly ranges selected
* Reduce log level on barecancel


1.2.0
=====
* Barecancel when cancelling plan instead of typeform
* Fix (filter): do not allow appling filters without a daterange selected
* Fix (team): display spinner when data is loading
* Update favicon


1.1.0
=====
* Refactor [reports] to avoid re-render title and filter
* Fix some imports
* Disallow adding extra extra advanced filter when button is disabled
* Update dependencies


1.0.0
=====

* Not initial release but the first one with versioning
* Advanced filters as main feature
* Use JS modules instead of CommonJS
