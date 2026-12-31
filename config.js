/**
 * ============================================================
 *  MANJAR & MAKAD'S LOVE ISLAND ❤️
 * ============================================================
 *  All 8 photos are loaded from `photos/photo1.jpg` - `photo8.jpg`.
 *  Optional: put an MP3 song at `audio/song.mp3` and set
 *  `musicUrl: 'audio/song.mp3'`. Leave `null` to use the
 *  built-in romantic acoustic melody!
 */

window.LOVE_ISLAND_CONFIG = {
  // Couple names shown on the glowing top welcome banner
  partnerName: 'Manjar',
  yourName: 'Makad',
  welcomePrefix: 'Welcome',
  pageTitle: 'Manjar & Makad — Our Little Island ❤️',

  // Optional custom song file inside audio/ (e.g., 'audio/song.mp3')
  // Leave as null to play the built-in soft romantic guitar/chime melody
  musicUrl: null,
  songTitle: 'Under the Stars With You',

  // Love Letter (opened from the glowing mailbox or Explore menu)
  letter: {
    badge: 'A Note For You',
    title: 'Happy New Year, Manjar ❤️',
    date: 'December 31, 2026',
    greeting: 'My Dearest Manjar,',
    paragraphs: [
      'I made this little island just for you — a quiet place under the stars where it is always just the two of us.',
      'Walk down the boardwalk, look at our favorite memories glowing along the way, dance under the lights, ride the Ferris wheel, and sit by the bonfire whenever you miss me.',
      'Thank you for turning ordinary days into moments I never want to forget. Every boat ride, every silly selfie, every cheek kiss, and every quiet second holding your hand is my favorite place to be.',
      'Here is to another year of us — more adventures, more late-night walks, more photos to hang on this island, and a lifetime of roaming together.'
    ],
    signOff: 'Forever yours,',
    signature: 'Your Makad ❤️'
  },

  // Sweet floating messages shown when interacting with each zone
  messages: {
    heartHug: 'Just you, me, and this moment. ❤️',
    danceFloor: 'The dance floor is all yours tonight, Manjar.',
    ferrisWheel: 'Higher than the stars, right beside you.',
    bonfire: 'You make every night feel like home.',
    fireworks: 'Every spark reminds me of your smile. ✨',
    sit: 'Right here on your shoulder is my favorite spot.'
  },

  /**
   * Our Memories / Photos placed along the boardwalk & Love Gallery!
   */
  memories: [
    {
      id: 'm1',
      image: 'photos/photo1.jpg',
      title: 'Lakeside Saturday',
      date: 'By the Water 🌙',
      caption: 'That calm Saturday evening by the water with my favorite smile right beside me.',
      palette: ['#ff7597', '#7b4397', '#ffd194'],
      zone: 'boardwalk'
    },
    {
      id: 'm2',
      image: 'photos/photo2.jpg',
      title: 'Now Feel Friday',
      date: 'Mirror Selfie 🤍',
      caption: 'Caught looking at you the way I always do — completely lucky to have you by my side.',
      palette: ['#667eea', '#f093fb', '#ffecd2'],
      zone: 'boardwalk'
    },
    {
      id: 'm3',
      image: 'photos/photo3.jpg',
      title: 'Stolen Kiss',
      date: 'Pure Happiness ❤️',
      caption: 'Still makes me smile just as big as the second it happened.',
      palette: ['#f6d365', '#fda085', '#a18cd1'],
      zone: 'boardwalk'
    },
    {
      id: 'm4',
      image: 'photos/photo4.jpg',
      title: 'On Your Shoulder',
      date: 'My Safe Place',
      caption: 'No matter how long the day is, leaning next to you feels like peace.',
      palette: ['#5ee7df', '#b490ca', '#ff9a9e'],
      zone: 'boardwalk'
    },
    {
      id: 'm5',
      image: 'photos/photo5.jpg',
      title: 'Boat Ride Together',
      date: 'Floating With You',
      caption: 'Pink life jackets, calm waves, and the prettiest view right in front of the camera.',
      palette: ['#3a1c71', '#d76d77', '#ffaf7b'],
      zone: 'gallery'
    },
    {
      id: 'm6',
      image: 'photos/photo6.jpg',
      title: 'Us Being Goofy',
      date: 'Favorite Wink 😉',
      caption: 'Laughing with you and making silly faces is still my favorite hobby.',
      palette: ['#8ec5fc', '#e0c3fc', '#ff9a9e'],
      zone: 'gallery'
    },
    {
      id: 'm7',
      image: 'photos/photo7.jpg',
      title: 'Two Shadows',
      date: 'Side by Side',
      caption: 'Even in the quiet dark, my favorite silhouette is right next to yours.',
      palette: ['#ff9a9e', '#fecfef', '#845ec2'],
      zone: 'gallery'
    },
    {
      id: 'm8',
      image: 'photos/photo8.jpg',
      title: 'Always Holding Hands',
      date: 'Forever & Always 🖤',
      caption: 'No matter how fast time ticks on those watches, I always want to hold your hand through it. ❤️',
      palette: ['#fa709a', '#fee140', '#6c5ce7'],
      zone: 'gallery'
    }
  ]
};
