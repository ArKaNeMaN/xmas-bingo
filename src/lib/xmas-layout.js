const BUTTON_SIZE = 80;
const MIN_GAP = 16;

export function computeRowCounts(total, width, height) {
    if (total <= 0) {
        return [];
    }

    const usableWidth = Math.max(width, BUTTON_SIZE);
    const usableHeight = Math.max(height, BUTTON_SIZE);
    const maxColumns = Math.max(1, Math.floor((usableWidth + MIN_GAP) / (BUTTON_SIZE + MIN_GAP)));

    let best = null;

    for (let rows = 1; rows <= total; rows++) {
        const columns = Math.ceil(total / rows);
        if (columns > maxColumns) {
            continue;
        }

        const gridWidth = columns * BUTTON_SIZE + (columns - 1) * MIN_GAP;
        const gridHeight = rows * BUTTON_SIZE + (rows - 1) * MIN_GAP;
        const overflow = Math.max(0, gridWidth - usableWidth) / usableWidth
            + Math.max(0, gridHeight - usableHeight) / usableHeight;
        const aspect = Math.abs(gridWidth / gridHeight - usableWidth / usableHeight);
        const score = overflow * 10 + aspect;

        if (!best || score < best.score) {
            best = {rows, score};
        }
    }

    const rows = best?.rows ?? total;
    const base = Math.floor(total / rows);
    const extra = total % rows;

    return Array.from({length: rows}, (_, index) => base + (index < extra ? 1 : 0));
}
