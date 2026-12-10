<script setup>
import giftUrl from '@/assets/xmas/gift-3d.png';

const gifts = [
    {
        key: 'red',
        style: {
            '--y': '30px',
            '--w': '48px',
            '--r': '-14deg',
            '--hue': '0deg',
            '--flip': '-1',
            '--z': '0',
            '--delay': '0s',
        },
    },
    {
        key: 'green',
        style: {
            '--y': '18px',
            '--w': '58px',
            '--r': '10deg',
            '--hue': '120deg',
            '--flip': '1',
            '--z': '3',
            '--delay': '0.08s',
        },
    },
    {
        key: 'blue',
        style: {
            '--y': '26px',
            '--w': '50px',
            '--r': '-8deg',
            '--hue': '190deg',
            '--flip': '-1',
            '--z': '0',
            '--delay': '0.16s',
        },
    },
    {
        key: 'pink',
        style: {
            '--y': '12px',
            '--w': '62px',
            '--r': '16deg',
            '--hue': '300deg',
            '--flip': '1',
            '--z': '3',
            '--delay': '0.24s',
        },
    },
];
</script>

<template>
    <div class="xmas-scatter" aria-hidden="true">
        <img
            v-for="gift in gifts"
            :key="gift.key"
            class="xmas-scatter__gift"
            :src="giftUrl"
            :style="gift.style"
            alt=""
            draggable="false"
        />
    </div>
</template>
