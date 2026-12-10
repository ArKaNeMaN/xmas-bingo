<script setup>
import {computed, onMounted, onUnmounted, ref} from "vue";
import BingoButton from "@/components/game/BingoButton.vue";
import {useUsedButtonsStore} from "@/stores/used-buttons.js";
import {useSeedStore} from "@/stores/seed.js";
import BgFireworks from "@/components/BgFireworks.vue";
import {frameForKey} from "@/lib/xmas-frames.js";
import {computeRowCounts} from "@/lib/xmas-layout.js";
import AuroraBg from "@/components/xmas/AuroraBg.vue";
import XmasGarland from "@/components/xmas/XmasGarland.vue";
import XmasOrnaments from "@/components/xmas/XmasOrnaments.vue";
import SnowDrift from "@/components/xmas/SnowDrift.vue";
import SnowLip from "@/components/xmas/SnowLip.vue";
import XmasGiftPile from "@/components/xmas/XmasGiftPile.vue";
import XmasScatteredGifts from "@/components/xmas/XmasScatteredGifts.vue";
import XmasTree from "@/components/xmas/XmasTree.vue";

const seed = useSeedStore();
const usedButtons = useUsedButtonsStore();

const scrollEl = ref(null);
const stageEl = ref(null);
const stageWidth = ref(0);
const stageHeight = ref(0);
let resizeObserver;

const numberedTracks = computed(() =>
    seed.sortedTracks.map((track, index) => ({track, number: index + 1})),
);

const rowCounts = computed(() =>
    computeRowCounts(numberedTracks.value.length, stageWidth.value, stageHeight.value),
);

const trackRows = computed(() => {
    let cursor = 0;

    return rowCounts.value.map((count) => {
        const row = numberedTracks.value.slice(cursor, cursor + count);
        cursor += count;
        return row;
    });
});

function measure() {
    if (!scrollEl.value || !stageEl.value) {
        return;
    }

    const stageStyle = getComputedStyle(stageEl.value);
    stageWidth.value = stageEl.value.clientWidth
        - parseFloat(stageStyle.paddingLeft)
        - parseFloat(stageStyle.paddingRight);
    stageHeight.value = scrollEl.value.clientHeight
        - parseFloat(stageStyle.paddingTop)
        - parseFloat(stageStyle.paddingBottom);
}

onMounted(() => {
    if (!scrollEl.value || !stageEl.value) {
        return;
    }

    resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(scrollEl.value);
    resizeObserver.observe(stageEl.value);
    measure();
});

onUnmounted(() => resizeObserver?.disconnect());

function onButtonUsed(uuid) {
    usedButtons.markAsUsed(uuid);
}

function isButtonUsed(uuid) {
    return usedButtons.isUsed(uuid);
}
</script>

<template>
    <div ref="scrollEl" class="h-full overflow-y-auto">
        <div class="xmas-game-scene relative flex min-h-full flex-col overflow-hidden">
            <AuroraBg/>
            <SnowDrift/>
            <XmasScatteredGifts/>
            <XmasGiftPile/>
            <XmasTree/>
            <XmasGarland/>
            <XmasOrnaments/>
            <SnowLip/>

            <div
                ref="stageEl"
                class="relative z-10 flex grow flex-col justify-evenly gap-4 px-4 pb-44 pt-28 sm:px-8 lg:pb-24"
            >
                <div
                    v-for="(row, rowIndex) in trackRows"
                    :key="rowIndex"
                    class="flex w-full items-center justify-evenly gap-4"
                >
                    <BingoButton
                        v-for="item in row"
                        :key="item.track.uuid"
                        :url="item.track.url"
                        :name="item.track.name"
                        :used="isButtonUsed(item.track.uuid)"
                        :variant="frameForKey(seed.value, item.track.uuid)"
                        @use="onButtonUsed(item.track.uuid)"
                    >
                        {{ item.number }}
                    </BingoButton>
                </div>
            </div>
        </div>
    </div>

    <BgFireworks v-if="usedButtons.isFinished"/>
</template>
