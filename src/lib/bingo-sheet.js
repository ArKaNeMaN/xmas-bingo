export function sheetGridSize(count) {
    const total = Number(count);

    if (!Number.isFinite(total) || total <= 0) {
        return 0;
    }

    return Math.max(1, Math.ceil(Math.sqrt(total)));
}

export function buildSheetCells(tracks, size) {
    const list = Array.isArray(tracks) ? tracks : [];
    const gridSize = Number(size) > 0 ? Math.floor(Number(size)) : 0;
    const total = gridSize * gridSize;

    const cells = list.slice(0, total).map((track, index) => {
        const uuid = track && track.uuid;
        const hasUuid = typeof uuid === 'string' && uuid !== '';

        return {
            key: hasUuid ? uuid : `track-${index}`,
            name: track && track.name != null ? String(track.name) : '',
        };
    });

    let emptyIndex = 0;

    while (cells.length < total) {
        cells.push({
            key: `empty-${emptyIndex}`,
            name: '',
        });
        emptyIndex += 1;
    }

    return cells;
}

function countLabel(count, one, few, many) {
    const total = Math.abs(Number(count)) % 100;
    const last = total % 10;

    if (total > 10 && total < 20) {
        return many;
    }

    if (last === 1) {
        return one;
    }

    if (last >= 2 && last <= 4) {
        return few;
    }

    return many;
}

export function trackCountLabel(count) {
    return countLabel(count, 'трек', 'трека', 'треков');
}

export function sheetCountLabel(count) {
    return countLabel(count, 'лист', 'листа', 'листов');
}
