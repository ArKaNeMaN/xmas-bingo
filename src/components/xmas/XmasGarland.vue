<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import hollyUrl from '@/assets/xmas/holly.svg';
import mistletoeUrl from '@/assets/xmas/mistletoe.svg';

const host = ref(null);
const width = ref(0);
let observer;

const sprigs = computed(() => {
    const count = Math.max(6, Math.round((width.value || 900) / 46));

    return Array.from({ length: count }, (_, index) => {
        const t = count === 1 ? 0.5 : index / (count - 1);

        return {
            key: index,
            left: `${t * 100}%`,
            top: `${8 + Math.sin(Math.PI * t) * 22}px`,
            angle: `${(0.5 - t) * 64}deg`,
            delay: `${(index % 5) * 0.45}s`,
            src: index % 4 === 3 ? mistletoeUrl : hollyUrl,
        };
    });
});

onMounted(() => {
    if (!host.value) {
        return;
    }

    observer = new ResizeObserver(([entry]) => {
        width.value = entry.contentRect.width;
    });
    observer.observe(host.value);
    width.value = host.value.clientWidth;
});

onUnmounted(() => observer?.disconnect());
</script>

<template>
    <div ref="host" class="xmas-garland" aria-hidden="true">
        <svg class="xmas-garland__wire" viewBox="0 0 100 68" preserveAspectRatio="none">
            <path
                d="M0 8 Q50 52 100 8"
                fill="none"
                stroke="rgba(244, 194, 77, 0.55)"
                stroke-width="1.2"
                vector-effect="non-scaling-stroke"
            />
        </svg>
        <img
            v-for="sprig in sprigs"
            :key="sprig.key"
            class="xmas-garland__sprig"
            :src="sprig.src"
            :style="{
                left: sprig.left,
                top: sprig.top,
                '--angle': sprig.angle,
                '--delay': sprig.delay,
            }"
            alt=""
            draggable="false"
        />
    </div>
</template>
