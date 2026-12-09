/**
 * Everything on the Story page, as structured data in one file.
 *
 * Every line comes from Tesh's own account of his journey (December 2026),
 * edited for reading but kept to what he said: no invented moments, no
 * borrowed feelings. A chapter, credit or name is only added once Tesh has
 * said it. Tesh is never described as an engineer (docs/guidelines.md).
 */
import type { ImageMetadata } from 'astro';
import emptyCover from '../assets/story/empty-cover.jpg';

export type Chapter = { when: string; title: string; body: string[] };
export type Credit = {
  title: string;
  artist: string;
  // His roles on the record, exactly as credited. Only confirmed roles go here.
  roles: string[];
  year: number;
  artwork?: { src: ImageMetadata; alt: string };
  // Streaming links render only when set, so a credit can go live first.
  links?: { label: string; url: string }[];
};

export const story = {
  title: 'Story',
  lead: 'Before I had any equipment, I had the choir. Most of what came after, I had to figure out or build for myself.',

  chapters: [
    {
      when: 'Early years',
      title: 'The choir',
      body: [
        'Music was there long before I thought of it as work. I sang in the choir from a very young age and stayed in it well into my teenage years.',
      ],
    },
    {
      when: '2019',
      title: 'Behind the song',
      body: [
        'Late in 2019, when I was thirteen, listening stopped being enough. I wanted to understand the process: how a song is actually made, and why it sounds the way it does.',
        'I started recording covers at home. I had no studio, so I improvised one: homemade microphones, a pop filter, a tripod stand. My first beats were made on BandLab.',
      ],
    },
    {
      when: '2020',
      title: 'The year indoors',
      body: [
        'When the pandemic kept everyone at home, I spent the time producing. BandLab first, then FL Studio Mobile.',
      ],
    },
    {
      when: '2021',
      title: 'Learning it properly',
      body: [
        'Around the end of 2020 I moved to the full FL Studio and began learning production seriously, and after that, mixing and mastering.',
        'Cubase came later, for vocals. Its recording environment is more flexible when I am tracking and mixing a singer. FL Studio is still where most of the work happens. I stopped worrying about which tool is correct a long time ago.',
      ],
    },
    {
      when: 'The turn',
      title: 'What sound does to people',
      body: [
        'The longer I spent inside records, the more I noticed what sound does outside them. Your ears tell you where things are. Hear danger close by and you run. Hear the same thing far away and you stay alert, but you stay. Distance, direction and loudness change how we behave, and most of us never notice it happening.',
        'That is what pulled me towards spatial audio, film sound and hearing health. Most days are already full of harsh noise. A film or a song should not add to it. It should be something you want to sit inside, and it should carry what the artist or the actor felt all the way to you. People rarely ask for this. They notice the moment it is done well.',
      ],
    },
    {
      when: '2026',
      title: 'First release',
      body: [
        '“Empty” by ARRET was my first professional release. I mixed and mastered it, and worked on the record as production assistant.',
      ],
    },
    {
      when: 'Now',
      title: 'What I am building',
      body: [
        'I study Electrical/Electronic Engineering at the University of Lagos. Outside class I make records and build audio software: SoundStage, Masked, and my research on hearing, Beyond the Decibel.',
        'Very little of it has come easily. Most of it was done without the right laptop, without much money, and without anyone near me doing the same kind of work. That is a large part of why I want what I build to be affordable. Whoever comes after me, with the same curiosity and fewer resources, should not have to fight for every step the way I did.',
      ],
    },
  ] as Chapter[],

  creditsTitle: 'Released work',
  credits: [
    {
      title: 'Empty',
      artist: 'ARRET',
      // As credited on Spotify (Mixing, Mastering, Production Assistant).
      roles: ['Mixing', 'Mastering', 'Production assistant'],
      year: 2026,
      artwork: { src: emptyCover, alt: 'Cover of Empty by ARRET: a black and white portrait of the artist' },
      // TODO: Apple Music link from Tesh.
      links: [{ label: 'Listen on Spotify', url: 'https://open.spotify.com/track/0N9qPp3XO3TsmLqjsSDyJJ' }],
    },
  ] as Credit[],

  influencesTitle: 'Who I listen to',
  influencesNote: 'Producers, composers and artists whose work I keep returning to.',
  // Only names Tesh has confirmed. More are added as he confirms them.
  influences: [
    'Quincy Jones',
    'Hans Zimmer',
    'Dr. Dre',
    'London',
    'JAE5',
    'P2J',
    'Burna Boy',
    'Beyoncé',
    'Jay-Z',
    'RAYE',
    'Tupac',
    'The Notorious B.I.G.',
  ],
} as const;
