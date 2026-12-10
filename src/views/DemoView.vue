<script setup>
import { computed, reactive, ref } from 'vue';
import { ScrollArea } from '@/components/ui/scroll-area/index.js';
import { Button } from '@/components/ui/button/index.js';
import { Input } from '@/components/ui/input/index.js';
import XmasButton from '@/components/xmas/XmasButton.vue';
import XmasGarland from '@/components/xmas/XmasGarland.vue';
import XmasOrnaments from '@/components/xmas/XmasOrnaments.vue';
import SnowDrift from '@/components/xmas/SnowDrift.vue';
import SnowLip from '@/components/xmas/SnowLip.vue';
import AuroraBg from '@/components/xmas/AuroraBg.vue';
import XmasGiftPile from '@/components/xmas/XmasGiftPile.vue';
import XmasScatteredGifts from '@/components/xmas/XmasScatteredGifts.vue';
import XmasTree from '@/components/xmas/XmasTree.vue';
import { FRAME_VARIANTS, frameForSeed } from '@/lib/xmas-frames.js';

const decor = reactive({
    garland: true,
    ornaments: true,
    drifts: true,
    aurora: true,
    gifts: true,
    tree: true,
});

const toggles = [
    { key: 'garland', label: 'Гирлянда' },
    { key: 'ornaments', label: 'Игрушки' },
    { key: 'drifts', label: 'Сугробы' },
    { key: 'aurora', label: 'Сияние' },
    { key: 'gifts', label: 'Подарки' },
    { key: 'tree', label: 'Ёлка' },
];

const sceneButtons = ref(
    Array.from({ length: 12 }, (_, index) => ({
        id: index,
        variant: FRAME_VARIANTS[index % FRAME_VARIANTS.length].id,
        used: false,
    })),
);

function toggleSceneButton(button) {
    button.used = !button.used;
}

const frameUsed = ref({});

function toggleFrame(id) {
    frameUsed.value[id] = !frameUsed.value[id];
}

const seedInput = ref('xmas-2026');
const appliedSeed = ref('xmas-2026');
const mixUsed = ref(Array.from({ length: 20 }, () => false));

function rebuild() {
    appliedSeed.value = seedInput.value.trim() || 'xmas-2026';
}

const mixButtons = computed(() =>
    Array.from({ length: 20 }, (_, index) => ({
        index,
        variant: frameForSeed(appliedSeed.value, index),
        used: mixUsed.value[index],
    })),
);

function toggleMixButton(index) {
    mixUsed.value[index] = !mixUsed.value[index];
}
</script>

<template>
    <ScrollArea class="h-full">
        <div class="container mx-auto max-w-5xl px-3 py-8 opacity-95 sm:px-4">
            <header class="mb-8">
                <h1 class="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                    Новогодние визуалы
                </h1>
                <p class="mt-2 text-zinc-400">Демо: выбери рамки и декор для игры</p>
                <p class="mt-2 text-sm text-zinc-500">
                    Это отдельная демонстрация. Сама игра не меняется.
                </p>
            </header>

            <section class="mb-10">
                <h2 class="mb-3 text-lg font-semibold text-zinc-100">Сцена</h2>

                <div class="mb-4 flex flex-wrap gap-2">
                    <button
                        v-for="toggle in toggles"
                        :key="toggle.key"
                        type="button"
                        class="rounded-full border px-3 py-1.5 text-sm transition-colors"
                        :class="
                            decor[toggle.key]
                                ? 'border-amber-400/60 bg-amber-400/15 text-amber-100'
                                : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
                        "
                        :aria-pressed="decor[toggle.key]"
                        @click="decor[toggle.key] = !decor[toggle.key]"
                    >
                        {{ toggle.label }}
                    </button>
                </div>

                <div
                    class="xmas-scene relative overflow-hidden rounded-xl border border-white/10 shadow-inner"
                >
                    <AuroraBg v-if="decor.aurora" />
                    <SnowDrift v-if="decor.drifts" />
                    <XmasScatteredGifts v-if="decor.gifts" />
                    <XmasGiftPile v-if="decor.gifts" />
                    <XmasTree v-if="decor.tree" />
                    <XmasGarland v-if="decor.garland" />
                    <XmasOrnaments v-if="decor.ornaments" />
                    <SnowLip v-if="decor.drifts" />

                    <div
                        class="relative z-10 flex min-h-[560px] items-center justify-center px-4 pb-48 pt-28 sm:pb-44"
                    >
                        <div class="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
                            <XmasButton
                                v-for="button in sceneButtons"
                                :key="button.id"
                                :variant="button.variant"
                                :used="button.used"
                                @click="toggleSceneButton(button)"
                            >
                                {{ button.id + 1 }}
                            </XmasButton>
                        </div>
                    </div>
                </div>
                <p class="mt-2 text-sm text-zinc-500">
                    Нажми на кнопку, чтобы увидеть состояние «использовано».
                </p>
            </section>

            <section class="mb-10">
                <h2 class="mb-3 text-lg font-semibold text-zinc-100">Рамки кнопок</h2>
                <p class="mb-4 text-sm text-zinc-500">
                    Шесть вариантов для кнопок 80×80. Нажми на кнопку, чтобы проверить
                    использованное состояние.
                </p>

                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div
                        v-for="frame in FRAME_VARIANTS"
                        :key="frame.id"
                        class="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 p-5 text-center"
                    >
                        <XmasButton
                            :variant="frame.id"
                            :used="!!frameUsed[frame.id]"
                            @click="toggleFrame(frame.id)"
                        >
                            7
                        </XmasButton>
                        <div>
                            <p class="font-semibold text-zinc-100">{{ frame.name }}</p>
                            <p class="mt-1 text-sm text-zinc-400">{{ frame.description }}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section>
                <h2 class="mb-3 text-lg font-semibold text-zinc-100">Микс по сиду</h2>
                <p class="mb-4 text-sm text-zinc-500">
                    Один сид даёт один и тот же набор рамок. Смени сид и пересобери.
                </p>

                <form
                    class="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center"
                    @submit.prevent="rebuild"
                >
                    <Input
                        v-model="seedInput"
                        class="w-full sm:max-w-xs"
                        aria-label="Сид"
                        placeholder="xmas-2026"
                    />
                    <Button type="submit" class="shrink-0">Пересобрать</Button>
                </form>

                <div
                    class="grid grid-cols-5 gap-1.5 sm:grid-cols-6 sm:gap-2 md:grid-cols-8 lg:grid-cols-10"
                >
                    <div
                        v-for="button in mixButtons"
                        :key="button.index"
                        class="flex justify-center"
                    >
                        <XmasButton
                            class="shrink-0 scale-[0.72] sm:scale-100"
                            :variant="button.variant"
                            :used="button.used"
                            @click="toggleMixButton(button.index)"
                        >
                            {{ button.index + 1 }}
                        </XmasButton>
                    </div>
                </div>
                <p class="mt-2 text-sm text-zinc-500">
                    Рамки назначены детерминированно: все шесть вариантов встречаются в сетке.
                </p>
            </section>

            <p class="mt-10 text-center text-xs text-zinc-600">
                Иконки: with icons holiday. Ёлка и подарки: Microsoft Fluent Emoji. MIT.
            </p>
        </div>
    </ScrollArea>
</template>
