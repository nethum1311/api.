// Docs page එකයි admin health check එකයි දෙකම මේ list එක පාවිච්චි කරනවා.
// (Upstream paths මෙතන නෑ - ඒවා lib/security.js එකේ server side විතරයි)

export const CATEGORIES = [
  {
    id: 'movies', name: 'Movies & TV', emoji: '🎬',
    groups: [
      { name: 'SinhalaSub', endpoints: [
        { name: 'SinhalaSub Search', path: '/v1/media/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'SinhalaSub Movie', path: '/v1/media/movie', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
        { name: 'SinhalaSub TV Show', path: '/v1/media/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
        { name: 'SinhalaSub Episode', path: '/v1/media/episode', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/episodes/game-of-thrones-s08e01/' }] },
        { name: 'SinhalaSub Download', path: '/v1/media/dl', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/links/dblodnfudz/' }] },
      ]},
      { name: 'CineSubz', endpoints: [
        { name: 'CineSubz Search', path: '/v1/cine/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'CineSubz Movie', path: '/v1/cine/movie', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/movies/spider-man-brand-new-day-2026-sinhala-subtitles/' }] },
        { name: 'CineSubz TV Show', path: '/v1/cine/tvshow', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
        { name: 'CineSubz Episode', path: '/v1/cine/episode', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/episodes/game-of-thrones-s01-e01/' }] },
        { name: 'CineSubz Download', path: '/v1/cine/dl', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/zt-links/okeb01c4os/' }] },
      ]},
      { name: 'CineVibes', endpoints: [
        { name: 'CineVibes Search', path: '/v1/vibes/search', params: [{ name: 'q', defaultValue: 'microstar' }] },
        { name: 'CineVibes Info', path: '/v1/vibes/info', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
        { name: 'CineVibes TV Show', path: '/v1/vibes/tvshow', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/tv-show/the-legend-of-korra-2012' }] },
        { name: 'CineVibes Episode', path: '/v1/vibes/episode', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/episode/the-legend-of-korra-2012/1x1' }] },
        { name: 'CineVibes Download', path: '/v1/vibes/dl', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
      ]},
    ],
  },
  {
    id: 'anime', name: 'Anime & Cartoons', emoji: '🐉',
    groups: [
      { name: 'AnimeHeaven', endpoints: [
        { name: 'Anime Search', path: '/v1/anime/search', params: [{ name: 'q', defaultValue: 'spider' }] },
        { name: 'Anime Info', path: '/v1/anime/info', params: [{ name: 'url', defaultValue: 'https://animeheaven.me/anime.php?hnqk1' }] },
        { name: 'Anime Episode Download', path: '/v1/anime/dl', params: [{ name: 'url', defaultValue: 'https://animeheaven.me/anime.php?hnqk1' }, { name: 'ep', defaultValue: '1' }] },
      ]},
      { name: 'Sinhala Cartoons', endpoints: [
        { name: 'Cartoons Search', path: '/v1/cartoons/search', params: [{ name: 'q', defaultValue: 'ben' }] },
        { name: 'Cartoons Info', path: '/v1/cartoons/info', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
        { name: 'Cartoons TV Show', path: '/v1/cartoons/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/ben-10-omniverse-season-8/' }] },
        { name: 'Cartoons Download', path: '/v1/cartoons/dl', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
      ]},
    ],
  },
  {
    id: 'ai', name: 'AI Models', emoji: '🤖',
    groups: [
      { name: 'Chat AI', endpoints: [
        { name: 'AI Chat (OpenAI)', path: '/v1/ai/chat', params: [{ name: 'q', defaultValue: 'Hi' }] },
        { name: 'Google Gemini', path: '/v1/ai/gemini', params: [{ name: 'prompt', defaultValue: 'Explain an API in one sentence.' }] },
        { name: 'DeepSeek V4 Flash', path: '/v1/ai/deepseek', params: [{ name: 'text', defaultValue: 'Explain an API in one sentence.' }] },
      ]},
    ],
  },
  {
    id: 'downloaders', name: 'Downloaders', emoji: '📥',
    groups: [
      { name: 'YouTube', endpoints: [
        { name: 'YouTube Search', path: '/v1/yt/search', params: [{ name: 'q', defaultValue: 'sinhala song' }] },
        { name: 'YouTube MP3', path: '/v1/yt/mp3', params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
        { name: 'YouTube MP4', path: '/v1/yt/mp4', params: [{ name: 'url', defaultValue: 'https://youtu.be/rQ56DAQRhNs' }] },
      ]},
      { name: 'Social Media', endpoints: [
        { name: 'TikTok Download', path: '/v1/social/tiktok', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
        { name: 'TikTok Search', path: '/v1/social/tiktok-search', params: [{ name: 'q', defaultValue: 'car' }] },
        { name: 'Facebook Download', path: '/v1/social/fb', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/facebook/videos/10153231379946729/' }] },
      ]},
    ],
  },
  {
    id: 'education', name: 'Education', emoji: '📚',
    groups: [
      { name: 'Past Papers', endpoints: [
        { name: 'Past Papers Search', path: '/v1/papers/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
        { name: 'Past Papers Download', path: '/v1/papers/dl', params: [{ name: 'url', defaultValue: 'https://pastpapers.wiki/2025-grade-11-ict-2nd-term-test-paper-north-western-province/' }] },
      ]},
    ],
  },
];

// සරල list එකක් (category + group නමත් එක්ක)
export const ALL_ENDPOINTS = CATEGORIES.flatMap((c) =>
  c.groups.flatMap((g) => g.endpoints.map((e) => ({ ...e, category: c.id, categoryName: c.name, group: g.name })))
);
