/**
 * ============================================================
 *  CUSTOMIZE YOUR LOVE ISLAND HERE! ❤️
 * ============================================================
 *  1. Change `partnerName` and `yourName` below.
 *  2. Edit the `letter` text with your own message.
 *  3. Put your real photos inside the `photos/` folder
 *     (e.g. photo1.jpg, photo2.jpg, photo3.jpg ...) and update
 *     the `memories` list below.
 *     (Until you add real photos, dreamy illustrated cards show
 *      automatically with no broken images!)
 *  4. Optional: put an MP3 song at `audio/song.mp3` and set
 *     `musicUrl: 'audio/song.mp3'`. Leave `null` to use the
 *     built-in romantic acoustic melody!
 */

window.LOVE_ISLAND_CONFIG = {
  // Couple names shown on the glowing top welcome banner
  partnerName: 'My Love',
  yourName: 'Yours',
  welcomePrefix: 'Welcome',
  pageTitle: 'Our Little Island ❤️',

  // Optional custom song file inside audio/ (e.g., 'audio/song.mp3')
  // Leave as null to play the built-in soft romantic guitar/chime melody
  musicUrl: null,
  songTitle: 'Under the Stars With You',

  // Love Letter (opened from the glowing mailbox or Explore menu)
  letter: {
    badge: 'A Note For You',
    title: 'Happy New Year, My Love ❤️',
    date: 'December 31, 2026',
    greeting: 'My Dearest,',
    paragraphs: [
      'I made this little island just for you — a quiet place under the stars where it is always just the two of us.',
      'Walk down the boardwalk, look at our favorite memories along the way, dance under the lights, ride the Ferris wheel, and sit by the bonfire whenever you miss me.',
      'Thank you for turning ordinary days into moments I never want to forget. Every laugh, every walk, and every quiet second with you is my favorite place to be.',
      'Here is to another year of us — more adventures, more late-night talks, more photos to hang on this island, and a lifetime of holding your hand.'
    ],
    signOff: 'Forever yours,',
    signature: 'With all my heart ❤️'
  },

  // Sweet floating messages shown when interacting with each zone
  messages: {
    heartHug: 'Just you, me, and this moment. ❤️',
    danceFloor: 'The dance floor is all yours tonight.',
    ferrisWheel: 'Higher than the stars, right beside you.',
    bonfire: 'You make every night feel like home.',
    fireworks: 'Every spark reminds me of your smile. ✨',
    sit: 'Right here on your shoulder is my favorite spot.'
  },

  /**
   * Our Memories / Photos placed along the boardwalk & Love Gallery!
   * - `image`: path to your photo in `photos/` (e.g. 'photos/photo1.jpg')
   * - `title`: short title shown under the 3D polaroid frame
   * - `date`: memory date or label
   * - `caption`: sweet message shown when she taps/opens the photo
   * - `palette`: fallback gradient colors shown until your photo file exists
   * - `zone`: 'boardwalk' (right along the path you roam!) or 'gallery' (in the Love Gallery arc)
   */
  memories: [
    {
      id: 'm1',
      image: 'photos/photo1.jpg',
      title: 'Where It All Began',
      date: 'Favorite Memory #1',
      caption: 'The moment everything suddenly felt warmer, brighter, and right. Replace photos/photo1.jpg with your photo!',
      palette: ['#ff7597', '#7b4397', '#ffd194'],
      zone: 'boardwalk'
    },
    {
      id: 'm2',
      image: 'photos/photo2.jpg',
      title: 'Your Smile',
      date: 'Favorite Memory #2',
      caption: 'Still my favorite view in the entire world. Replace photos/photo2.jpg with your photo!',
      palette: ['#667eea', '#f093fb', '#ffecd2'],
      zone: 'boardwalk'
    },
    {
      id: 'm3',
      image: 'photos/photo3.jpg',
      title: 'Golden Evening',
      date: 'Favorite Memory #3',
      caption: 'Walking beside you makes even the simplest evening feel like a movie scene.',
      palette: ['#f6d365', '#fda085', '#a18cd1'],
      zone: 'boardwalk'
    },
    {
      id: 'm4',
      image: 'photos/photo4.jpg',
      title: 'Us Being Silly',
      date: 'Favorite Memory #4',
      caption: 'Laughing with you until our cheeks hurt is still the best therapy.',
      palette: ['#5ee7df', '#b490ca', '#ff9a9e'],
      zone: 'boardwalk'
    },
    {
      id: 'm5',
      image: 'photos/photo5.jpg',
      title: 'Starry Night',
      date: 'Favorite Memory #5',
      caption: 'Under a thousand stars, I still only notice you.',
      palette: ['#3a1c71', '#d76d77', '#ffaf7b'],
      zone: 'gallery'
    },
    {
      id: 'm6',
      image: 'photos/photo6.jpg',
      title: 'Little Adventures',
      date: 'Favorite Memory #6',
      caption: 'Here is to every place we have been and every place we are going to roam together.',
      palette: ['#8ec5fc', '#e0c3fc', '#ff9a9e'],
      zone: 'gallery'
    },
    {
      id: 'm7',
      image: 'photos/photo7.jpg',
      title: 'Holding Hands',
      date: 'Favorite Memory #7',
      caption: 'No matter how busy the world gets, I always want to hold your hand through it.',
      palette: ['#ff9a9e', '#fecfef', '#845ec2'],
      zone: 'gallery'
    },
    {
      id: 'm8',
      image: 'photos/photo8.jpg',
      title: 'Forever & Always',
      date: 'Favorite Memory #8',
      caption: 'My favorite chapter is every single day I get to write with you. ❤️',
      palette: ['#fa709a', '#fee140', '#6c5ce7'],
      zone: 'gallery'
    }
  ]
};
