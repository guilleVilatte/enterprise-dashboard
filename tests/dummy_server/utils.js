const fs = require('fs');

async function mockEndpoints(browser, apiEndpoints) {
    const endpoints = Object.keys(apiEndpoints);
    for (const endpoint of endpoints) {
        /* eslint-disable no-await-in-loop */
        await browser.requests.mock(`http://localhost:8021${endpoint}`, {
            body: apiEndpoints[endpoint],
            status: 200
        });
        /* eslint-enable no-await-in-loop */
    }
}

async function fillStripeModal(browser, stripeData) {
    // eslint-disable-line complexity
    stripeData = {
        postalCode: stripeData.postalCode || '',
        cardNo: stripeData.cardNo || '',
        cardExp: stripeData.cardExp || '',
        cardCvv: stripeData.cardCvv || ''
    };

    await browser.wait(1000);

    const regex = /^__privateStripeFrame/;
    const frames = await browser.page.frames().filter(f => {
        return regex.exec(f._name); // eslint-disable-line no-underscore-dangle
    });

    const cardNoInput = await frames[0].$('input[name=cardnumber]');
    await cardNoInput.type(stripeData.cardNo, { delay: 50 });
    await browser.wait(50);

    const cardExpInput = await frames[1].$('input[name=exp-date]');
    await cardExpInput.type(stripeData.cardExp, { delay: 50 });
    await browser.wait(50);

    const cardCvcInput = await frames[2].$('input[name=cvc]');
    await cardCvcInput.type(stripeData.cardCvv, { delay: 50 });
    await browser.wait(50);
}

async function fillStripeCard(browser, stripeData) {
    // eslint-disable-line complexity
    stripeData = {
        postalCode: stripeData.postalCode || '',
        cardNo: stripeData.cardNo || '',
        cardExp: stripeData.cardExp || '',
        cardCvv: stripeData.cardCvv || ''
    };

    await browser.wait(1000);

    const regex = /^__privateStripeFrame/;
    const frames = await browser.page.frames().filter(f => {
        return regex.exec(f._name); // eslint-disable-line no-underscore-dangle
    });

    const cardNoInput = await frames[0].$('input[name=cardnumber]');
    await cardNoInput.type(stripeData.cardNo, { delay: 50 });
    await browser.wait(50);

    const cardExpInput = await frames[0].$('input[name=exp-date]');
    await cardExpInput.type(stripeData.cardExp, { delay: 50 });
    await browser.wait(50);

    const cardCvcInput = await frames[0].$('input[name=cvc]');
    await cardCvcInput.type(stripeData.cardCvv, { delay: 50 });
    await browser.wait(50);

    const cpInput = await frames[0].$('.CardField-postalCode input.InputElement');
    await cpInput.type(stripeData.postalCode, { delay: 50 });
    await browser.wait(50);
}

const waffleWithoutYearly2020 = fs
    .readFileSync(`${__dirname}/dummy_data/dummywaffle`)
    .toString()
    .replace("yearly_report_2022': true", "yearly_report_2022': false");

module.exports = {
    mockEndpoints: mockEndpoints,
    fillStripeModal: fillStripeModal,
    fillStripeCard: fillStripeCard,
    waffleWithoutYearly2020: waffleWithoutYearly2020
};
