const YOUTUBE_HOSTS = ['youtube.com', 'youtube-nocookie.com'];

function isYoutubeHost(hostname) {
    return YOUTUBE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

export function parseTimeToSeconds(value) {
    if (!value) return null;

    const raw = String(value).trim();

    if (/^\d+$/.test(raw)) {
        return Number(raw);
    }

    const match = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
    if (!match || !raw) return null;

    const [, hours = 0, minutes = 0, seconds = 0] = match;

    return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

export function parseYoutubeUrl(rawUrl) {
    if (!rawUrl) return null;

    let url;
    try {
        url = new URL(rawUrl);
    } catch {
        return null;
    }

    let videoId = null;
    const hostname = url.hostname.toLowerCase();

    // youtu.be/VIDEO_ID
    if (hostname === 'youtu.be' || hostname.endsWith('.youtu.be')) {
        videoId = url.pathname.split('/').filter(Boolean)[0] ?? null;
    }

    if (!videoId && isYoutubeHost(hostname)) {
        // /watch?v=VIDEO_ID
        videoId = url.searchParams.get('v');

        // /embed/VIDEO_ID
        if (!videoId && url.pathname.startsWith('/embed/')) {
            videoId = url.pathname.split('/')[2];
        }

        // /shorts/VIDEO_ID
        if (!videoId && url.pathname.startsWith('/shorts/')) {
            videoId = url.pathname.split('/')[2];
        }

        // /live/VIDEO_ID
        if (!videoId && url.pathname.startsWith('/live/')) {
            videoId = url.pathname.split('/')[2];
        }
    }

    if (!videoId) return null;

    const start = parseTimeToSeconds(url.searchParams.get('t'))
        ?? parseTimeToSeconds(url.searchParams.get('start'));

    return {
        videoId,
        playlistId: url.searchParams.get('list'),
        start,
    };
}

export function buildYoutubeEmbedUrl(rawUrl) {
    const parsed = parseYoutubeUrl(rawUrl);
    if (!parsed) return '';

    const params = new URLSearchParams({
        autoplay: '1',
        playsinline: '1',
        fs: '0',
        disablekb: '0',
        rel: '0',
        controls: '1',
        iv_load_policy: '0',
        showinfo: '0',
    });

    if (parsed.playlistId) {
        params.set('list', parsed.playlistId);
    }

    if (parsed.start !== null) {
        params.set('start', String(parsed.start));
    }

    return `https://www.youtube.com/embed/${parsed.videoId}?${params.toString()}`;
}

export function isValidYoutubeUrl(rawUrl) {
    return parseYoutubeUrl(rawUrl) !== null;
}
