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
// Free-licence photos (Pexels), graded into the site's warm duotone so they
// read as part of the page, not as pasted stock. Credits in ProjectArt.astro
// style: choir (7520361), microphone (7586689), cinema (7513460).
import choir from '../assets/photos/choir.jpg';
import microphone from '../assets/photos/microphone.jpg';
import cinema from '../assets/photos/cinema.jpg';

export type Chapter = {
  when: string;
  title: string;
  body: string[];
  // A single photograph that sets the scene for the chapter. Used sparingly:
  // three chapters out of seven, so the pictures punctuate the story.
  image?: { src: ImageMetadata; alt: string; position?: string };
};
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
  lead: 'Since I was thirteen I have been chasing one question: why does sound move us the way it does? Everything on this site is part of my answer.',

  chapters: [
    {
      when: 'Early years',
      title: 'The choir',
      image: { src: choir, alt: 'A choir singing in a church as sunlight falls through the windows', position: '50% 60%' },
      body: [
        'Before I owned a single piece of equipment, I had the choir. I joined when I was very young and stayed well into my teens. I did not have the words for what I was hearing back then. I just knew I loved being inside it.',
        'I left the choir at some point. Music never left me.',
      ],
    },
    {
      when: '2019',
      title: 'Thirteen, and curious',
      image: { src: microphone, alt: 'A studio microphone behind a pop filter' },
      body: [
        'Late in 2019 something shifted. Listening to a song was no longer enough. I wanted to know what happened before it reached me: who made it, how they made it, and why it sounded the way it did.',
        'So I started recording myself. Song covers, at home, with no studio and no money for one. I built what I needed instead: homemade microphones, a pop filter, a tripod for a stand. None of it was pretty. All of it taught me something. That was also when I opened BandLab and made my first beats.',
      ],
    },
    {
      when: '2020',
      title: 'The year everything stopped',
      body: [
        'Then the world shut down. Everyone was at home, and I spent the time the only way that made sense to me: producing. Day after day, first on BandLab, then on FL Studio Mobile.',
        'Looking back, that is the year producing stopped being something I tried and became something I did.',
      ],
    },
    {
      when: '2021',
      title: 'Learning it properly',
      body: [
        'By the end of 2020 I had moved to the full FL Studio and started learning the craft properly. Production first. Then mixing and mastering, and that opened a different door. It was no longer only about what to play. It was about how every sound sits next to every other sound, and how the whole thing lands in somebody’s ears.',
        'Later I brought in Cubase for recording and mixing vocals, because it gives a singer more room. FL Studio is still home. I stopped arguing about tools a long time ago. Whatever gets out of the way of the music is the right one.',
      ],
    },
    {
      when: 'The turn',
      title: 'What sound can do',
      image: { src: cinema, alt: 'An audience watching a film in a dark cinema' },
      body: [
        'Somewhere along the way the question got bigger than music. I started noticing what sound does to us as people.',
        'Hear something dangerous right beside you and you move before you have even decided to. Hear the same thing far away and you stay alert, but you stay where you are. Nobody taught you that. Your ears did. Sound tells us where we are, what is near, what to fear and what to trust.',
        'That is what pulled me into spatial audio and film sound. A great mix can take you somewhere you have never been and make you believe it, so what the actor or the artist feels actually reaches you. Most people never ask for that. The moment they experience it, they know.',
        'Our days are already full of harsh noise, so I care about the other side too: hearing health. Music and film should be something you rest in, not one more thing wearing your ears down. And sometimes I let myself wonder how far this can go. People are working on helping the blind to see. Why not helping the deaf to hear? I do not have that answer. It is the kind of question I want to spend my life close to.',
      ],
    },
    {
      when: '2026',
      title: 'First release',
      body: [
        'In November 2026, “Empty” by ARRET came out on Spotify and Apple Music. I mixed it, mastered it, and was production assistant on the record. It was my first professional release. It will not be the last.',
      ],
    },
    {
      when: 'Now',
      title: 'Why I keep building',
      body: [
        'Today I study Electrical/Electronic Engineering at the University of Lagos. Outside class I make records and build audio software: SoundStage, Masked, and my research on hearing, Beyond the Decibel.',
        'I will not pretend it has been easy. Most of this was done without a good laptop, without much money, and largely on my own, in a place where opportunities in audio are hard to find.',
        'That is also where the vision comes from. I want to build things for sound that push what is possible and still stay affordable, so the next person who falls in love with this does not have to fight the way I did just to get started. That is the work. This site is where I show it.',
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
    'Drake',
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
    'Mike Sabath',
    'Justin Bieber',
    'Ariana Grande',
    'Tupac',
    'The Notorious B.I.G.',
  ],
} as const;
