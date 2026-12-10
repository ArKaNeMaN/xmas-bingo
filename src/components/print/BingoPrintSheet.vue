<script setup>
import { computed } from 'vue';
import { buildSheetCells } from '@/lib/bingo-sheet.js';

const props = defineProps({
    tracks: { type: Array, default: () => [] },
    size: { type: Number, default: 0 },
    mode: { type: String, default: 'color' },
});

const cells = computed(() => buildSheetCells(props.tracks, props.size));
const hasTracks = computed(() => props.tracks.length > 0);
const isBlackAndWhite = computed(() => props.mode === 'bw');
const squareSide = computed(() => Math.max(0, props.size - 1));

const FIT_MIN = 6;
const FIT_MAX = 40;
const READABLE_MIN = 10;

function fitText(el) {
    const cell = el.parentElement;

    if (!cell) {
        return;
    }

    const cellStyle = getComputedStyle(cell);
    const availableWidth = Math.max(
        0,
        cell.clientWidth - parseFloat(cellStyle.paddingLeft) - parseFloat(cellStyle.paddingRight) - 1,
    );
    const availableHeight = Math.max(
        0,
        cell.clientHeight - parseFloat(cellStyle.paddingTop) - parseFloat(cellStyle.paddingBottom) - 1,
    );

    if (availableWidth <= 0 || availableHeight <= 0) {
        return;
    }

    el.style.width = `${availableWidth}px`;
    el.style.maxHeight = `${availableHeight}px`;

    const text = el.textContent.trim();
    const words = text.split(/\s+/).filter(Boolean);
    const isSingleWord = words.length === 1;
    const maxSize = Math.max(FIT_MIN, Math.min(FIT_MAX, availableWidth * 0.42));

    const applyLayout = (size, mode) => {
        el.style.whiteSpace = mode === 'nowrap' ? 'nowrap' : 'normal';
        el.style.overflowWrap = mode === 'anywhere' ? 'anywhere' : 'normal';
        el.style.wordBreak = mode === 'anywhere' ? 'break-word' : 'normal';
        el.style.fontSize = `${size}px`;
    };

    const fits = (size, mode) => {
        applyLayout(size, mode);

        return el.scrollHeight <= availableHeight + 0.5
            && el.scrollWidth <= availableWidth + 0.5;
    };

    const findBestSize = (mode) => {
        if (!fits(FIT_MIN, mode)) {
            return null;
        }

        let low = FIT_MIN;
        let high = maxSize;
        let best = FIT_MIN;

        while (high - low > 0.5) {
            const mid = (low + high) / 2;

            if (fits(mid, mode)) {
                best = mid;
                low = mid;
            } else {
                high = mid;
            }
        }

        return best;
    };

    const wordMode = isSingleWord ? 'nowrap' : 'words';
    const wordBest = findBestSize(wordMode);
    const mode = wordBest !== null && wordBest >= READABLE_MIN ? wordMode : 'anywhere';
    const best = mode === wordMode ? wordBest : (findBestSize(mode) ?? FIT_MIN);

    applyLayout(best, mode);
}

function scheduleFit(el) {
    if (el._fitFrame) {
        cancelAnimationFrame(el._fitFrame);
    }

    el._fitFrame = requestAnimationFrame(() => {
        el._fitFrame = 0;
        fitText(el);
    });
}

const vFitText = {
    mounted(el) {
        scheduleFit(el);
    },
    updated(el) {
        scheduleFit(el);
    },
    unmounted(el) {
        if (el._fitFrame) {
            cancelAnimationFrame(el._fitFrame);
        }
    },
};
</script>

<template>
    <article
        class="bingo-sheet"
        :class="isBlackAndWhite ? 'bingo-sheet--bw' : 'bingo-sheet--color'"
    >
        <header class="sheet-header">
            <div class="sheet-brand">
                <svg class="sheet-decor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                        d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z"
                        fill="currentColor"
                    />
                </svg>
                <span class="sheet-eyebrow">XMaX Bingo</span>
                <svg class="sheet-decor sheet-decor--snow" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                        d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"
                        stroke="currentColor"
                        stroke-width="1.4"
                        stroke-linecap="round"
                    />
                </svg>
            </div>
            <h1 class="sheet-title">Бланк с треками</h1>
            <p class="sheet-subtitle">Отмечайте треки по мере игры</p>
        </header>

        <template v-if="hasTracks && size > 0">
            <div class="sheet-grid" :style="{ '--grid-size': size }">
                <div
                    v-for="(cell, index) in cells"
                    :key="cell.key"
                    class="sheet-cell"
                    :class="{
                        'sheet-cell--alt': ((Math.floor(index / size) + (index % size)) % 2) === 1,
                    }"
                >
                    <span
                        v-if="cell.name"
                        v-fit-text
                        class="sheet-cell__name"
                    >{{ cell.name }}</span>
                </div>
            </div>

            <section class="sheet-rules">
                <h2 class="sheet-rules__title">Правила игры</h2>
                <ol class="sheet-rules__list">
                    <li class="sheet-rule">
                        <span class="sheet-rule__round">1 раунд</span>
                        <span class="sheet-rule__text">Линия</span>
                    </li>
                    <li class="sheet-rule">
                        <span class="sheet-rule__round">2 раунд</span>
                        <span class="sheet-rule__text">Две пересекающиеся линии</span>
                    </li>
                    <li v-if="size > 1" class="sheet-rule">
                        <span class="sheet-rule__round">3 раунд</span>
                        <span class="sheet-rule__text">
                            Квадрат {{ squareSide }} на {{ squareSide }}
                        </span>
                    </li>
                </ol>
            </section>
        </template>

        <p v-else class="sheet-empty">Нет треков для печати</p>
    </article>
