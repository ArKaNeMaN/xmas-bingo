<script setup>
import giftUrl from '@/assets/xmas/gift-3d.png';

const gifts = [
    {
        key: 'back-left',
        style: {
            '--w': '92px',
            '--x': '92px',
            '--y': '44px',
            '--r': '8deg',
            '--hue': '30deg',
            '--flip': '1',
            '--z': '1',
        },
    },
    {
        key: 'back-right',
        style: {
            '--w': '78px',
            '--x': '0px',
            '--y': '38px',
            '--r': '-12deg',
            '--hue': '345deg',
            '--flip': '-1',
            '--z': '1',
        },
    },
    {
        key: 'front',
        style: {
            '--w': '110px',
            '--x': '26px',
            '--y': '8px',
            '--r': '-5deg',
            '--hue': '0deg',
            '--flip': '1',
            '--z': '2',
        },
    },
    {
        key: 'top',
        style: {
            '--w': '74px',
            '--x': '74px',
            '--y': '104px',
            '--r': '-10deg',
            '--hue': '15deg',
            '--flip': '-1',
            '--z': '3',
        },
    },
];
</script>

<template>
    <div class="xmas-gift-pile" aria-hidden="true">
        <img
            v-for="gift in gifts"
            :key="gift.key"
            class="xmas-gift-pile__item"
            :src="giftUrl"
            :style="gift.style"
            alt=""
            draggable="false"
        />
    </div>
</template>
