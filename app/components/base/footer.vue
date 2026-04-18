<template>
    <footer v-once class="footer is-size-9">
        <div class="level is-mobile">
            <div class="level-right">
                <span class="level-item flex-grow">
                    <a href="https://www.emailmeter.com/privacy-policy" class="has-text-grey-darker" target="_blank" rel="noopener">Privacy</a>
                </span>
                <span class="level-item flex-grow">
                    <a href="https://www.emailmeter.com/terms-of-service" class="has-text-grey-darker" target="_blank" rel="noopener">Terms</a>
                </span>
                <span class="level-item flex-grow">
                    <a href="mailto:hello@emailmeter.com" class="has-text-grey-darker" target="_blank">Contact Us</a>
                </span>
                <span v-if="$waffle.switch_is_active('show_nolt')" class="level-item flex-grow">
                    <a href="https://portal.productboard.com/emailmeter/1-email-meter-feedback-board" target="_blank" class="has-text-grey-darker">Share Feedback</a>
                </span>
            </div>
        </div>
    </footer>
</template>

<style lang="scss" scoped>
@import '../../styles/mixins';

.footer {
    @include mobile {
        .level-right {
            width: 100%;
        }
    }

    @include touch {
        margin-bottom: 73px;
    }
}
</style>
