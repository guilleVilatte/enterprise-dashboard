export default {
    data() {
        return {
            allOwnSuggestions: [],
            fiveOwnSuggestions: [],
            yearly2022FiveOwnSuggestions: []
        };
    },
    watch: {
        suggestions: {
            immediate: true,
            handler(newVal) {
                this.setAllOwnSuggestions(newVal);
                this.fiveOwnSuggestions = this.allOwnSuggestions.splice(0, 5);
            }
        },
        yearly2022suggestions: {
            immediate: true,
            handler(newVal) {
                this.setAllOwnSuggestions(newVal);
                this.yearly2022FiveOwnSuggestions = this.allOwnSuggestions.splice(0, 5);
            }
        }
    },
    methods: {
        removeSuggestion(index) {
            this.$set(this.ownSuggestions, index, { empty: true });
            setTimeout(() => {
                if (this.allOwnSuggestions.length > 0) {
                    this.$set(this.ownSuggestions, index, this.allOwnSuggestions[0]);
                    this.$delete(this.allOwnSuggestions, 0);
                } else {
                    this.$delete(this.ownSuggestions, index);
                }
            }, 260);
        },
        setAllOwnSuggestions(val) {
            if (val) this.allOwnSuggestions = val.slice(0);
        }
    }
};
