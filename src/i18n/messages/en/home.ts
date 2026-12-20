import type { HomeMessages } from '../zh/home'

export const home: HomeMessages = {
  hero: {
    eyebrow: 'なもり  ·  Namori Diary',
    title: 'Namori’s diary, artwork and essays',
    lead: 'Browse {count} illustrated diary pages from Instagram and {archiveCount} illustrations, comics, photos and videos from X, Pixiv and more. Read Namori’s {noteCount} essays from note in Japanese with Chinese translations.',
    startReading: 'Start browsing',
    openCalendar: 'View calendar',
  },
  essays: {
    title: 'Selected essays',
    all: 'All {count} essays',
    hint: 'Japanese and Chinese',
  },
  daily: {
    label: 'Daily pick',
    imageAlt: 'Namori Jellyfish Diary {date}, daily pick',
    fromPastYear: 'On this day · posted {date}',
    shuffle: 'Another one',
  },
  empty: {
    publicTitle: 'Content in progress',
    publicHint: 'The diary is still being organized — please check back soon.',
    localTitle: 'No images yet',
    localHintBefore: 'Import the extracted Instagram saved-pages folder: ',
    localHintAfterImport: ', then run ',
    localHintAfterData: ' (or ',
    localHintAfterDev: ') to generate the index and derived images. Annotations are tied to the current dataset version, so older records are discarded when the data changes.',
  },
  stats: {
    archiveHint: 'Illustrations, comics and photos',
    total: 'Diary pages',
    totalHint: 'From Instagram',
    years: 'Diary years',
    tagged: 'Tagged diary pages',
    taggedHint: '{count} tags, {uses} uses',
    pending: 'Dates to review',
    pendingHint: '{count} confirmed',
    favoritesHint: 'Tap the heart on the detail page',
    collectionsHint: 'Study references / scene groups',
  },
  years: {
    title: 'Diary pages by year',
    viewStats: 'View diary stats',
    barTitle: '{year} · {count} images',
  },
  topTags: {
    title: 'Frequent tags',
    manage: 'Manage',
  },
  quick: {
    title: 'Quick links',
    calendar: { title: 'Diary calendar', desc: 'Browse each day by month' },
    gallery: { title: 'Diary gallery', desc: 'Find diary pages by date or tag' },
    archive: { title: 'Other artwork', desc: 'Browse by source, year and type' },
    characters: { title: 'Diary characters', desc: 'See when each character appears' },
    review: { title: 'Date review', desc: 'Check handwritten dates against post dates' },
    collections: { title: 'Collections', desc: 'Gather favorites into one book' },
  },
}
