/**
 * Everything on the Story page, as structured data in one file.
 *
 * Every line comes from Tesh's own account of his journey (December 2026),
 * tightened for reading but kept in his voice. Nothing here is invented:
 * a chapter, credit or name is only added once Tesh has said it. Tesh is
 * never described as an engineer (see docs/guidelines.md).
 */

export type Chapter = { when: string; title: string; body: string[] };
export type Credit = {
  title: string;
  artist: string;
  // His roles on the record, exactly as credited. Only confirmed roles go here.
  roles: string[];
  year: number;
  // Streaming links render only when set, so a credit can go live first.
  links?: { label: string; url: string }[];
};

export const story = {
  title: 'How I got here',
  lead: 'From the choir, to homemade mics, to building audio software. This is the short version, in my own words.',

  chapters: [
    {
      when: 'Childhood',
      title: 'Always in the choir',
      body: [
        'I’ve loved music for as long as I can remember. I sang in the choir from when I was very young, right into my teenage years.',
      ],
    },
    {
      when: 'Late 2019',
      title: 'Wanting to know how it’s made',
      body: [
        'Around late 2019, when I was 13, listening stopped being enough. I wanted to know how a song is actually made, what happens behind the scenes, and why it sounds the way it does.',
        'I started recording covers of myself at home. I improvised my own studio gear to do it: homemade mics, a pop filter, a tripod stand. I made my first beats on BandLab.',
      ],
    },
    {
      when: '2020',
      title: 'Lockdown, and production',
      body: [
        'When the pandemic kept everyone at home, I went deep into production. I moved from BandLab to FL Studio Mobile and made music every day I could.',
      ],
    },
    {
      when: '2020 to 2021',
      title: 'FL Studio, then Cubase',
      body: [
        'Between late 2020 and 2021 I moved to the full desktop FL Studio and started learning production properly, then mixing and mastering.',
        'Later I added Cubase for recording and mixing vocals, because its recording environment is more flexible. FL Studio is still where most of my work happens.',
      ],
    },
    {
      when: 'The turn',
      title: 'Why sound became the work',
      body: [
        'The more I learned, the more I saw how much sound shapes us. Your ears tell you where things are. If you hear danger close by, you run. If you hear it far away, you stay alert but you don’t panic. A few cues in a sound change how we behave.',
        'That pulled me towards spatial audio, film sound and hearing health. We hear so much harsh noise every day. A film or a song shouldn’t be one more harsh experience. It should be something you enjoy, that carries the emotion to you properly.',
      ],
    },
    {
      when: 'Now',
      title: 'Records, software and research',
      body: [
        'Today I study Electrical/Electronic Engineering at the University of Lagos, make records, and build audio software: SoundStage, Masked, and my research on hearing, Beyond the Decibel.',
        'The hardest part has been resources. Making records, building software and doing research as a student, without much money or a good laptop, is slow. It’s also why I want what I build to be affordable, so the next person who loves this doesn’t have to struggle the way I did.',
      ],
    },
  ] as Chapter[],

  creditsTitle: 'Released work',
  credits: [
    {
      title: 'Empty',
      artist: 'ARRET',
      // Confirmed. A production credit is added once its exact wording is checked.
      roles: ['Mixing', 'Mastering'],
      year: 2026,
      // TODO: Spotify and Apple Music links from Tesh.
    },
  ] as Credit[],

  influencesTitle: 'People who shaped my ears',
  influencesNote: 'Producers, composers and artists I keep going back to. There are many more.',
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
