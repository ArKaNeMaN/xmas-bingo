<script setup>
import {computed, onMounted, onUnmounted, ref} from "vue";
import {buildYoutubeEmbedUrl} from "@/lib/youtube.js";

const props = defineProps({
    url: String,
});

const embedUrl = computed(() => {
    return buildYoutubeEmbedUrl(props.url);
});

const frameEl = ref(null);
const divEl = ref(null);
let observer = null;

onMounted(function () {
    setTimeout(function () {
        frameEl.value.width = divEl.value.offsetWidth;
        frameEl.value.height = divEl.value.offsetHeight;

        observer = new ResizeObserver(function () {
            frameEl.value.width = divEl.value.offsetWidth;
            frameEl.value.height = divEl.value.offsetHeight;
        });
        observer.observe(document.body);
        observer.observe(divEl.value);
    }, 0);
});

onUnmounted(function () {
    observer.disconnect();
});

</script>

<template>
    <div ref="divEl" class="bg-black">
        <iframe
            id="player"
            type="text/html"
            :src="embedUrl"
            ref="frameEl"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
        ></iframe>
    </div>
</template>
