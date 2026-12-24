// Offline reel labelling from hashtags, caption words and emojis. No network, no AI.
// Each category: [strong hashtags (+3), weak hashtags (+1), caption words (+1), emojis (+1 for any)].
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const LISTS = {
    comedy_memes: ["funny comedy funnyreels funnyvideos funnymemes funnymeme comedyreels comedyvideos standupcomedy standup humor humour memesdaily memepage dankmemes indianmemes relatablememes funnyreel funnyvideo jokes darkhumor sarcasm desicomedy couplecomedy bakchodi viralmemes officememes corporatememes comedyreel indianmeme dailymemes hindimemes roast",
      "friends bestie memes meme",
      "comedian joke jokes humor humour meme memes roast bakchodi sarcasm sarcastic standup hasao hasi hasna lol", "😂🤣😆😹🤡😜"],
    relationships: ["couple couples couplegoals couplereels couplelove relationshipgoals relationshipmemes relationshipmeme breakup dating boyfriend girlfriend bf gf husbandwife situationship cutecouple couplesgoals couplevideos romanticcouple",
      "relationship relationships wedding shaadi bride groom marriage marriedlife romance romantic lovestory lovequotes longdistance crush heartbreak pyaar ishq marriagegoals",
      "couple couples boyfriend girlfriend bf gf relationship breakup crush dating situationship hubby pyaar ishq mohabbat rishta bae", "💕💗💖💘💑💞🥀"],
    friends_family: ["friendship friendshipgoals bestfriend bestfriends friendsforever dosti dost bhaichara mom mummy dad papa parents kids brother sister siblings fathersday indianfamily",
      "friends friend family",
      "friend friends bestie bff dost dosti yaar family mom mother dad father papa mummy parents brother sister kids daughter son", ""],
    food: ["food foodie foodporn foodreels foodvlog recipe recipes cooking foodblogger streetfood chai biryani dessert bakery healthyfood mealprep indianfood desifood restaurant cafe foodreview foodstagram pizza burger momos chaat dhaba streetfoodindia waffle waffles",
      "",
      "food recipe cook cooking eating delicious tasty biryani chai dessert cake pizza burger momos chaat dhaba restaurant cafe khana paneer bakery snack kitchen mithai", "🍕🍔🍟🍜🍣🍰🧁🍩🍪☕🍗🥘🍛🍲🥗"],
    travel_outdoors: ["travel traveling travelling travelreels travelgram wanderlust trip trek trekking hiking hike mountains mountain nature naturelovers beachvacation beachlife roadtrip explorer landscape himalayas ladakh manali goa bike bikelife bikeride royalenfield carlovers offroad camping waterfall himachal bikerlife motorcycle indianbikers traveldiaries solotravel paragliding",
      "beach adventure cars",
      "travel trip trek trekking hike hiking mountain mountains beachvacation adventure roadtrip bike camping nature waterfall goa manali ladakh vacation himalaya motorcycle", "🏖🏝🏔⛰🌄🌅🗺🏕🌊🏍"],
    fitness: ["gym fitness gymmotivation gymlife gymgirl workout workoutmotivation bodybuilding gains fitnessmotivation gymtok pushups yoga marathon diet health healthy protein",
      "running strongwoman",
      "gym workout fitness muscle gains protein yoga diet pushups", "💪🏋🏃🧘"],
    tech_ai: ["tech technology coding code programming programmer software softwareengineer softwareengineering coder webdev python javascript github opensource ai aitools chatgpt claude claudecode openai artificialintelligence machinelearning llm gemini cybersecurity nvidia gadgets iphone android linux dsa leetcode computerscience vibecoding claudeai aiagents programmerhumor softwaredeveloper codinglife aicoding techmemes technews anthropic codingmemes aiengineer",
      "engineer developer developers",
      "coding code programming developer software tech technology ai chatgpt gadget phone laptop python github llm", "💻🖥⌨🤖🧠👾🛠"],
    career_business: ["corporate corporatelife office officelife officereels job jobs jobsearch hiring internship placement placements career interview startup startupindia entrepreneur business marketing sales salary finance personalfinance stockmarket investing invest mba workfromhome msme governmentjobs govtjobs recruitment jobalert freshersjobs hiringnow worklife corporatemajdoor officehumor remotejobs remotework careeradvice techcareers",
      "colleagues offcampus",
      "office corporate job jobs hiring interview internship placement career boss salary business startup entrepreneur invest stocks marketing resume employee manager meeting deadline", "💼📈💰💸🏢📊"],
    education: ["college collegelife student students studentlife university exam exams study studying neet jee upsc ssc library hostel iit",
      "school btech teacher engineering",
      "college student students studying exam exams university teacher hostel lecture btech neet jee upsc assignment semester degree engineering", ""],
    music_dance: ["music song songs trendingsong trendingsongs trendingaudio trendingaudios dance dancer dancing singer singing cover guitar piano rap rapper hiphop punjabisongs punjabi kpop bts taehyung jungkook blackpink audio lyrics acousticcover guitarcover singingreel",
      "bgm sangeet",
      "song songs music dance dancing singer singing lyrics rap guitar album playlist remix kpop", "🎵🎶🎧🎤🎸🎹🥁🎼💃🕺"],
    movies_tv_anime: ["movie movies film films cinema netflix webseries series tvshow anime manga marvel mcu avengers spiderman onepiece bollywood hollywood hotstar trailer moviereview movierecap ironman captainamerica xmen doomsday avengersdoomsday spidermanbrandnewday marvelstudios moviescenes indiancinema disney pixar bollywoodmovies hindimovies indianwebseries",
      "",
      "movie movies film trailer netflix series anime marvel avengers spiderman bollywood hollywood webseries cinema hotstar mcu thor batman joker", "🎬🎥📺🍿🎭🦸🕷🦇"],
    sports: ["sports sport cricket ipl viratkohli rohitsharma msdhoni football soccer ronaldo messi nba basketball tennis f1 badminton kabaddi worldcup t20 premierleague rcb",
      "",
      "cricket football soccer ipl kohli dhoni nba tennis kabaddi t20 batting bowling wicket ronaldo messi", "⚽🏏🏀🏈🎾🏆🥊🏸"],
    fashion_beauty: ["fashion fashionblogger style ootd outfit outfitinspo makeup skincare beauty hair hairstyle grwm glowup lipstick saree sareelove jewelry sneakers thrift lookbook vogue vogueworld styling",
      "",
      "fashion outfit makeup skincare beauty saree ootd grwm lipstick dress thrift", "👗👠👜💄💅💋🧴"],
    pets_animals: ["dog dogs dogsofinstagram dogsofinsta puppy puppies cat cats catsofinstagram catlover pet pets animals animal goldenretriever dogreels birds birdlovers horse wildlife doglovers funnydog doglover",
      "",
      "dog dogs puppy cat cats kitten pet pets animal animals horse bird", "🐶🐱🐕🐈🐾🐩🐰"],
    news_politics: ["news breakingnews newsupdate politics political bjp congress narendramodi pmmodi protest government govt election rahulgandhi parliament policy crime police currentaffairs indianpolitics indianews",
      "",
      "news politics political election government minister protest police crime breaking parliament vote scam justice", "🚨📰🗞🏛🗳"],
    art_creative: ["art artist artwork digitalartist drawing painting sketch sketching illustration animator editing videoedit photography photographer graphicdesign design naturephotography",
      "cartoon cartoons digitalart animation aivideo aiart aigenerated",
      "art artist drawing painting sketch animation cartoon illustration photography cinematic", "🎨🖌🖼"],
    motivation_spiritual: ["motivation motivational motivationalquotes mindset selfimprovement discipline grind hustle poetry poem shayari shayri spiritual mahadev bholenath harharmahadev shiv jaishreeram krishna radhekrishna navratri diwali holi festival ganesh durga temple prayer bhakti bhajan kirtan aarti bhajans dashera dussehra ramayan",
      "quote quotes success inspiration",
      "motivation motivational quote quotes mindset grind discipline success inspiration inspire shayari poetry poem mahadev bholenath prayer temple navratri diwali holi festival blessed", "🙏🕉🔱🛕🪔"],
    gaming: ["gaming gamer gamers gta gta6 valorant bgmi pubg minecraft freefire esports gameplay gamingreels",
      "",
      "gaming gamer gamers gta valorant bgmi pubg minecraft freefire esports gameplay", "🎮🕹"],
  };
  const strong = new Map(), weak = new Map(), word = new Map(), emoji = [];
  const put = (map, s, id) => { for (const w of s.split(' ')) if (w) map.set(w, [...(map.get(w) || []), id]); };
  for (const [id, [s, w, k, e]] of Object.entries(LISTS)) { put(strong, s, id); put(weak, w, id); put(word, k, id); if (e) emoji.push([id, new RegExp(`[${e}]`, 'u')]); }
  const NOISE = /^(fyp|foryou|viral(?!memes)|explore|trending(?!song|audio)|reel|insta|follow|like|share|comment|relatable|video|post|content|creator|love$|life$|india$|new$|a?ctive)/;
  const noise = t => NOISE.test(t);

  function classify({ caption = '', tags = [] }) {
    const score = {}, add = (ids, n) => { for (const id of ids || []) score[id] = (score[id] || 0) + n; };
    for (const t of new Set(tags)) if (strong.has(t)) add(strong.get(t), 3); else if (weak.has(t)) add(weak.get(t), 1);
    const plain = caption.toLowerCase().replace(/https?:\S+|[#@][\p{L}\p{N}\p{M}_.]+/gu, ' ');
    for (const w of new Set(plain.match(/[\p{L}\p{M}]+/gu) || [])) add(word.get(w), 1);
    for (const [id, re] of emoji) if (re.test(caption)) add([id], 1);
    const [a, b] = Object.entries(score).sort((x, y) => y[1] - x[1]);
    return a && a[1] >= 2 && (!b || a[1] > b[1]) ? a[0] : null;
  }
  W.reeltypes = { classify, noise, ids: Object.keys(LISTS) };
})(typeof window === 'undefined' ? globalThis : window);
