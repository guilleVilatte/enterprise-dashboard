import UserApi from '../api/user_api';
import { BATCH_KINDS } from '../models/batch';

function filterBatch(batches, kinds) {
    return batches.reduce((acc, batch) => {
        if (!kinds.includes(batch.kind)) return acc;
        else if (acc === null) return batch;
        else if (!batch.isComplete()) return batch;
        else return acc;
    }, null);
}

export default {
    namespaced: true,
    state: {
        batches: []
    },
    getters: {
        onboardingBatch: (state) => {
            return filterBatch(state.batches, [BATCH_KINDS.onboarding]);
        },
        premiumBatch: (state) => {
            return filterBatch(state.batches, [BATCH_KINDS.premium, BATCH_KINDS.premiumTeam]);
        },
        restoreBatch: (state) => {
            return filterBatch(state.batches, [BATCH_KINDS.restore]);
        },
        yearly2022Batch: (state) => {
            return filterBatch(state.batches, [BATCH_KINDS.yearly2022]);
        }
    },
    mutations: {
        setBatches(state, batches) {
            state.batches = batches;
        },
        updateBatch(state, batch) {
            const index = state.batches.findIndex(({ id }) => id === batch.id);
            if (index === -1) {
                state.batches.push(batch);
            } else {
                state.batches[index] = batch;
            }
        }
    },
    actions: {
        fetchBatches(context) {
            return UserApi.getAllBatches().then((batches) => {
                context.commit('setBatches', batches);
            });
        },
        pollBatchProgress(context, { kind, timelapse }) {
            return UserApi.getBatchProgress(kind, timelapse, (data) => {
                context.commit('updateBatch', data);
            });
        }
    }
};
