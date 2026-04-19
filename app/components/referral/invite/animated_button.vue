<template>
    <button :class="{ 'confetti-button animate': confetti }" :disabled="disabled" @click="invite">
        <b>{{ text }}</b>
    </button>
</template>

<script>
export default {
    name: 'Suggestion',
    props: {
        text: {
            type: String,
            required: true
        },
        disabled: {
            type: Boolean,
            default: false
        },
        reset: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            confetti: false
        };
    },
    methods: {
        invite() {
            this.confetti = true;
            this.$emit('click');
            if (this.reset) this.doReset();
        },
        doReset() {
            setTimeout(() => {
                this.confetti = false;
            }, 2000);
        }
    }
};
</script>
<style lang="scss" scoped>
@import '../../../styles/variables';
button {
    color: $primary-300 !important;
    border: solid 1px $primary-300;

    &:hover {
        background-color: $primary-300 !important;
        color: white !important;
    }
}

.confetti-button {
    border: none;
    background-color: $primary-300;
    color: white !important;
    transition:
        transform ease-in 0.01s,
        box-shadow ease-in 0.25s;
    box-shadow: 0 2px 25px $secondary;
}

.confetti-button:before,
.confetti-button:after {
    position: absolute;
    content: '';
    width: 110%;
    height: 110%;
    left: 0%;
    transition: all ease-in-out 0.05s;
    background-repeat: no-repeat;
}

.confetti-button:before {
    top: -75%;
    background-image:
        radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, transparent 20%, $primary-300 20%, transparent 30%),
        radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%),
        radial-gradient(circle, transparent 10%, $primary-300 15%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%),
        radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%);
    background-size:
        10% 10%,
        20% 20%,
        15% 15%,
        20% 20%,
        18% 18%,
        10% 10%,
        15% 15%,
        10% 10%,
        18% 18%;
}

.confetti-button:after {
    bottom: -110%;
    background-image:
        radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%),
        radial-gradient(circle, transparent 10%, $primary-300 15%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%),
        radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%), radial-gradient(circle, $primary-300 20%, transparent 20%);
    background-size:
        15% 15%,
        20% 20%,
        18% 18%,
        20% 20%,
        15% 15%,
        10% 10%,
        20% 20%;
}

.confetti-button.animate:before {
    animation: topBubbles ease-in-out 0.8s forwards;
}

.confetti-button.animate:after {
    animation: bottomBubbles ease-in-out 0.8s forwards;
}

@keyframes topBubbles {
    0% {
        background-position:
            5% 90%,
            10% 90%,
            10% 90%,
            15% 90%,
            25% 90%,
            25% 90%,
            40% 90%,
            55% 90%,
            70% 90%;
    }
    50% {
        background-position:
            0% 80%,
            0% 20%,
            10% 40%,
            20% 0%,
            30% 30%,
            22% 50%,
            50% 50%,
            65% 20%,
            90% 30%;
    }
    100% {
        background-position:
            0% 70%,
            0% 10%,
            10% 30%,
            20% -10%,
            30% 20%,
            22% 40%,
            50% 40%,
            65% 10%,
            90% 20%;
        background-size:
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%;
    }
}
@keyframes bottomBubbles {
    0% {
        background-position:
            10% -10%,
            30% 10%,
            55% -10%,
            70% -10%,
            85% -10%,
            70% -10%,
            70% 0%;
    }
    50% {
        background-position:
            0% 80%,
            20% 80%,
            45% 60%,
            60% 100%,
            75% 70%,
            95% 60%,
            105% 0%;
    }
    100% {
        background-position:
            0% 90%,
            20% 90%,
            45% 70%,
            60% 110%,
            75% 80%,
            95% 70%,
            110% 10%;
        background-size:
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%,
            0% 0%;
    }
}
</style>
