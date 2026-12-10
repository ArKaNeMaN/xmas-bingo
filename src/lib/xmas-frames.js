import baubleUrl from '@/assets/xmas/bauble.svg';
import snowflakeUrl from '@/assets/xmas/snowflake.svg';
import candyCaneUrl from '@/assets/xmas/candy-cane.svg';
import hollyUrl from '@/assets/xmas/holly.svg';
import giftUrl from '@/assets/xmas/gift.svg';
import starUrl from '@/assets/xmas/star.svg';

export const FRAME_VARIANTS = [
    {
        id: 'bauble',
        name: 'Шар',
        description: 'Тёплая золотая рамка с ёлочным шаром.',
        accent: baubleUrl,
    },
    {
        id: 'snowflake',
        name: 'Снежинка',
        description: 'Ледяная рамка со снежинками по углам.',
        accent: snowflakeUrl,
        accent2: snowflakeUrl,
    },
    {
        id: 'candy',
        name: 'Карамель',
        description: 'Красная рамка с карамельной тростью.',
        accent: candyCaneUrl,
    },
    {
        id: 'holly',
        name: 'Ветка',
        description: 'Зелёная рамка с веточкой падуба.',
        accent: hollyUrl,
    },
    {
        id: 'gift',
        name: 'Подарок',
        description: 'Золотая рамка с подарочной коробкой.',
        accent: giftUrl,
    },
    {
        id: 'star',
        name: 'Звезда',
        description: 'Золотая рамка с рождественской звездой.',
        accent: starUrl,
    },
];

function hashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

export function frameForSeed(seed, index) {
    const total = FRAME_VARIANTS.length;
    // The first `total` indices cycle from a seed-based offset so every variant
    // is guaranteed to appear in a short grid; later indices hash independently.
    if (index < total) {
        return FRAME_VARIANTS[(hashString(String(seed)) + index) % total].id;
    }
    return FRAME_VARIANTS[hashString(`${seed}:${index}`) % total].id;
}

export function frameForKey(seed, key) {
    return FRAME_VARIANTS[hashString(`${seed}:${key}`) % FRAME_VARIANTS.length].id;
}
