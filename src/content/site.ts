// Seed content. Shaped like the D1 rows the admin will manage later
// (services, projects, project_images), so src/server/content.ts is the only
// file that changes when the data moves to the database.

export type Photo = {
  /** The 1280px file; srcSet() derives the 960 and 1920 ones from its name. */
  src: string
  width: number
  height: number
  alt: string
  position?: string
  /** Library stand-ins carry a credit; the client's own photos do not. */
  credit?: { name: string; href: string; license: string }
}

export type CategorySlug = 'film' | 'real-estate' | 'restaurants-cafes' | 'products'

export type Service = {
  slug: CategorySlug
  name: string
  /** The short name used in filters and the hero switcher. */
  short: string
  summary: string
  deliverables: string[]
  photo: Photo
  /** A different frame for the home hero; `photo` is used when absent. */
  heroPhoto?: Photo
}

export type Project = {
  slug: string
  title: string
  category: CategorySlug
  summary: string
  cover: Photo
  gallery: Photo[]
  /** Finished poster artwork, shown whole. The first one is the card on the Work page. */
  posters?: Photo[]
  video?:
    | { provider: 'youtube' | 'vimeo'; id: string }
    | { provider: 'file'; src: string; width: number; height: number }
    | { provider: 'facebook'; href: string }
  director?: string
  client?: string
  location?: string
  services?: string[]
  year?: number
  featured: boolean
}

// The client's own frames live in public/photos/<key>/<width>px-<key>.jpg at
// 960, 1280 and 1920 (never wider than the original). Film stills come from the
// films' own thumbnails; the rest are frames from the videos in public/videos.
const own = (key: string, width: number, height: number, alt: string, position?: string): Photo => ({
  src: `/photos/${key}/1280px-${key}.jpg`,
  width,
  height,
  alt,
  position,
})
const hd = (key: string, alt: string, position?: string) => own(key, 1920, 1080, alt, position)

const film = (key: string, width = 1920, height = 1080): Project['video'] => ({
  provider: 'file',
  src: `/videos/${key}.mp4`,
  width,
  height,
})

// Three photos are hotlinked from Wikimedia Commons with a credit: the night car
// opens the hero because the client asked to keep it; the other two stand in until
// Team Despond sends real estate work and a photo of the crew.
const commons = (
  _file: string,
  _path: string,
  width: number,
  height: number,
  alt: string,
  credit: Photo['credit'],
  position?: string,
): Photo => ({ src: `https://upload.wikimedia.org/wikipedia/commons/thumb/${_path}/${_file}/1280px-${_file}`, width, height, alt, position, credit })

/** srcset from the `1280px-` naming both sources share; any other URL gets none. */
export function srcSet({ src, width }: Photo): string | undefined {
  if (!src.includes('/1280px-')) return undefined
  return [960, 1280, 1920]
    .filter((w) => w <= width)
    .map((w) => `${src.replace('/1280px-', `/${w}px-`)} ${w}w`)
    .join(', ')
}

export const photos = {
  filmNight: commons(
    '1975_Plymouth_Valiant_Brougham_in_brown%2C_by_night.jpg', 'd/d2', 5400, 3228,
    "A 1970s sedan parked on a lit street at night, at the site of a film shoot",
    { name: "Mr.choppers", href: "https://commons.wikimedia.org/wiki/File:1975_Plymouth_Valiant_Brougham_in_brown,_by_night.jpg", license: 'CC BY-SA 3.0' },
    '55% 60%',
  ),
  cameraCrew: commons(
    'Filming_of_Transformers_at_Edwards_AFB_2007-02-28_1.jpg', '2/29', 2448, 1944,
    "A camera assistant reloading a rigged cinema camera between shots",
    { name: "1st Lt. Brad Kimberly, USAF", href: "https://commons.wikimedia.org/wiki/File:Filming_of_Transformers_at_Edwards_AFB_2007-02-28_1.jpg", license: 'Public domain' },
  ),
  bondi: commons(
    'Bondi_from_above.jpg', '7/79', 3838, 2156,
    "Bondi Beach and its suburb seen from a drone above the water",
    { name: "Nick Ang", href: "https://commons.wikimedia.org/wiki/File:Bondi_from_above.jpg", license: 'CC BY-SA 4.0' },
    '50% 55%',
  ),
} satisfies Record<string, Photo>

