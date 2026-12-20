/*
 * K.O — all site content lives here.
 * Add a release = add one object to `releases`. Set `featured: true` to show it in OUT NOW.
 * `links` holds exact per-platform links (spotify, applemusic, beatport, soundcloud, deezer, youtube).
 * A platform without an exact link opens that platform's search for the track, never another platform.
 * The daily sync (auto-releases.js) fills in exact links and hi-res covers it finds.
 */
window.KO = {
  artist: 'K.O',
  // from the press kit (KO PRESS 2027)
  bio: 'K.O is an Israeli artist and producer shaping a sound at the intersection of Indie Dance, House, Tech House and Deep Minimal Tech. Driven by groove and instinct, his music moves freely between genres, balancing raw dancefloor energy with depth, character and an ever-evolving sonic identity.',
  bioMore: 'Two edits released through Maccabi House have each passed 100,000 plays on SoundCloud, and Lights Out came out on AYYBO\u2019s GDB label, with new music also connected to Terms & Conditions.',
  played: ['Make Sense', 'Rumors', 'URSUL', 'Maccabi House', 'Adloyada', 'Infected Festival', 'Mirage Paris', 'Druzbha Festival', 'ZORKA', 'Terms & Conditions'],
  support: ['Jamie Jones', 'Alok', 'Carlita', 'Dennis Cruz', 'Adam Ten', 'Mita Gami', 'AYYBO', 'Bhaskar', 'Rafael'],
  email: 'K.O@sako-mgmt.com',
  booking: 'Clubs / Festivals / Private events / Worldwide',
  pressKit: 'assets/media/ko-press-kit.pdf',

  // Live clips. `id` names the files in assets/media/video: <id>-loop.mp4/.webm (silent preview),
  // <id>.mp4 (opens with sound in the viewer) and <id>.webp (poster).
  clips: [
    { id: 'makesense',   title: 'Make Sense',          note: 'Festival / B2B Broken Hill' },
    { id: 'merida',      title: 'Terms & Conditions',  note: 'Mérida / Mexico' },
    { id: 'zorka',       title: 'ZORKA',               note: 'Russia' },
    { id: 'lovers',      title: 'Lovers',              note: 'Festival' },
    { id: 'makesense-2', title: 'Make Sense',          note: 'Main stage' },
    { id: 'merida-2',    title: 'Terms & Conditions',  note: 'Mexico debut' },
    { id: 'festival',    title: 'Festival',            note: 'Live' }
  ],

  // Live: selected shows. `url` opens the Instagram post, `image` follows the cursor on hover.
  live: [
    { title: 'Make Sense', note: 'Festival / B2B Broken Hill', image: 'assets/media/photos/live-makesense.webp',
      url: 'https://www.instagram.com/p/DaGFuL1iKav/' },
    { title: 'Mérida, Yucatán', note: 'Mexico debut / Terms & Conditions', image: 'assets/media/photos/live-merida.webp',
      url: 'https://www.instagram.com/p/Dew2TCWiMKP/' },
    { title: 'San Luis Potosí', note: 'Mexico / Club Toxic', image: 'assets/media/photos/live-toxic.webp',
      url: 'https://www.instagram.com/p/DfFrvE5AYyA/' },
    { title: 'ZORKA', note: 'Russia', image: 'assets/media/video/zorka.webp' },
    { title: 'K.O & Friends', note: 'Round 2', image: 'assets/media/photos/live-crowd.webp',
      url: 'https://www.instagram.com/p/Dbql4xbCFjc/' }
  ],

  // the strip of photos you drag sideways (all from the press folder)
  gallery: [['g-01', 854, 1280], ['g-02', 1400, 933], ['g-03', 933, 1400], ['g-04', 935, 1400], ['g-05', 933, 1400], ['g-06', 933, 1400], ['g-07', 1179, 786], ['g-08', 933, 1400], ['g-09', 854, 1280], ['g-10', 933, 1400]], // [file, width, height]

  // K.O & Friends: his own night. The next round drives the countdown on the home page and on /friends/.
  // Details of the next round come from its ticket page (go-out).
  friends: {
    about: "K.O's own night. Friends on the decks, the crowd right up against the booth and a disco ball overhead.",
    image: 'assets/media/photos/live-crowd.webp', // TODO: swap for a real K.O & Friends photo
    next: { round: 3, date: '2027-01-01', time: '23:59', venue: 'Room 48', address: 'King George 48, Tel Aviv',
      lineup: ['Bonafique', 'K.O', 'Assaf Michael', 'Galina', 'Michael B2B Verso'],
      tickets: 'https://www.go-out.co/event/1797506468894?ref=a33gi9i10a' },
    past: [
      { round: 1 },
      { round: 2, url: 'https://www.instagram.com/p/Dbql4xbCFjc/' }
    ]
  },

  platforms: [
    { id: 'spotify',    name: 'Spotify',     url: 'https://open.spotify.com/artist/4dalkrTraIcooInb3IR0Di' },
    { id: 'applemusic', name: 'Apple Music', url: 'https://music.apple.com/il/artist/ko/1524847482' },
    { id: 'beatport',   name: 'Beatport',    url: 'https://www.beatport.com/artist/ko-il/1085079' },
    { id: 'soundcloud', name: 'SoundCloud',  url: 'https://on.soundcloud.com/sedm5H5yJz75iUqP8' },
    { id: 'youtube',    name: 'YouTube',     url: 'https://www.youtube.com/@k.o4music' },
    { id: 'deezer',     name: 'Deezer',      url: 'https://www.deezer.com/en/artist/185522127' },
    { id: 'instagram',  name: 'Instagram',   url: 'https://www.instagram.com/k.omusic' },
    { id: 'facebook',   name: 'Facebook',    url: 'https://www.facebook.com/share/1C5k2kMW2U/' }
  ],

  releases: [
    // links and artwork for 24H come from the daily sync
    { title: '24H', artists: 'K.O', year: 2026, featured: true },
    // exact Spotify links and artwork confirmed against K.O (IL), artist 4dalkrTraIcooInb3IR0Di
    { title: 'Lights Out', artists: 'K.O', label: 'GDB Records', year: 2026, featured: true,
      cover: 'https://i.scdn.co/image/ab67616d0000b273ee6e72024db07a910b28a665',
      links: { spotify: 'https://open.spotify.com/album/5Q93GMp7C87gLPbFMtOuWx' } },
    // a remix of Parcels' "Overnight", released on SoundCloud
    { title: 'Overnight', subtitle: 'Broken Hill & K.O Remix', artists: 'Parcels', year: 2026, featured: true, latest: true,
      cover: 'assets/media/covers/overnight.webp', search: 'Parcels Overnight Broken Hill K.O Remix',
      links: { soundcloud: 'https://soundcloud.com/komusic12323/parcels-overnight-broken-1' } },
    // edits of other artists' tracks (cover art comes from SoundCloud via the inbox)
    { title: 'Dont Push It', subtitle: 'Jackie & K.O Maccabi Edit', artists: 'Leon Haywood', year: 2025, featured: true, latest: true,
      cover: null, search: 'Leon Haywood Dont Push It Jackie K.O Maccabi Edit',
      links: { soundcloud: 'https://soundcloud.com/maccabihouse/dont-push-it-edit' } },
    { title: 'Keep Moving', subtitle: 'K.O Maccabi Edit', artists: 'Jungle', latest: true,
      cover: null, search: 'Jungle Keep Moving K.O Maccabi Edit',
      links: { soundcloud: 'https://soundcloud.com/maccabihouse/jkeep-moving-ko-edit' } },
    { title: 'Cloud Nine', subtitle: 'K.O Edit', artists: 'The Temptations', latest: true,
      cover: null, search: 'The Temptations Cloud Nine K.O Edit',
      links: { soundcloud: 'https://soundcloud.com/ursulrecords/the-temptations-cloud-nine-k-o' } },
    { title: 'Stop Drop', artists: 'K.O', latest: true,
      cover: null, links: { spotify: 'https://open.spotify.com/track/1D0F248C7WGb94iys3WxpN' } },
    { title: 'Dance Floor', subtitle: 'From Lights Out', artists: 'K.O', latest: true,
      cover: 'https://i.scdn.co/image/ab67616d0000b273ee6e72024db07a910b28a665',
      links: { spotify: 'https://open.spotify.com/track/1aGrGPV8CacgonRYimPCfo' } },
    { title: 'Just Grooving', subtitle: 'EP', artists: 'K.O', year: 2025, latest: true,
      cover: 'https://i.scdn.co/image/ab67616d0000b273ec80d9a2a6a9de9b752e8d68',
      links: { spotify: 'https://open.spotify.com/album/4bHibxvu12VuGvvJ4vMrtF' } },
    { title: 'Acid Master', artists: 'K.O', year: 2022, latest: true,
      cover: 'https://i.scdn.co/image/ab67616d0000b273d6800d4f28843d731c67a0b5',
      links: { spotify: 'https://open.spotify.com/album/6FkKRMI5VK2SxKa9c6jxJg' } }
  ],

  // Paste any Spotify / SoundCloud link here. The daily sync looks up its name and artwork
  // and attaches it to the matching release (or adds it as a new release / mix).
  inbox: [
    'https://on.soundcloud.com/f9I0vmwxWtuxg1NNzH',
    'https://on.soundcloud.com/4NZFlLxU3xKHwNaun3',
    'https://on.soundcloud.com/prGqVVvGdZ1mnEXzts',
    'https://on.soundcloud.com/Qy4JNaEx58UAHiiUIF',
    'https://open.spotify.com/album/5Q93GMp7C87gLPbFMtOuWx',
    'https://open.spotify.com/album/4bHibxvu12VuGvvJ4vMrtF',
    'https://open.spotify.com/track/1D0F248C7WGb94iys3WxpN'
  ],

  mixes: [
    { title: 'Maccabi Podcast', by: 'By K.O', image: 'assets/media/covers/maccabi-podcast.webp',
      url: 'https://soundcloud.com/search?q=Maccabi%20Podcast%20K.O' } // the sync swaps in the episode link
  ],

  // The 3D cube in the hero: faces 1-4 are the sides, 5 top, 6 bottom.
  // `clip` is an id from `clips` above (plays its silent loop; tapping opens the full clip).
  cube: [
    { clip: 'makesense' },
    { clip: 'merida' },
    { clip: 'zorka' },
    { clip: 'lovers' },
    { logo: true },
    { image: 'assets/media/photos/sq-ko.webp', full: 'assets/media/photos/g-01.webp' }
  ]
};
