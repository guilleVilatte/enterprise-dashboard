<template>
    <swiper ref="mySwiper" :options="swiperOption" :auto-update="true">
        <swiper-slide v-for="testimonial in shuffledTestimonials" :key="testimonial.id" class="box slide py-8" data-swiper-autoplay="7000">
            {{ testimonial.comment }}
            <div class="flex h-6 max-w-48 mt-4">
                <img :src="testimonial.img" class="max-h-full mt-auto" />
            </div>
        </swiper-slide>
    </swiper>
</template>

<script>
import { Swiper, SwiperSlide } from 'vue-awesome-swiper';

import BibliuLogo from '../../../resources/static/images/brands/bibliu.svg';
import BunlimitedLogo from '../../../resources/static/images/brands/bunlimited.png';
import CloudastaLogo from '../../../resources/static/images/brands/cloudasta.svg';
import DwyerLogo from '../../../resources/static/images/brands/dwyer.svg';
import EntiretyLogo from '../../../resources/static/images/brands/entirety.png';
import OutreachLogo from '../../../resources/static/images/brands/outreach.svg';
import PayDayHCMLogo from '../../../resources/static/images/brands/paydayhcm.svg';
import TheActusGroupLogo from '../../../resources/static/images/brands/theactusgroup.png';

export default {
    components: {
        Swiper,
        SwiperSlide
    },
    /**
     *  @returns {{testimonials: {id: string, comment: string, img: any}[] }}
     */
    data() {
        return {
            testimonials: [
                {
                    comment: '“Email Meter is great to track our team’s day-to-day KPIs without changing the way we work. It’s great and requires zero effort.”',
                    img: BibliuLogo,
                    id: 'bibliu'
                },
                {
                    comment: '“We can keep track of our Sales and Customer Service teams KPIs in a simple but powerful way with Email Meter.”',
                    img: OutreachLogo,
                    id: 'outreach'
                },
                {
                    comment: '“Now we’re able to get insight into busy and slow hours, which help us balance workload and ensure we have coverage at all times.”',
                    img: CloudastaLogo,
                    id: 'cloudasta'
                },
                {
                    comment: '“Their software completely blew us away. It gives us insights across our company that we could have never imagined.” ',
                    img: DwyerLogo,
                    id: 'dwyer'
                },
                {
                    comment: '“Since implementing Email Meter, our response time has improved by 71% — and continues to get better every month.”',
                    img: PayDayHCMLogo,
                    id: 'pay-day-hcm'
                },
                {
                    comment: '“We’ve been able to maintain our email SLAs since we started using Email Meter to track our Customer Service inboxes.”',
                    img: EntiretyLogo,
                    id: 'entirety'
                },
                {
                    comment: '“Email Meter has been an awesome tool for us to track the performance of our team and motivate them to reply quickly to customers.”',
                    img: TheActusGroupLogo,
                    id: 'the-actus-group'
                },
                {
                    comment: '“It’s been a very productive tool for us to quantify employee performance and assess communication trends.”',
                    img: BunlimitedLogo,
                    id: 'bunlimited'
                }
            ],
            swiperOption: {
                centeredSlides: true,
                loop: true,
                slidesPerView: 'auto',
                loopedSlides: 3,
                simulateTouch: false,
                spaceBetween: 40
            }
        };
    },
    computed: {
        swiper() {
            return this.$refs.mySwiper.$swiper;
        },
        shuffledTestimonials() {
            return this.testimonials.slice(0).sort(() => Math.random() - 0.5);
        }
    },
    mounted() {
        this.swiper.autoplay.start();
    }
};
</script>
<style lang="scss" scoped>
@import 'swiper/css/swiper.css';
.slide {
    width: 393px !important;
    .brand {
        letter-spacing: 2px;
    }
}
</style>
