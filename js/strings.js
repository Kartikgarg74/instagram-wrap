// All user-facing text lives here.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  W.str = {
    types: { comedy_memes: 'Comedy & memes', relationships: 'Relationships', friends_family: 'Friends & family', food: 'Food', travel_outdoors: 'Travel & outdoors', fitness: 'Fitness', tech_ai: 'Tech & AI', career_business: 'Work & business', education: 'Student life', music_dance: 'Music & dance', movies_tv_anime: 'Movies & TV', sports: 'Sports', fashion_beauty: 'Fashion & beauty', pets_animals: 'Animals', news_politics: 'News', art_creative: 'Art & design', motivation_spiritual: 'Motivation & faith', gaming: 'Gaming' },
    personas: {
      rocky: ['The Rocky', 'You answer fast. You give as much as you get. Good friend. Good, good, good.'],
      night: ['The Night Watch', 'Others sleep. You scroll. Somebody must watch, question?'],
      engineer: ['The Engineer', 'You keep things running, day after day. Streak does not break. You fix.'],
      teacher: ['The Science Teacher', 'You use many words. You explain. Then you explain again, with examples.'],
      director: ['The Mission Director', 'You start the conversations. Without you, nobody launches.'],
      beetle: ['The Beetle', 'Small, fast, full of cargo. Why type when a reel can say it?'],
      collector: ['The Sample Collector', 'You save everything. You watch it again later, question?'],
      astrophage: ['The Astrophage', 'So much energy. You are everywhere at once. Scientists are worried.'],
      lone: ['The Lone Astronaut', 'Big universe, small crew. You only need a few good humans.'],
      taumoeba: ['The Taumoeba', 'You consume. Like, like, like. Nothing escapes you.'],
    },
    facts: { reply: 'typical reply', balance: 'of the talking is you', streak: 'day best streak', night: 'active midnight to 5', perDay: 'actions a day', topChat: 'is one chat', wordsPer: 'words per text', texts: 'texts sent', starts: 'of chats started by you', reelsSent: 'reels sent', saves: 'posts saved', likes: 'posts liked' },
    errors: {
      NO_EXPORT: 'I could not find Instagram data there. Choose the unzipped export folder (the one that contains "your_instagram_activity"), or the ZIP itself.',
      HTML_EXPORT: 'This export is in HTML format. Ask Instagram for a new one and pick JSON as the format.',
      NO_ACTIVITY: 'The export opened, but it has no messages, likes or saves in it.',
      UNREADABLE: 'The export files could not be read. Unzip a fresh copy, then choose the folder.',
      BAD_ZIP: 'This ZIP could not be read. Unzip it first, then choose the folder.',
      ZIP64: 'This ZIP is too large to read directly. Unzip it first, then choose the folder.',
      OLD_BROWSER: 'This browser is too old to open ZIP files. Update it, or unzip the export and choose the folder.',
      OTHER: 'Something went wrong while reading the export. Try the unzipped folder, or reload the page.',
    },
  };
})(typeof window === 'undefined' ? globalThis : window);
