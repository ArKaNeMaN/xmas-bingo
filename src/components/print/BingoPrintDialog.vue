<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { Button } from '@/components/ui/button/index.js';
import { Input } from '@/components/ui/input/index.js';
import BingoPrintSheet from '@/components/print/BingoPrintSheet.vue';
import { sheetCountLabel, trackCountLabel } from '@/lib/bingo-sheet.js';
import { useSeedStore } from '@/stores/seed.js';

const props = defineProps({
    open: Boolean,
    mode: { type: String, default: 'color' },
    gridSize: { type: Number, default: 1 },
    copies: { type: Number, default: 1 },
});

const emit = defineEmits(['update:open', 'update:mode', 'update:gridSize', 'update:copies']);

const seed = useSeedStore();

const trackCount = computed(() => seed.sortedTracks.length);
const trackLabel = computed(() => trackCountLabel(trackCount.value));
const sheetCount = computed(() => {
    const value = Number(props.copies);

    return Number.isFinite(value) ? Math.min(50, Math.max(1, Math.floor(value))) : 1;
});
const sheetLabel = computed(() => sheetCountLabel(sheetCount.value));
const effectiveGridSize = computed(() => {
    const value = Number(props.gridSize);

    return Number.isFinite(value) ? Math.min(20, Math.max(1, Math.floor(value))) : 1;
});
const sheets = computed(() => {
    return Array.from({ length: sheetCount.value }, (_, index) => {
        const number = index + 1;

        return {
            key: number,
            tracks: seed.tracksForSheet(number),
        };
    });
});
const gridSizeModel = computed({
    get: () => String(effectiveGridSize.value),
    set: (value) => {
        const parsed = Number.parseInt(value, 10);
        emit('update:gridSize', Number.isFinite(parsed) ? parsed : 1);
    },
});
const copiesModel = computed({
    get: () => String(sheetCount.value),
    set: (value) => {
        const parsed = Number.parseInt(value, 10);
        emit('update:copies', Number.isFinite(parsed) ? parsed : 1);
    },
});

let previousOverflow = '';
let scrollLocked = false;

function lockScroll() {
    if (scrollLocked) {
        return;
    }

    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    scrollLocked = true;
}

function unlockScroll() {
    if (!scrollLocked) {
        return;
    }

    document.body.style.overflow = previousOverflow;
    scrollLocked = false;
}

function close() {
    emit('update:open', false);
}

function setMode(mode) {
    emit('update:mode', mode);
}

function printSheet() {
    window.print();
}

function onKeydown(event) {
    if (!props.open) {
        return;
    }

    if (event.key === 'Escape') {
        close();
    }
}

watch(
    () => props.open,
    (open) => {
        if (open) {
            lockScroll();
        } else {
            unlockScroll();
        }
    },
    { immediate: true },
);

onMounted(() => {
    document.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
    document.removeEventListener('keydown', onKeydown);
    unlockScroll();
});
</script>

<template>
    <Teleport to="body">
        <div v-if="open" class="print-overlay" @click.self="close">
            <div class="print-panel" role="dialog" aria-modal="true" aria-label="Печать бланка">
                <div class="print-toolbar">
                    <div class="print-toolbar__top">
                        <div class="print-toolbar__heading">
                            <p class="print-toolbar__title">Печать бланка</p>
                            <p class="print-toolbar__info">
                                <template v-if="trackCount > 0">
                                    Сетка {{ effectiveGridSize }}×{{ effectiveGridSize }} ·
                                    {{ trackCount }} {{ trackLabel }} ·
                                    {{ sheetCount }} {{ sheetLabel }}
                                </template>
                                <template v-else>
                                    Добавьте треки, чтобы напечатать бланк.
                                </template>
                            </p>
                        </div>

                        <div class="print-toolbar__actions">
                            <Button type="button" @click.prevent="printSheet">Печать</Button>
                            <Button type="button" variant="outline" @click.prevent="close">Закрыть</Button>
                        </div>
                    </div>

                    <div class="print-toolbar__bottom">
                        <div class="print-toolbar__modes" role="group" aria-label="Режим печати">
                            <Button
                                type="button"
                                size="sm"
                                :variant="mode === 'color' ? 'default' : 'outline'"
                                @click.prevent="setMode('color')"
                            >
                                Цветной
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                :variant="mode === 'bw' ? 'default' : 'outline'"
                                @click.prevent="setMode('bw')"
                            >
                                Чёрно-белый
                            </Button>
                        </div>

                        <label class="print-toolbar__field">
                            <span>Сетка</span>
                            <Input
                                v-model="gridSizeModel"
                                type="number"
                                min="1"
                                max="20"
                                step="1"
                                class="w-16"
                            />
                            <span>× {{ effectiveGridSize }}</span>
                        </label>

                        <label class="print-toolbar__field">
                            <span>Листов</span>
                            <Input
                                v-model="copiesModel"
                                type="number"
                                min="1"
                                max="50"
                                step="1"
                                class="w-20"
                            />
                        </label>
                    </div>
                </div>

                <div class="print-preview">
                    <BingoPrintSheet
                        v-for="sheet in sheets"
                        :key="sheet.key"
                        :tracks="sheet.tracks"
                        :size="effectiveGridSize"
                        :mode="mode"
                    />
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.print-overlay {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(7, 10, 18, 0.78);
    backdrop-filter: blur(3px);
}

.print-panel {
    display: flex;
    flex-direction: column;
    width: min(100%, 680px);
    max-height: calc(100vh - 32px);
    overflow: hidden;
    background: #121826;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 14px;
    box-shadow: 0 30px 80px -30px rgba(0, 0, 0, 0.9);
}

.print-toolbar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    background: #182033;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.print-toolbar__top {
    display: flex;
    align-items: center;
    gap: 12px;
}

.print-toolbar__bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
}

.print-toolbar__heading {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-right: auto;
}

.print-toolbar__title {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: #f8fafc;
}

.print-toolbar__info {
    margin: 0;
    font-size: 0.78rem;
    color: #94a3b8;
}

.print-toolbar__modes,
.print-toolbar__actions {
    display: flex;
    gap: 6px;
}

.print-toolbar__field {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    color: #94a3b8;
    white-space: nowrap;
}

.print-preview {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    padding: 24px;
    overflow: auto;
    background: #0b1120;
}

@media (max-width: 560px) {
    .print-toolbar__top {
        flex-wrap: wrap;
    }

    .print-toolbar__heading {
        flex-basis: 100%;
    }

    .print-preview {
        padding: 12px;
    }
}
</style>

<style>
@page {
    size: A5 portrait;
    margin: 0;
}

@media print {
    html,
    body {
        margin: 0 !important;
        padding: 0 !important;
        height: auto !important;
        overflow: visible !important;
        background: #ffffff !important;
    }

    body:has(.print-overlay) > :not(.print-overlay) {
        display: none !important;
    }

    .print-overlay {
        position: static !important;
        inset: auto !important;
        z-index: auto !important;
        display: block !important;
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        background: transparent !important;
        backdrop-filter: none !important;
    }

    .print-panel {
        display: block !important;
        width: auto !important;
        max-width: none !important;
        height: auto !important;
        max-height: none !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        background: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
    }

    .print-toolbar {
        display: none !important;
    }

    .print-preview {
        display: block !important;
        width: auto !important;
        height: auto !important;
        max-height: none !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        background: transparent !important;
    }

    .bingo-sheet {
        width: 148mm !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        margin: 0 !important;
        overflow: hidden !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .bingo-sheet:not(:last-child) {
        break-after: page;
        page-break-after: always;
    }
}
</style>