</template>

<style scoped>
.bingo-sheet {
    --sheet-ink: #1c2530;
    --sheet-ink-soft: #4b5563;
    --sheet-green: #1f6b4a;
    --sheet-green-deep: #165137;
    --sheet-red: #b42337;
    --sheet-gold: #c79a3b;
    --sheet-gold-deep: #a67c25;
    --sheet-paper: #ffffff;
    --sheet-line: rgba(31, 107, 74, 0.3);
    --sheet-header-border: rgba(199, 154, 59, 0.6);
    --sheet-cell-alt: #f4efe1;
    --sheet-title: #165137;
    --sheet-header-bg: linear-gradient(180deg, #fbf6ea 0%, #ffffff 100%);

    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    width: 148mm;
    min-height: 210mm;
    padding: 8mm;
    background: var(--sheet-paper);
    color: var(--sheet-ink);
    font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
    border-radius: 3px;
    box-shadow: 0 18px 48px -18px rgba(0, 0, 0, 0.65);
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
}

.bingo-sheet--bw {
    --sheet-ink: #111111;
    --sheet-ink-soft: #333333;
    --sheet-green: #4b5563;
    --sheet-green-deep: #111111;
    --sheet-red: #374151;
    --sheet-gold: #6b7280;
    --sheet-gold-deep: #4b5563;
    --sheet-paper: #ffffff;
    --sheet-line: #9ca3af;
    --sheet-header-border: #9ca3af;
    --sheet-cell-alt: #f3f4f6;
    --sheet-title: #111111;
    --sheet-header-bg: linear-gradient(180deg, #ffffff 0%, #ffffff 100%);
}

.sheet-header {
    flex: 0 0 auto;
    margin-bottom: 3.5mm;
    padding: 3mm 4mm 2.5mm;
    text-align: center;
    background: var(--sheet-header-bg);
    border: 0.5mm solid var(--sheet-header-border);
    border-radius: 3mm;
}

.sheet-brand {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2.2mm;
    color: var(--sheet-gold);
    line-height: 1;
}

.sheet-decor {
    display: block;
    width: 3.8mm;
    height: 3.8mm;
}

.sheet-decor--snow {
    color: var(--sheet-green);
    opacity: 0.85;
}

.sheet-eyebrow {
    font-size: 2.6mm;
    font-weight: 700;
    line-height: 1;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--sheet-green-deep);
}

.sheet-title {
    margin: 1.4mm 0 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 6.8mm;
    line-height: 1.05;
    letter-spacing: 0.01em;
    color: var(--sheet-title);
}

.sheet-subtitle {
    margin: 0.9mm 0 0;
    font-size: 2.6mm;
    line-height: 1.2;
    color: var(--sheet-ink-soft);
}

.sheet-grid {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: repeat(var(--grid-size), minmax(0, 1fr));
    grid-template-rows: repeat(var(--grid-size), minmax(0, 1fr));
    width: 100%;
    aspect-ratio: 1 / 1;
    gap: 0.3mm;
    padding: 0.3mm;
    overflow: hidden;
    background: var(--sheet-line);
    border: 0.6mm solid var(--sheet-line);
    border-radius: 2.5mm;
}

.sheet-cell {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: 0;
    padding: 4%;
    overflow: hidden;
    background: var(--sheet-paper);
}

.sheet-cell--alt {
    background: var(--sheet-cell-alt);
}

.sheet-cell__name {
    display: block;
    width: 100%;
    max-height: 100%;
    overflow: hidden;
    overflow-wrap: anywhere;
    word-break: break-word;
    white-space: normal;
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.1;
    color: var(--sheet-ink);
}

.sheet-rules {
    margin-top: auto;
    padding-top: 2.5mm;
}

.sheet-rules__title {
    margin: 0 0 1.5mm;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 4.2mm;
    line-height: 1;
    text-align: center;
    color: var(--sheet-title);
}

.sheet-rules__list {
    display: flex;
    flex-direction: column;
    gap: 0.8mm;
    margin: 0;
    padding: 0;
    list-style: none;
}

.sheet-rule {
    display: flex;
    align-items: center;
    gap: 2.2mm;
    padding: 0.7mm 2mm;
    background: var(--sheet-paper);
    border: 0.3mm solid var(--sheet-line);
    border-radius: 2mm;
}

.sheet-rule:nth-child(1) .sheet-rule__round {
    background: var(--sheet-green);
}

.sheet-rule:nth-child(2) .sheet-rule__round {
    background: var(--sheet-red);
}

.sheet-rule:nth-child(3) .sheet-rule__round {
    background: var(--sheet-gold-deep);
}

.sheet-rule__round {
    flex: 0 0 auto;
    min-width: 15mm;
    padding: 0.5mm 1.8mm;
    font-size: 2.5mm;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0.04em;
    text-align: center;
    color: #ffffff;
    background: var(--sheet-green);
    border-radius: 999px;
}

.sheet-rule__text {
    font-size: 3mm;
    line-height: 1.15;
    color: var(--sheet-ink);
}

.bingo-sheet--bw .sheet-rules__list .sheet-rule .sheet-rule__round {
    color: #111111;
    background: #e5e7eb;
    border: 0.3mm solid #9ca3af;
}

.sheet-empty {
    margin: auto;
    text-align: center;
    font-size: 5mm;
    color: var(--sheet-ink-soft);
}
</style>
