<script setup>
import { ref } from 'vue';
import BingoTrackModal from "@/components/game/BingoTrackModal.vue";
import XmasButton from "@/components/xmas/XmasButton.vue";

const emit = defineEmits([
    'use',
]);

const props = defineProps({
    used: Boolean,
    url: String,
    name: String,
    variant: {
        type: String,
        default: 'bauble',
    },
});

const modalOpen = ref(false);

function onClick(force = false) {
    if (props.used && !force) {
        return;
    }

    modalOpen.value = true;
}

function onButtonClick(event) {
    event.preventDefault();
    onClick(event.altKey);
}

function onClose() {
    modalOpen.value = false;
    emit('use');
}

</script>

<template>
    <XmasButton :variant="variant" :used="used" @click="onButtonClick">
        <slot></slot>
    </XmasButton>

    <BingoTrackModal v-if="modalOpen" :open="true" :url="url" :name="name" @close="onClose"/>
</template>
