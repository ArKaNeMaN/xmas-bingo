<script setup>
import { computed } from 'vue';
import { FRAME_VARIANTS } from '@/lib/xmas-frames.js';

const props = defineProps({
    variant: {
        type: String,
        default: 'bauble',
        validator: (value) => FRAME_VARIANTS.some((frame) => frame.id === value),
    },
    used: {
        type: Boolean,
        default: false,
    },
});

const frame = computed(
    () => FRAME_VARIANTS.find((item) => item.id === props.variant) ?? FRAME_VARIANTS[0],
);

const classes = computed(() => [
    `xmas-btn--${frame.value.id}`,
    { 'xmas-btn--used': props.used },
]);
</script>

<template>
    <button type="button" class="xmas-btn" :class="classes">
        <span class="xmas-btn__fill" aria-hidden="true"></span>
        <img
            class="xmas-btn__accent xmas-btn__accent--one"
            :src="frame.accent"
            alt=""
            aria-hidden="true"
            draggable="false"
        />
        <img
            v-if="frame.accent2"
            class="xmas-btn__accent xmas-btn__accent--two"
            :src="frame.accent2"
            alt=""
            aria-hidden="true"
            draggable="false"
        />
        <span class="xmas-btn__label"><slot /></span>
    </button>
</template>
