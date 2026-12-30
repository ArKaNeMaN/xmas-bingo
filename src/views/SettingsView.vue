<script setup>

import {useUsedButtonsStore} from "@/stores/used-buttons.js";
import {Button} from "@/components/ui/button/index.js";
import {
    Card,
    CardContent, CardDescription, CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card/index.js";
import {Input} from "@/components/ui/input/index.js";
import {computed, ref} from "vue";
import {useTracksStore} from "@/stores/tracks.js";
import {useSeedStore} from "@/stores/seed.js";
import {ScrollArea} from "@/components/ui/scroll-area/index.js";
import BingoPrintDialog from "@/components/print/BingoPrintDialog.vue";
import {sheetGridSize, sheetCountLabel, trackCountLabel} from "@/lib/bingo-sheet.js";
import {isValidYoutubeUrl} from "@/lib/youtube.js";

const usedButtons = useUsedButtonsStore();
const tracks = useTracksStore();
const seed = useSeedStore();

function onResetGame() {
    if (!confirm('Вы точно хотите сбросить прогресс?')) {
        return;
    }

    if (!confirm('Прям точно-точно?))')) {
        return;
    }

    usedButtons.reset();
}

const newSeed = ref(seed.value);

function onUpdateSeed() {
    seed.update(newSeed.value);
}

function onRandomSeed() {
    newSeed.value = crypto.randomUUID();
}

const newTrackName = ref('');
const newTrackUrl = ref('');

function onAddTrack() {
    if (newTrackName.value === '' || newTrackUrl.value === '') {
        alert('Название и ссылка на трек обязательны.');
        return;
    }

    if (!isValidYoutubeUrl(newTrackUrl.value)) {
        alert('Ссылка должна быть на видео на YouTube: https://www.youtube.com/watch?v=VIDEO_ID, https://youtu.be/VIDEO_ID, короткие ссылки Shorts и ссылки с таймкодом (t=90 или t=1m30s).');
        return;
    }

    tracks.add(newTrackName.value, newTrackUrl.value);
    newTrackName.value = '';
    newTrackUrl.value = '';
}

function onRemoveTrack(uuid) {
    tracks.remove(uuid);
}

function makeExportText() {
    return btoa(encodeURIComponent(JSON.stringify(tracks.list)));

}

function onExportTracks() {
    navigator.clipboard.writeText(makeExportText());

    alert('Результат экспорта был скопирован в буфер обмена.');
}

function onExportTracksAsFile() {
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(makeExportText()));
    el.setAttribute('download', 'bingo.txt');

    el.style.display = 'none';
    document.body.appendChild(el);

    el.click();
}

function importTracksAsText(text) {
    let json = [];
    try {
        json = JSON.parse(decodeURIComponent(atob(text)));
    } catch (e) {
        console.error(e);
        alert('Указанная строка некорректна.');
        return;
    }

    for (let track of json) {
        tracks.add(track.name, track.url, track.uuid);
    }
}

const importString = ref('');

function onImportTracks() {
    if (importString.value === '') {
        alert('Строка не может быть пустой.');
        return;
    }

    importTracksAsText(importString.value);

    importString.value = '';
}

function onImportFileChanged(e) {
    if (e.target.files.length < 1) {
        return;
    }

    const reader = new FileReader();
    reader.onload = function({ target }) {
        importString.value = target.result;
        // alert('Содержимое файла вставлено в поле строки импорта.');
    }
    reader.onerror = function() {
        alert('При чтении файла произошла ошибка.');
        importString.value = '';
    }
    reader.readAsText(e.target.files[0], `UTF-8`);

    e.target.value = null;
}

const isTracksExpanded = ref(false);
const tracksListClasses = computed(() => isTracksExpanded.value ? 'h-120' : 'h-32');

const printDialogOpen = ref(false);
const printMode = ref('color');
const printTrackCount = computed(() => seed.sortedTracks.length);
const printTrackLabel = computed(() => trackCountLabel(printTrackCount.value));
const printGridOverride = ref(null);
const printGridDefault = computed(() => Math.max(1, sheetGridSize(printTrackCount.value) - 1));
const printGridSize = computed({
    get: () => {
        const value = Number(printGridOverride.value);

        return Number.isFinite(value) && value > 0
            ? Math.min(20, Math.floor(value))
            : printGridDefault.value;
    },
    set: (value) => {
        const parsed = Number(value);

        printGridOverride.value = Number.isFinite(parsed) && parsed > 0
            ? Math.min(20, Math.floor(parsed))
            : null;
    },
});
const printCopiesInput = ref(1);
const printCopies = computed({
    get: () => {
        const value = Number(printCopiesInput.value);

        return Number.isFinite(value) ? Math.min(50, Math.max(1, Math.floor(value))) : 1;
    },
    set: (value) => {
        printCopiesInput.value = Number(value);
    },
});
const printSheetLabel = computed(() => sheetCountLabel(printCopies.value));

function onOpenPrintDialog() {
    if (printTrackCount.value === 0) {
        return;
    }

    printDialogOpen.value = true;
}
</script>

