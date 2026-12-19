import type { LibMessages } from '../zh/lib'

export const lib: LibMessages = {
  newCharacter: 'New character',
  newCollection: 'Untitled collection',
  newStoryline: 'Untitled storyline',
  seedNotFound: 'Seed data not found (public/data/userdata.seed.json)',
  seedMerged: 'Merged repository seed annotations',
  annotationsCleared: 'Local annotations cleared',
  imageLoadFailed: 'Failed to load image: {src}',
  originalLoadFailed: 'Failed to read the original image: {file}',
  seo: {
    coverAlt: 'A collage of illustrations from Namori’s diary',
    itemIntro: 'An illustration from Namori’s diary{date}. ',
    itemTags: 'Tagged with {tags}. ',
    itemFallback: 'View the full image and the original Instagram post.',
    itemAlt: 'Illustration from Namori’s diary{date}',
    description: {
      home: 'Explore Namori’s illustrated diary from Instagram, plus illustrations, comics and photos from X, Pixiv, note, Threads and other sites. Find diary entries by date, character or tag, or browse the diary and other works in sequence.',
      gallery:
        'Browse Namori’s illustrated diary by year and month. Filter by character or tag and open the original Instagram posts.',
      calendar:
        'Pick a date to see what Namori drew that day and revisit entries from the same date in other years.',
      reader:
        'Browse Namori’s illustrated diary and other works in sequence, one illustration or photo at a time.',
      search: 'Find entries in Namori’s illustrated diary by keyword, date, tag or character.',
      characters: 'Meet the characters in Namori’s illustrated diary and browse their appearances.',
      storylines: 'Follow related diary entries in order to see how a story unfolds.',
      stats: 'Explore diary entries by year and see how often each character appears.',
      about: 'Learn about Namori Diary, find contact details and check the site version.',
      datefind: 'Enter a date or a month and day to find matching diary entries.',
      collections: 'Organize your favorite diary entries and drawing references by theme.',
      tags: 'Explore tags in Namori’s illustrated diary and see how often they appear.',
    },
    itemTitle: 'Namori diary {date} · {site}',
    itemTitleNoDate: 'Namori diary · {site}',
  },
  search: {
    date: 'Date',
    publishedAt: 'Posted',
    source: 'Source',
    sourceDraft: 'Source draft',
    translation: 'Translation',
    translationSlot: 'Translation · {name}',
    caption: 'Caption',
    shortcode: 'Shortcode',
    file: 'File',
    character: 'Character',
    tag: 'Tag',
    note: 'Note',
    collection: 'Collection',
    study: 'Study note',
  },
  studyFields: {
    composition: {
      label: 'Composition',
      hint: 'Subject placement, negative space, sight lines, angle',
    },
    palette: { label: 'Palette', hint: 'Main and accent colors, warm/cool contrast' },
    linework: { label: 'Linework', hint: 'Width variation, brushwork, how strokes end' },
    expression: { label: 'Expression', hint: 'Facial proportions, mood, movement' },
    memo: { label: 'Notes', hint: 'Anything else worth remembering' },
  },
}
