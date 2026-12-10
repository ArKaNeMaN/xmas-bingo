<script setup>
import baubleUrl from '@/assets/xmas/bauble.svg';
import stockingUrl from '@/assets/xmas/stocking.svg';

const ornaments = [
    { left: '18%', top: 20, thread: 40, size: 32, src: baubleUrl, delay: '0s' },
    { left: '50%', top: 30, thread: 36, size: 42, src: stockingUrl, delay: '0.7s' },
    { left: '82%', top: 20, thread: 28, size: 30, src: baubleUrl, delay: '1.3s' },
];
</script>

<template>
    <div class="xmas-ornaments" aria-hidden="true">
        <div
            v-for="(ornament, index) in ornaments"
            :key="index"
            class="xmas-ornament"
            :style="{
                left: ornament.left,
                top: `${ornament.top}px`,
                '--size': `${ornament.size}px`,
                '--delay': ornament.delay,
            }"
        >
            <span class="xmas-ornament__thread" :style="{ height: `${ornament.thread}px` }"></span>
            <img
                class="xmas-ornament__item"
                :src="ornament.src"
                :style="{ width: `${ornament.size}px` }"
                alt=""
                draggable="false"
            />
        </div>
    </div>
</template>