export const services: Service[] = [
  {
    slug: 'film',
    name: 'Film production',
    short: 'Film',
    summary: 'Short films, commercials and promotional video, told as stories.',
    deliverables: [
      'Short films and cinematic filmmaking',
      'Commercial films and promotional videos',
      'Creative storytelling and visual production',
    ],
    photo: hd('onneshon', 'A printed portrait burning on a road among red petals, in the film Onneshon', '60% 70%'),
    heroPhoto: photos.filmNight,
  },
  {
    slug: 'real-estate',
    name: 'Real estate',
    short: 'Real estate',
    summary: 'Property photography, drone work and cinematic walkthroughs.',
    deliverables: [
      'Property, interior and exterior photography',
      'Drone photography and videography',
      'Property walkthroughs and cinematic tours',
      'Floor plans, where available',
    ],
    photo: photos.bondi,
  },
  {
    slug: 'restaurants-cafes',
    name: 'Restaurants & cafés',
    short: 'Restaurants & cafés',
    summary: 'Food, menus and rooms, plus the reels that fill a table.',
    deliverables: [
      'Food, menu and venue photography',
      'Restaurant and café promotional videos',
      'Social media reels and commercial ads',
    ],
    photo: hd('himalayan-1', 'A red tray of dishes and drinks held out by the crew at Himalayan Sukuti House', '60% 60%'),
  },
  {
    slug: 'products',
    name: 'Product',
    short: 'Product',
    summary: 'Studio stills and commercial video for the things you sell.',
    deliverables: [
      'Product and studio photography',
      'Commercial product videos and ads',
      'Promotional content for social media',
    ],
    photo: hd('khamrah-1', 'A hand pressing the atomiser of a cut-glass perfume bottle against blue light', '40% 60%'),
  },
]

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug)