<template>
    <ScrollArea class="h-full">
        <div class="container grid grid-cols-2 gap-4 mx-auto py-8 opacity-95">
            <Card>
                <CardHeader>
                    <CardTitle>Прогресс игры</CardTitle>
                    <CardDescription>
                        Кол-во использованных кнопок
                    </CardDescription>
                </CardHeader>
                <CardContent class="flex flex-col gap-2 items-start">
                    <p>Текущий прогресс: {{ usedButtons.count }}</p>
                    <Button @click.prevent="onResetGame">Сбросить прогресс</Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Порядок кнопок</CardTitle>
                    <CardDescription>
                        Порядок кнопок можно воспроизвести указав тот же сид с тем же набором треков
                    </CardDescription>
                </CardHeader>
                <CardContent class="flex flex-col gap-2 items-start">
                    <p>Текущий сид: {{ seed.value }}</p>

                    <form class="flex flex-row w-full gap-2" @submit.prevent="onUpdateSeed">
                        <Input v-model="newSeed" class="grow"/>
                        <Button type="submit">Обновить</Button>
                        <Button variant="outline" type="button" @click.prevent="onRandomSeed">
                            Случайный
                        </Button>
                    </form>
                </CardContent>
            </Card>
            <Card class="col-span-2">
                <CardHeader>
                    <CardTitle>Печать бланка</CardTitle>
                    <CardDescription>
                        Лист A5: квадратная сетка треков и правила игры. Размер сетки и количество листов задаются в окне печати.
                        Если ячеек меньше, чем треков, на лист попадает случайная подборка. Порядок треков на каждом листе
                        случайный и зависит от сида и номера листа.
                    </CardDescription>
                </CardHeader>
                <CardContent class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div class="flex flex-col gap-2">
                        <span class="text-sm text-muted-foreground">Режим печати</span>
                        <div class="flex flex-row gap-2">
                            <Button
                                type="button"
                                :variant="printMode === 'color' ? 'default' : 'outline'"
                                @click.prevent="printMode = 'color'"
                            >
                                Цветной
                            </Button>
                            <Button
                                type="button"
                                :variant="printMode === 'bw' ? 'default' : 'outline'"
                                @click.prevent="printMode = 'bw'"
                            >
                                Чёрно-белый
                            </Button>
                        </div>
                    </div>
                    <div class="flex flex-col items-start gap-2 md:items-end">
                        <p class="text-sm text-muted-foreground">
                            <template v-if="printTrackCount > 0">
                                Сетка {{ printGridSize }}×{{ printGridSize }} ·
                                {{ printTrackCount }} {{ printTrackLabel }} ·
                                {{ printCopies }} {{ printSheetLabel }}
                            </template>
                            <template v-else>
                                Добавьте треки, чтобы напечатать бланк.
                            </template>
                        </p>
                        <Button
                            type="button"
                            :disabled="printTrackCount === 0"
                            @click.prevent="onOpenPrintDialog"
                        >
                            Печать бланка
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <Card class="col-span-2">
                <CardHeader>
                    <CardTitle>Список треков</CardTitle>
                    <CardDescription>
                        Участвующие в игре треки. Всего {{ tracks.count }}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ScrollArea class="px-4 transition-all" :class="tracksListClasses">
                        <div
                            v-for="track in tracks.list"
                            :key="track.uuid"
                            class="flex flex-row items-center gap-2 my-2"
                        >
                            <div class="grid grid-cols-2 gap-2 w-full">
                                <Input disabled :model-value="track.name"/>
                                <Input disabled :model-value="track.url"/>
                            </div>
                            <Button variant="destructive"
                                    @click.prevent="onRemoveTrack(track.uuid)">
                                Удалить
                            </Button>
                        </div>
                    </ScrollArea>
                </CardContent>
                <CardFooter class="flex flex-col gap-2">
                    <Button variant="outline" class="w-full" type="button" @click.prevent="isTracksExpanded = !isTracksExpanded">
                        <template v-if="isTracksExpanded">
                            Свернуть
                        </template>
                        <template v-else>
                            Развернуть
                        </template>
                    </Button>
                </CardFooter>
            </Card>
            <Card class="col-span-2">
                <CardHeader>
                    <CardTitle>Добавить трек</CardTitle>
                    <CardDescription>
                        Ссылка должна быть на видео на YouTube: https://www.youtube.com/watch?v=VIDEO_ID,
                        https://youtu.be/VIDEO_ID, Shorts и ссылки с таймкодом (t=90 или t=1m30s).
                        Параметр si из кнопки «Поделиться» игнорируется.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form class="grid grid-cols-2 gap-2 w-full" @submit.prevent="onAddTrack">
                        <Input v-model="newTrackName" placeholder="Название трека"/>
                        <Input v-model="newTrackUrl" placeholder="Ссылка на трек на YouTube"/>
                        <Button class="col-span-2" type="submit">Добавить</Button>
                    </form>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Экспорт треков</CardTitle>
                    <CardDescription>
                        Полученную строку можно будет импортировать обратно на другом ПК.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div class="grid grid-cols-1 w-full gap-2">
                        <Button @click.prevent="onExportTracks">Экспортировать как текст</Button>
                        <Button @click.prevent="onExportTracksAsFile" variant="outline">Экспортировать как файл</Button>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Импорт треков</CardTitle>
                    <CardDescription>
                        Импорт ранее экспортированного списка треков.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form class="grid grid-cols-1 w-full gap-2" @submit.prevent="onImportTracks">
                        <div class="flex flex-row gap-2">
                            <Input class="grow" v-model="importString" placeholder="Полученная из экспорта строка"/>
                            <Input class="shrink max-w-60" type="file" @change="onImportFileChanged"/>
                        </div>
                        <Button type="submit">Импортировать</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    </ScrollArea>

    <BingoPrintDialog
        v-model:open="printDialogOpen"
        v-model:mode="printMode"
        v-model:grid-size="printGridSize"
        v-model:copies="printCopies"
    />
</template>

<style scoped>

</style>