// Team Despond's own work. Facts come from the posters, the videos and their
// published descriptions; anything those do not say is left out.
export const projects: Project[] = [
  {
    slug: 'odwoito',
    title: 'Odwoito',
    category: 'film',
    summary: 'A short film. Trapped in a limbo, time is running out.',
    cover: hd('odwoito', 'A man with long curly hair and glasses smoking on a stairwell, in the film Odwoito', '50% 35%'),
    gallery: [],
    posters: [
      own('odwoito-poster-1', 6000, 9000, 'Odwoito poster: three faces in a red and teal spiral'),
      own('odwoito-poster-2', 3000, 4500, 'Odwoito poster: figures standing on towers made of the Bangla title'),
      own('odwoito-title', 2603, 2603, 'Odwoito title design in white with a cyan glow on black'),
    ],
    video: { provider: 'facebook', href: 'https://www.facebook.com/footprintfilmproduction/videos/601250479122785/' },
    director: 'Foysal Malik Rochi',
    services: ['Short film'],
    featured: true,
  },
  {
    slug: 'himalayan-sukuti-house',
    title: 'Himalayan Sukuti House',
    category: 'restaurants-cafes',
    summary: 'A night at the food truck, from the first cut of the knife to the full tray.',
    cover: hd('himalayan-1', 'A red tray of dishes and drinks held out by the crew', '60% 60%'),
    gallery: [
      hd('himalayan-2', 'Sauce spread over a flatbread with a spoon'),
      hd('himalayan-3', 'Herbs falling onto a heaped plate'),
      hd('himalayan-4', 'Three of the crew presenting a tray of food'),
    ],
    video: film('himalayan-sukuti-house'),
    services: ['Promotional video'],
    featured: true,
  },
  {
    slug: 'khamrah-qahwa',
    title: 'Khamrah Qahwa',
    category: 'products',
    summary: 'A perfume film: cut glass, amber and a slow change of light.',
    cover: hd('khamrah-1', 'A hand pressing the atomiser of a cut-glass perfume bottle against blue light', '40% 60%'),
    gallery: [
      hd('khamrah-2', 'The cap lifting off the amber bottle'),
      hd('khamrah-3', 'The capped bottle in front of blue light'),
      hd('khamrah-4', 'The bottle in its box against warm bokeh'),
    ],
    video: film('khamrah-qahwa'),
    services: ['Product video'],
    featured: true,
  },
  {
    slug: 'opor-prishtha',
    title: 'Opor Prishtha',
    category: 'film',
    summary: 'A psychological thriller web film, from the makers of Otindriyo.',
    cover: own('opor-prishtha', 1280, 720, 'Key art for Opor Prishtha: three of the cast against a blue wash', '50% 20%'),
    gallery: [],
    posters: [own('opor-prishtha-poster', 2922, 4383, 'Opor Prishtha poster: a man holding a glass of tea, blood at its foot')],
    video: { provider: 'youtube', id: '6V4emp3KHzI' },
    director: 'Foysal Malik Rochi, Rafi Ahmed Reon',
    services: ['Web film'],
    year: 2023,
    featured: true,
  },
  {
    slug: 'hotdog-mate',
    title: 'Hotdog Mate',
    category: 'restaurants-cafes',
    summary: 'A food truck after dark: the fryer, the grill and the hot dog that leaves the window.',
    cover: hd('hotdog-1', 'Mustard poured along a loaded hot dog in a gloved hand', '50% 50%'),
    gallery: [
      hd('hotdog-2', 'The Hotdog Mate truck lit up at night'),
      hd('hotdog-3', 'A finished hot dog in its tray on the counter'),
      hd('hotdog-4', 'Chips and onion rings in the fryer'),
    ],
    video: film('hotdog-mate'),
    services: ['Promotional video'],
    featured: true,
  },
  {
    slug: 'otindriyo',
    title: 'Otindriyo',
    category: 'film',
    summary: 'A supernatural mystery thriller web film. Every campus has a few stories of its own.',
    cover: own('otindriyo', 1280, 720, 'Key art for Otindriyo: a face marked by red handprints', '20% 30%'),
    gallery: [],
    posters: [
      own('otindriyo-poster-1', 3000, 4500, 'Otindriyo poster: three faces and red handprints on black'),
      own('otindriyo-poster-2', 3000, 4500, 'Otindriyo poster: cracked glasses over a red ground'),
    ],
    video: { provider: 'youtube', id: '3BW4bwaIyqA' },
    director: 'Foysal Malik Rochi, Rafi Ahmed Reon',
    services: ['Web film'],
    year: 2022,
    featured: false,
  },
  {
    slug: 'tomato-sauce',
    title: 'Tomato sauce',
    category: 'products',
    summary: 'One bottle, a handful of tomatoes and a camera that will not sit still.',
    cover: hd('tomato-1', 'A bottle of tomato sauce standing among tomatoes'),
    gallery: [
      hd('tomato-2', 'The bottle between tomatoes close to the lens'),
      hd('tomato-3', 'The bottle tilted among tomatoes'),
      hd('tomato-4', 'Sauce over fried chicken in a dark bowl'),
    ],
    video: film('tomato-sauce'),
    services: ['Product video'],
    featured: false,
  },
  {
    slug: 'onneshon',
    title: 'Onneshon',
    category: 'film',
    summary: 'A poem by Rafi Ahmed Reon, put on screen and recited by Nirupom Ikhtier Hridoy.',
    cover: hd('onneshon', 'A printed portrait burning on a road among red petals', '60% 70%'),
    gallery: [],
    posters: [own('onneshon-poster', 1365, 2048, 'Onneshon poster: a woman in a white and red sari')],
    video: { provider: 'facebook', href: 'https://www.facebook.com/despondteam/videos/282534380840250/' },
    services: ['Short film'],
    featured: false,
  },
  {
    slug: 'making-pizza',
    title: 'Making pizza',
    category: 'restaurants-cafes',
    summary: 'Dough, sauce, cheese: a pizza made by hand, shot close.',
    cover: hd('pizza-1', 'Grated cheese over a sauced pizza base'),
    gallery: [
      hd('pizza-2', 'A gloved hand pressing a ball of dough'),
      hd('pizza-3', 'Chicken turned through spices in a white bowl'),
      hd('pizza-4', 'Sliced tomato laid over the cheese'),
    ],
    video: film('making-pizza'),
    services: ['Food video'],
    featured: false,
  },
  {
    slug: 'the-book-store',
    title: 'The book store',
    category: 'products',
    summary: 'Shelves, spines and wrapped surprises: a slow look around a book store.',
    cover: hd('bookstore-1', 'The green shelves of a book store, full to the ceiling'),
    gallery: [
      hd('bookstore-2', 'Books wrapped in brown paper with handwritten tags'),
      hd('bookstore-3', 'Old hardbacks lined up on a glass counter'),
      hd('bookstore-4', 'A row of blue spines reflected in the counter'),
    ],
    video: film('book-store'),
    services: ['Promotional video'],
    featured: false,
  },
  {
    slug: 'learner-a-plus',
    title: 'Learner A Plus',
    category: 'film',
    summary: 'A commercial for a driving school: one nervous learner, one calm instructor.',
    cover: hd('learner-1', 'A learner driver and his instructor talking in a parked car'),
    gallery: [
      hd('learner-2', 'The instructor opening the car door'),
      hd('learner-3', 'The road ahead, seen from the back seat'),
    ],
    video: film('learner-a-plus'),
    services: ['Commercial'],
    featured: false,
  },
  {
    slug: 'cincotta-dry-eyes',
    title: 'Cincotta: Dry eyes',
    category: 'products',
    summary: 'A social spot for Cincotta Discount Chemist, with help from a stranger in the passenger seat.',
    cover: hd('cincotta-eyes-3', 'A man rubbing a tired eye at his laptop', '60% 40%'),
    gallery: [
      hd('cincotta-eyes-1', 'A masked passenger holding out a box of eye drops'),
      hd('cincotta-eyes-2', 'A man drinking coffee in a corridor of blue doors'),
    ],
    video: film('cincotta-dry-eyes'),
    services: ['Social media video'],
    featured: false,
  },
  {
    slug: 'cincotta-on-site',
    title: 'Cincotta: On site',
    category: 'products',
    summary: 'A vertical social spot for Cincotta Discount Chemist: the same masked helper, a heavier lift.',
    cover: own('cincotta-joint-1', 1080, 1920, 'A masked helper carrying a worker in a hard hat over his shoulder', '50% 38%'),
    gallery: [],
    video: film('cincotta-on-site', 1080, 1920),
    services: ['Social media video'],
    featured: false,
  },
]

/** Facts the brief did not give. null renders as a marked gap, never a guess. */
export const contact = {
  email: 'teamdespond@gmail.com' as string | null,
  phone: null as string | null,
  instagram: null as string | null,
  facebook: 'https://www.facebook.com/despondteam' as string | null,
  youtube: 'https://www.youtube.com/@teamdespond5685' as string | null,
  city: 'Sydney, Australia',
}

export const credits = (): Photo['credit'][] => {
  const seen = new Set<string>()
  return Object.values(photos)
    .map((p) => p.credit)
    .filter((c): c is NonNullable<Photo['credit']> => !!c && !seen.has(c.href) && !!seen.add(c.href))
}
