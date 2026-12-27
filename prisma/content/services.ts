/**
 * Starting content for "Our Services", grouped exactly as in section 5 of the
 * client brief. Amharic and Afaan Oromoo need a native-speaker review
 * (see docs/translation-review.md). No prices, client names or numbers here.
 */
export type Loc = "en" | "am" | "om";
export type Localized<T> = Record<Loc, T>;

export interface CategoryContent {
  slug: string;
  order: number;
  /** Title and short description. */
  text: Localized<[title: string, description: string]>;
  /** Questions shown on every service page of this category. */
  faqs: Localized<Array<[question: string, answer: string]>>;
}

export interface ServiceContent {
  slug: string;
  category: string;
  featured?: boolean;
  text: Localized<
    [title: string, summary: string, detail: string, inclusions: string[]]
  >;
}

export const SERVICE_CATEGORIES: CategoryContent[] = [
  {
    slug: "orthodox-weddings",
    order: 1,
    text: {
      en: [
        "Orthodox Weddings",
        "Full-service planning for Teklil ceremonies, Melsi gatherings, and wedding receptions.",
      ],
      am: ["የኦርቶዶክስ ሠርጎች", "ለተክሊል ሥርዓት፣ ለመልስ እና ለሠርግ ግብዣ የተሟላ የዝግጅት አገልግሎት።"],
      om: [
        "Cidha Ortodoksii",
        "Qophii guutuu sirna Tekliil, Melsii fi affeerraa cidhaatiif.",
      ],
    },
    faqs: {
      en: [
        [
          "Who decides how the church ceremony is held?",
          "Your parish and its clergy. We follow their guidance and organise everything around it.",
        ],
        [
          "Can we choose only some of the wedding services?",
          "Yes. You can ask for full planning or only the parts you need, such as the church day or the reception.",
        ],
      ],
      am: [
        [
          "የቤተክርስቲያኑ ሥርዓት እንዴት እንደሚከናወን የሚወስነው ማን ነው?",
          "አጥቢያችሁ እና ካህናቱ ናቸው። እኛ መመሪያቸውን ተከትለን ሌላውን ዝግጅት እናስተባብራለን።",
        ],
        [
          "ከሠርግ አገልግሎቶች የተወሰኑትን ብቻ መምረጥ እንችላለን?",
          "አዎ። ሙሉ ዝግጅቱን ወይም የሚያስፈልጋችሁን ክፍል ብቻ፣ ለምሳሌ የቤተክርስቲያኑን ቀን ወይም ግብዣውን፣ መምረጥ ትችላላችሁ።",
        ],
      ],
      om: [
        [
          "Sirni mana kiristaanaa akkamitti akka raawwatamu eenyutu murteessa?",
          "Mana kiristaanaa keessanii fi luboota isaati. Nuti qajeelfama isaanii hordofnee qophii biraa qindeessina.",
        ],
        [
          "Tajaajiloota cidhaa keessaa muraasa qofa filachuu dandeenyaa?",
          "Eeyyee. Qophii guutuu yookaan kutaa isin barbaachisu qofa, fakkeenyaaf guyyaa mana kiristaanaa yookaan affeerraa, filachuu dandeessu.",
        ],
      ],
    },
  },
  {
    slug: "religious-celebrations",
    order: 2,
    text: {
      en: [
        "Religious Celebrations",
        "Careful planning for christenings, saints' days, religious anniversaries and other celebrations of faith.",
      ],
      am: [
        "ሃይማኖታዊ በዓላት",
        "ለክርስትና፣ ለቅዱሳን በዓላት፣ ለሃይማኖታዊ መታሰቢያዎች እና ለሌሎች የእምነት በዓላት በጥንቃቄ የሚደረግ ዝግጅት።",
      ],
      om: [
        "Ayyaanota Amantii",
        "Qophii of-eeggannoo kiristinnaa, guyyaa qulqullootaa, yaadannoo amantii fi ayyaanota amantii biroo.",
      ],
    },
    faqs: {
      en: [
        [
          "Do you speak with our church?",
          "Yes, with your permission. We agree on times and practical needs with the parish and leave all religious matters to the clergy.",
        ],
      ],
      am: [
        [
          "ከቤተክርስቲያናችን ጋር ትነጋገራላችሁ?",
          "አዎ፣ በእናንተ ፈቃድ። ስለ ሰዓት እና ስለ ተግባራዊ ጉዳዮች ከአጥቢያው ጋር እንስማማለን፤ ሃይማኖታዊ ጉዳዮችን ሁሉ ለካህናቱ እንተዋለን።",
        ],
      ],
      om: [
        [
          "Mana kiristaanaa keenya waliin ni haasoftuu?",
          "Eeyyee, hayyama keessaniin. Yeroo fi waan barbaachisu irratti mana kiristaanaa waliin walii galla; dhimma amantii hunda lubootaaf dhiisna.",
        ],
      ],
    },
  },
  {
    slug: "family-private-events",
    order: 3,
    text: {
      en: [
        "Family and Private Events",
        "Warm, well-organised birthdays, graduations, engagements and family gatherings.",
      ],
      am: [
        "የቤተሰብ እና የግል ዝግጅቶች",
        "በሚገባ የተደራጁ የልደት፣ የምረቃ፣ የእጮኝነት እና የቤተሰብ ዝግጅቶች።",
      ],
      om: [
        "Qophii Maatii fi Dhuunfaa",
        "Guyyaa dhalootaa, eebba, kaadhimummaa fi walga'ii maatii haala gaariin qindaa'e.",
      ],
    },
    faqs: {
      en: [
        [
          "Do you help with small gatherings at home?",
          "Yes. Tell us the number of guests and the place, and we will suggest a plan that fits.",
        ],
      ],
      am: [
        [
          "በቤት ውስጥ ለሚደረጉ ትንንሽ ዝግጅቶች ትረዳላችሁ?",
          "አዎ። የእንግዶችን ብዛት እና ቦታውን ንገሩን፤ የሚስማማ እቅድ እናቀርብላችኋለን።",
        ],
      ],
      om: [
        [
          "Qophii xixiqqoo mana keessaatiif ni gargaartuu?",
          "Eeyyee. Baay'ina keessummootaa fi bakka nutti himaa; karoora isiniif ta'u ni dhiyeessina.",
        ],
      ],
    },
  },
  {
    slug: "orthodox-institutional-events",
    order: 4,
    text: {
      en: [
        "Orthodox and Institutional Events",
        "Orderly planning for church anniversaries, conferences, spiritual gatherings and institutional celebrations.",
      ],
      am: [
        "የኦርቶዶክስ እና የተቋማት ዝግጅቶች",
        "ለቤተክርስቲያን ምሥረታ በዓላት፣ ለጉባኤዎች፣ ለመንፈሳዊ ስብሰባዎች እና ለተቋማት በዓላት የተደራጀ ዝግጅት።",
      ],
      om: [
        "Qophii Ortodoksii fi Dhaabbilee",
        "Qophii qindaa'aa ayyaana hundeeffama mana kiristaanaa, konfaransii, walga'ii hafuuraa fi ayyaana dhaabbileetiif.",
      ],
    },
    faqs: {
      en: [
        [
          "Can you work with our committee and volunteers?",
          "Yes. We agree on one contact person and give every helper a clear task and time.",
        ],
      ],
      am: [
        [
          "ከኮሚቴያችን እና ከበጎ ፈቃደኞቻችን ጋር መሥራት ትችላላችሁ?",
          "አዎ። አንድ ተጠሪ እንወስናለን፤ ለእያንዳንዱ አጋዥም ግልጽ ሥራ እና ሰዓት እንሰጣለን።",
        ],
      ],
      om: [
        [
          "Koree fi tola ooltota keenya waliin hojjechuu dandeessuu?",
          "Eeyyee. Nama qunnamtii tokko murteessinee, gargaaraa hundaaf hojii fi yeroo ifa ta'e kennina.",
        ],
      ],
    },
  },
  {
    slug: "event-production-coordination",
    order: 5,
    text: {
      en: [
        "Event Production and Coordination",
        "Concept, stage, sound, lighting and on-site supervision, managed as one plan.",
      ],
      am: [
        "የዝግጅት ምርት እና አስተባባሪነት",
        "ንድፍ፣ መድረክ፣ ድምፅ፣ መብራት እና የቦታ ላይ ክትትል በአንድ እቅድ።",
      ],
      om: [
        "Oomishaa fi Qindoomina Qophii",
        "Yaada saxaxaa, waltajjii, sagalee, ibsaa fi hordoffii bakka qophii karoora tokkoon.",
      ],
    },
    faqs: {
      en: [
        [
          "Do you visit the venue before the event?",
          "Yes. We check access, power, sound and seating at the venue before we finish the technical plan.",
        ],
      ],
      am: [
        [
          "ከዝግጅቱ በፊት ቦታውን ታያላችሁ?",
          "አዎ። የቴክኒክ እቅዱን ከማጠናቀቃችን በፊት መግቢያውን፣ የኤሌክትሪክ ኃይሉን፣ ድምፁን እና መቀመጫውን በቦታው እንፈትሻለን።",
        ],
      ],
      om: [
        [
          "Qophiin dura bakka sana ni ilaaltuu?",
          "Eeyyee. Karoora teeknikaa xumuruun dura karaa seensaa, humna ibsaa, sagalee fi teessoo bakka sanatti ni mirkaneessina.",
        ],
      ],
    },
  },
];

/** The four working steps shown on every service page. */
export const PROCESS_STEPS: Localized<Array<[string, string]>> = {
  en: [
    [
      "Consultation",
      "We listen to your plans, dates, traditions and priorities.",
    ],
    ["Proposal", "You receive a clear scope of work to review and agree on."],
    [
      "Preparation",
      "We coordinate people, places and suppliers and keep you informed.",
    ],
    ["The day", "Our team follows the programme so that you can be present."],
  ],
  am: [
    ["ምክክር", "እቅዳችሁን፣ ቀኖቹን፣ ባህላችሁን እና ቅድሚያ የምትሰጧቸውን ነገሮች እናዳምጣለን።"],
    ["የሥራ ሐሳብ", "የምትገመግሙት እና የምትስማሙበት ግልጽ የሥራ ዝርዝር ይቀርብላችኋል።"],
    ["ዝግጅት", "ሰዎችን፣ ቦታዎችን እና አቅራቢዎችን እናስተባብራለን፤ ሂደቱንም እናሳውቃችኋለን።"],
    ["የዝግጅቱ ቀን", "እናንተ በዓሉን እንድትካፈሉ ቡድናችን መርሐ ግብሩን ይከታተላል።"],
  ],
  om: [
    ["Marii", "Karoora, guyyaa, aadaa fi waan isin dursitan ni dhaggeeffanna."],
    [
      "Yaada hojii",
      "Tarreeffama hojii ifa ta'e kan ilaaltanii irratti waliigaltan ni argattu.",
    ],
    [
      "Qophii",
      "Namoota, bakkaa fi dhiyeessitoota ni qindeessina; adeemsas isin beeksifna.",
    ],
    [
      "Guyyaa qophii",
      "Isin akka ayyaaneffattaniif gareen keenya sagantaa ni hordofa.",
    ],
  ],
};

export const COMMON_FAQS: Localized<Array<[string, string]>> = {
  en: [
    [
      "How early should we contact you?",
      "As soon as you start to think about a date. Early contact gives more choice of venues and suppliers.",
    ],
    [
      "How is the cost decided?",
      "It depends on the scope, the place and the number of guests. We prepare a proposal after the first consultation.",
    ],
  ],
  am: [
    [
      "ምን ያህል ቀደም ብለን ማነጋገር አለብን?",
      "ስለ ቀኑ ማሰብ እንደጀመራችሁ። ቀደም ብሎ መገናኘት የቦታ እና የአቅራቢዎችን ምርጫ ያሰፋል።",
    ],
    [
      "ዋጋው እንዴት ይወሰናል?",
      "በሥራው ስፋት፣ በቦታው እና በእንግዶች ብዛት ይወሰናል። ከመጀመሪያው ምክክር በኋላ የሥራ ሐሳብ እናዘጋጃለን።",
    ],
  ],
  om: [
    [
      "Yeroo hammam dursinee isin qunnamuu qabna?",
      "Akkuma waa'ee guyyaa yaaduu jalqabdaniin. Dursanii qunnamuun filannoo bakkaa fi dhiyeessitootaa bal'isa.",
    ],
    [
      "Gatiin akkamitti murtaa'a?",
      "Bal'ina hojii, bakkaa fi baay'ina keessummootaa irratti hundaa'a. Marii jalqabaa booda yaada hojii ni qopheessina.",
    ],
  ],
};

export const INQUIRY_LABEL: Localized<string> = {
  en: "Request a Consultation",
  am: "ምክክር ይጠይቁ",
  om: "Marii Gaafadhu",
};

export const SERVICES: ServiceContent[] = [
  // 5.1 Orthodox weddings
  {
    slug: "full-orthodox-wedding-planning",
    category: "orthodox-weddings",
    featured: true,
    text: {
      en: [
        "Full Orthodox Wedding Planning (Teklil & Melsi)",
        "One team for the church ceremony, the reception and the Melsi, from the first meeting to the last guest.",
        "We bring the whole wedding into one plan. The church ceremony stays at the centre, and the reception, the family programme and the Melsi are arranged around it.",
        [
          "A shared plan with dates and tasks",
          "Coordination with your parish and clergy",
          "Reception and Melsi planning",
          "Coordination of suppliers and guests",
        ],
      ],
      am: [
        "ሙሉ የኦርቶዶክስ ሠርግ ዝግጅት (ተክሊል እና መልስ)",
        "ከመጀመሪያው ስብሰባ እስከ መጨረሻው እንግዳ ድረስ ለቤተክርስቲያን ሥርዓቱ፣ ለግብዣው እና ለመልሱ አንድ ቡድን።",
        "ሠርጉን በሙሉ በአንድ እቅድ እናዘጋጃለን። የቤተክርስቲያኑ ሥርዓት ማዕከል ሆኖ፣ ግብዣው፣ የቤተሰብ መርሐ ግብሩ እና መልሱ በዙሪያው ይደራጃሉ።",
        [
          "ቀኖችን እና ሥራዎችን የያዘ የጋራ እቅድ",
          "ከአጥቢያችሁ እና ከካህናቱ ጋር ማስተባበር",
          "የግብዣ እና የመልስ ዝግጅት",
          "የአቅራቢዎች እና የእንግዶች ማስተባበር",
        ],
      ],
      om: [
        "Qophii Guutuu Cidha Ortodoksii (Tekliil fi Melsii)",
        "Walga'ii jalqabaa hanga keessummaa dhumaatti sirna mana kiristaanaa, affeerraa fi Melsiif garee tokko.",
        "Cidha guutuu karoora tokkoon qopheessina. Sirni mana kiristaanaa wiirtuu ta'ee, affeerraan, sagantaan maatii fi Melsiin naannoo isaatti qindaa'u.",
        [
          "Karoora waliinii guyyaa fi hojii qabu",
          "Mana kiristaanaa fi luboota waliin qindeessuu",
          "Qophii affeerraa fi Melsii",
          "Qindoomina dhiyeessitootaa fi keessummootaa",
        ],
      ],
    },
  },
  {
    slug: "pre-wedding-consultation",
    category: "orthodox-weddings",
    text: {
      en: [
        "Wedding Planning and Pre-Wedding Consultation",
        "A clear start: what must be decided, in which order, and by whom.",
        "In the consultation we talk about your church, your families, your guests and your budget. You leave with an ordered list of decisions and the next steps.",
        [
          "Planning meeting in person or online",
          "List of decisions in the right order",
          "Budget outline based on your priorities",
          "Written summary of the next steps",
        ],
      ],
      am: [
        "የሠርግ እቅድ እና የቅድመ ሠርግ ምክክር",
        "ግልጽ ጅማሬ፦ ምን መወሰን እንዳለበት፣ በምን ቅደም ተከተል እና በማን።",
        "በምክክሩ ስለ ቤተክርስቲያናችሁ፣ ስለ ቤተሰቦቻችሁ፣ ስለ እንግዶቻችሁ እና ስለ በጀታችሁ እንነጋገራለን። በቅደም ተከተል የተዘረዘሩ ውሳኔዎችን እና ቀጣይ እርምጃዎችን ይዛችሁ ትወጣላችሁ።",
        [
          "በአካል ወይም በበይነመረብ የእቅድ ስብሰባ",
          "በትክክለኛ ቅደም ተከተል የውሳኔዎች ዝርዝር",
          "በቅድሚያ ፍላጎታችሁ ላይ የተመሠረተ የበጀት ረቂቅ",
          "የቀጣይ እርምጃዎች የጽሑፍ ማጠቃለያ",
        ],
      ],
      om: [
        "Karoora Cidhaa fi Marii Cidha Duraa",
        "Jalqaba ifa ta'e: maal murteessuu akka qabdan, tartiiba akkamiin, fi eenyuun.",
        "Marii irratti waa'ee mana kiristaanaa, maatii, keessummootaa fi baajata keessanii ni haasofna. Tarree murtiiwwanii fi tarkaanfii itti aanu qabattanii deemtu.",
        [
          "Walga'ii karooraa qaamaan yookaan toora interneetiin",
          "Tarree murtiiwwanii tartiiba sirriin",
          "Wixinee baajataa waan dursitan irratti hundaa'e",
          "Cuunfaa barreeffamaa tarkaanfii itti aanuu",
        ],
      ],
    },
  },
  {
    slug: "church-ceremony-coordination",
    category: "orthodox-weddings",
    text: {
      en: [
        "Church Ceremony Coordination and Clergy Liaison",
        "Practical preparation of the church day, agreed with your parish.",
        "The clergy lead the ceremony. We arrange the practical side with them: arrival, places, timing, and guidance for families, photographers and guests inside the church.",
        [
          "Meetings and calls with the parish",
          "Arrival and seating plan",
          "Guidance for guests and photographers, as agreed with the church",
          "Transport timing between church and reception",
        ],
      ],
      am: [
        "የቤተክርስቲያን ሥርዓት ማስተባበር እና ከካህናት ጋር መገናኘት",
        "ከአጥቢያችሁ ጋር በመስማማት የቤተክርስቲያኑን ቀን ተግባራዊ ዝግጅት ማደራጀት።",
        "ሥርዓቱን የሚመሩት ካህናቱ ናቸው። እኛ ተግባራዊውን ክፍል ከእነርሱ ጋር እናዘጋጃለን፦ አደራረስ፣ ቦታ፣ ሰዓት እንዲሁም በቤተክርስቲያን ውስጥ ለቤተሰብ፣ ለፎቶ አንሺዎች እና ለእንግዶች የሚሰጥ መመሪያ።",
        [
          "ከአጥቢያው ጋር ስብሰባ እና ግንኙነት",
          "የአደራረስ እና የመቀመጫ እቅድ",
          "ከቤተክርስቲያኑ ጋር በተስማማነው መሠረት ለእንግዶች እና ለፎቶ አንሺዎች መመሪያ",
          "ከቤተክርስቲያን ወደ ግብዣው የመጓጓዣ ሰዓት",
        ],
      ],
      om: [
        "Qindoomina Sirna Mana Kiristaanaa fi Qunnamtii Lubootaa",
        "Qophii hojii guyyaa mana kiristaanaa, mana kiristaanaa keessan waliin waliigaluun.",
        "Sirna kan gaggeessan luboota. Nuti gama hojii isaan waliin qopheessina: dhufaatii, bakka, yeroo, akkasumas qajeelfama maatii, suura kaastotaa fi keessummootaaf mana kiristaanaa keessatti.",
        [
          "Walga'ii fi qunnamtii mana kiristaanaa waliin",
          "Karoora dhufaatii fi teessoo",
          "Qajeelfama keessummootaa fi suura kaastotaaf akka mana kiristaanaa waliin waliigalametti",
          "Yeroo geejjibaa mana kiristaanaa fi affeerraa gidduutti",
        ],
      ],
    },
  },
  {
    slug: "traditional-programme-development",
    category: "orthodox-weddings",
    text: {
      en: [
        "Traditional Wedding Programme Development",
        "A programme that follows your family's customs and gives each part enough time.",
        "Families do not all follow the same customs. We ask your elders how your family celebrates, write the programme with them, and share it with everyone who has a role.",
        [
          "Talks with both families about their customs",
          "Written programme for each day",
          "Roles for family members and elders",
          "Coordination with musicians and hosts",
        ],
      ],
      am: [
        "ባህላዊ የሠርግ መርሐ ግብር ዝግጅት",
        "የቤተሰባችሁን ልማድ የሚከተል እና ለእያንዳንዱ ክፍል በቂ ጊዜ የሚሰጥ መርሐ ግብር።",
        "ሁሉም ቤተሰብ አንድ ዓይነት ልማድ አይከተልም። ቤተሰባችሁ እንዴት እንደሚያከብር ሽማግሌዎቻችሁን እንጠይቃለን፤ መርሐ ግብሩን ከእነርሱ ጋር ጽፈን ኃላፊነት ላላቸው ሁሉ እናካፍላለን።",
        [
          "ስለ ልማዳቸው ከሁለቱም ቤተሰቦች ጋር ውይይት",
          "ለእያንዳንዱ ቀን የተጻፈ መርሐ ግብር",
          "ለቤተሰብ አባላት እና ለሽማግሌዎች የሥራ ድርሻ",
          "ከሙዚቀኞች እና ከመድረክ መሪዎች ጋር ማስተባበር",
        ],
      ],
      om: [
        "Qophii Sagantaa Cidhaa Aadaa",
        "Sagantaa aadaa maatii keessanii hordofuu fi kutaa hundaaf yeroo gahaa kennu.",
        "Maatiin hundi aadaa tokko hin hordofu. Maatiin keessan akkamitti akka ayyaaneffatu maanguddoota keessan gaafannee, sagantaa isaan waliin barreessinee, warra gahee qaban hundaaf qoodna.",
        [
          "Marii maatii lamaan waliin waa'ee aadaa isaanii",
          "Sagantaa barreeffamaa guyyaa hundaaf",
          "Gahee miseensota maatii fi maanguddootaaf",
          "Qindoomina weellistootaa fi keessummeessitoota waliin",
        ],
      ],
    },
  },
  {
    slug: "reception-planning-design",
    category: "orthodox-weddings",
    text: {
      en: [
        "Reception Planning, Decoration and Design",
        "A reception that looks calm and beautiful and is comfortable for your guests.",
        "We plan the room, the tables, the flowers and the light as one design. The style comes from your families and your taste, not from a fixed package.",
        [
          "Design concept with colours and materials",
          "Table, stage and seating layout",
          "Flowers and lighting with chosen suppliers",
          "Set-up and check before guests arrive",
        ],
      ],
      am: [
        "የግብዣ ዝግጅት፣ ማስዋብ እና ንድፍ",
        "የተረጋጋ፣ ውብ እና ለእንግዶቻችሁ ምቹ የሆነ ግብዣ።",
        "አዳራሹን፣ ጠረጴዛዎቹን፣ አበቦቹን እና መብራቱን እንደ አንድ ንድፍ እናቅዳለን። ስልቱ የሚመነጨው ከቤተሰቦቻችሁ እና ከምርጫችሁ እንጂ ከተዘጋጀ ጥቅል አይደለም።",
        [
          "ከቀለሞች እና ከቁሳቁሶች ጋር የንድፍ ሐሳብ",
          "የጠረጴዛ፣ የመድረክ እና የመቀመጫ አቀማመጥ",
          "ከተመረጡ አቅራቢዎች ጋር አበባ እና መብራት",
          "እንግዶች ከመድረሳቸው በፊት ዝግጅት እና ፍተሻ",
        ],
      ],
      om: [
        "Qophii, Miidhagina fi Saxaxa Affeerraa",
        "Affeerraa tasgabbaa'aa, bareedaa fi keessummoota keessaniif mijataa.",
        "Galma, minjaala, abaaboo fi ibsaa akka saxaxa tokkootti karoorsina. Haalli isaa maatii fi filannoo keessan irraa dhufa malee paakeejii qophaa'e irraa miti.",
        [
          "Yaada saxaxaa halluu fi meeshaalee waliin",
          "Teessuma minjaalaa, waltajjii fi teessoo",
          "Abaaboo fi ibsaa dhiyeessitoota filataman waliin",
          "Qophii fi mirkaneessa keessummoonni dhufuun dura",
        ],
      ],
    },
  },
  {
    slug: "vendor-photography-video-coordination",
    category: "orthodox-weddings",
    text: {
      en: [
        "Vendor, Photography and Videography Coordination",
        "Every supplier knows the plan, the place and the time.",
        "We help you compare suppliers and we stay in contact with those you choose. Photographers and videographers receive the programme and the rules of the church in advance.",
        [
          "Help with choosing suppliers",
          "Review of offers and timing before you sign",
          "Briefing for photo and video teams",
          "One contact person on the day",
        ],
      ],
      am: [
        "የአቅራቢዎች፣ የፎቶ እና የቪዲዮ ማስተባበር",
        "እያንዳንዱ አቅራቢ እቅዱን፣ ቦታውን እና ሰዓቱን ያውቃል።",
        "አቅራቢዎችን እንድታወዳድሩ እንረዳለን፤ ከመረጣችኋቸው ጋርም ግንኙነት እናደርጋለን። ፎቶ እና ቪዲዮ አንሺዎች መርሐ ግብሩን እና የቤተክርስቲያኑን ደንብ አስቀድመው ይቀበላሉ።",
        [
          "አቅራቢዎችን በመምረጥ እገዛ",
          "ከመፈረማችሁ በፊት የዋጋ ሐሳብ እና የሰዓት ግምገማ",
          "ለፎቶ እና ለቪዲዮ ቡድኖች ገለጻ",
          "በዕለቱ አንድ ተጠሪ",
        ],
      ],
      om: [
        "Qindoomina Dhiyeessitootaa, Suuraa fi Viidiyoo",
        "Dhiyeessaan hundi karoora, bakkaa fi yeroo ni beeka.",
        "Dhiyeessitoota akka walbira qabdan isin gargaarra; warra filattan waliinis ni qunnamna. Suura fi viidiyoo kaastonni sagantaa fi seera mana kiristaanaa dursanii ni argatu.",
        [
          "Gargaarsa dhiyeessitoota filachuu",
          "Mallatteessuun dura ilaalcha gatii fi yeroo",
          "Ibsa garee suuraa fi viidiyootiif",
          "Guyyaa sanatti nama qunnamtii tokko",
        ],
      ],
    },
  },
  {
    slug: "wedding-day-guest-management",
    category: "orthodox-weddings",
    text: {
      en: [
        "Wedding-Day and Guest Management",
        "People on site who follow the programme, welcome guests and solve small problems quietly.",
        "On the wedding day our team opens the venue, receives suppliers, guides guests and keeps the programme on time. Your family can stay with you.",
        [
          "On-site coordination for the whole day",
          "Welcome and seating of guests",
          "Follow-up of suppliers and timing",
          "Care for elders and guests with special needs",
        ],
      ],
      am: [
        "የሠርግ ቀን እና የእንግዶች አስተዳደር",
        "መርሐ ግብሩን የሚከታተሉ፣ እንግዶችን የሚቀበሉ እና ትንንሽ ችግሮችን በጸጥታ የሚፈቱ ሰዎች በቦታው።",
        "በሠርጉ ቀን ቡድናችን ቦታውን ይከፍታል፣ አቅራቢዎችን ይቀበላል፣ እንግዶችን ይመራል፣ መርሐ ግብሩንም በሰዓቱ ያስኬዳል። ቤተሰባችሁ ከእናንተ ጋር መሆን ይችላል።",
        [
          "ሙሉ ቀን በቦታው ማስተባበር",
          "እንግዶችን መቀበል እና ማስቀመጥ",
          "የአቅራቢዎች እና የሰዓት ክትትል",
          "ለአረጋውያን እና ልዩ ድጋፍ ለሚፈልጉ እንግዶች እንክብካቤ",
        ],
      ],
      om: [
        "Bulchiinsa Guyyaa Cidhaa fi Keessummootaa",
        "Namoota bakka sana jiran kan sagantaa hordofan, keessummoota simatanii fi rakkoo xixiqqoo callisaan furan.",
        "Guyyaa cidhaa gareen keenya bakka ni bana, dhiyeessitoota ni simata, keessummoota ni qajeelcha, sagantaas yeroon ni gaggeessa. Maatiin keessan isin waliin ta'uu danda'a.",
        [
          "Qindoomina bakka qophii guyyaa guutuu",
          "Keessummoota simachuu fi teessisuu",
          "Hordoffii dhiyeessitootaa fi yeroo",
          "Kunuunsa maanguddootaa fi keessummoota deeggarsa addaa barbaadaniif",
        ],
      ],
    },
  },
  {
    slug: "digital-wedding-invitations",
    category: "orthodox-weddings",
    text: {
      en: [
        "Digital Wedding Invitations",
        "An invitation link for your guests with the date, the church, a map and an RSVP form.",
        "Choose a design from our invitation page and send us your details. We prepare the invitation in the languages you need, and you share it on WhatsApp or as a QR code.",
        [
          "Design prepared with your names and details",
          "English, Amharic and Afaan Oromoo",
          "Map link and calendar file",
          "RSVP answers collected in one list",
        ],
      ],
      am: [
        "ዲጂታል የሠርግ ጥሪ ካርዶች",
        "ቀኑን፣ ቤተክርስቲያኑን፣ ካርታውን እና የመገኘት ማረጋገጫ ቅጽን የያዘ ለእንግዶቻችሁ የሚላክ የጥሪ አገናኝ።",
        "ከጥሪ ካርዶች ገጻችን ንድፍ ምረጡ እና ዝርዝራችሁን ላኩልን። በምትፈልጓቸው ቋንቋዎች እናዘጋጀዋለን፤ እናንተም በዋትስአፕ ወይም በQR ኮድ ታካፍሉታላችሁ።",
        [
          "በስማችሁ እና በዝርዝራችሁ የተዘጋጀ ንድፍ",
          "እንግሊዝኛ፣ አማርኛ እና አፋን ኦሮሞ",
          "የካርታ አገናኝ እና የቀን መቁጠሪያ ፋይል",
          "በአንድ ዝርዝር የተሰበሰቡ የመገኘት ምላሾች",
        ],
      ],
      om: [
        "Waamicha Cidhaa Dijitaalaa",
        "Geessituu waamichaa keessummoota keessaniif kan guyyaa, mana kiristaanaa, kaartaa fi unka RSVP qabu.",
        "Fuula waamichaa keenya irraa saxaxa filadhaatii odeeffannoo keessan nuuf ergaa. Afaan isin barbaachisuun ni qopheessina; isinis WhatsApp yookaan koodii QR'n ni qooddu.",
        [
          "Saxaxa maqaa fi odeeffannoo keessaniin qophaa'e",
          "Ingiliffa, Amaariffa fi Afaan Oromoo",
          "Geessituu kaartaa fi faayila kaalaandarii",
          "Deebii RSVP tarree tokkotti walitti qabame",
        ],
      ],
    },
  },
  // 5.2 Religious celebrations
  {
    slug: "baptism-christening-coordination",
    category: "religious-celebrations",
    featured: true,
    text: {
      en: [
        "Baptism & Christening Celebrations",
        "Quiet support for the christening of your child and the family meal that follows.",
        "Your parish sets the day and the order of the service. We help the family with everything around it, so that the morning is unhurried and the guests are well received.",
        [
          "Agreement on times with the parish",
          "Information for godparents and family",
          "Family meal and table setting",
          "Digital invitation for relatives and friends",
        ],
      ],
      am: [
        "የጥምቀት እና የክርስትና በዓላት",
        "ለልጃችሁ ክርስትና እና ከዚያ በኋላ ለሚደረገው የቤተሰብ ማዕድ የተረጋጋ ድጋፍ።",
        "ቀኑን እና የአገልግሎቱን ሥርዓት የሚወስነው አጥቢያችሁ ነው። እኛ ጠዋቱ ያለ ጥድፊያ እንዲያልፍ እና እንግዶች በሚገባ እንዲስተናገዱ ቤተሰቡን በሌላው ዝግጅት ሁሉ እናግዛለን።",
        [
          "ከአጥቢያው ጋር የሰዓት ስምምነት",
          "ለክርስትና አባት፣ ለክርስትና እናት እና ለቤተሰብ መረጃ",
          "የቤተሰብ ማዕድ እና የጠረጴዛ ዝግጅት",
          "ለዘመዶች እና ለወዳጆች ዲጂታል ጥሪ",
        ],
      ],
      om: [
        "Ayyaana Cuuphaa fi Kiristinnaa",
        "Kiristinnaa mucaa keessanii fi nyaata maatii itti aanuuf deeggarsa tasgabbaa'aa.",
        "Guyyaa fi tartiiba tajaajilaa kan murteessu mana kiristaanaa keessani. Nuti ganamni akka tasgabbiin darbuu fi keessummoonni akka gaariitti simataman maatii ni gargaarra.",
        [
          "Waliigaltee yeroo mana kiristaanaa waliin",
          "Odeeffannoo abbaa fi haadha kiristinnaatiif, akkasumas maatiif",
          "Nyaata maatii fi qophii minjaalaa",
          "Waamicha dijitaalaa firaa fi michootaaf",
        ],
      ],
    },
  },
  {
    slug: "religious-anniversaries",
    category: "religious-celebrations",
    text: {
      en: [
        "Religious Anniversaries",
        "Remember an important date of faith with prayer, family and hospitality.",
        "We plan the gathering around the time of prayer: the invitation, the place, the meal and the seating of elders and clergy.",
        [
          "Date and time agreed with the church",
          "Place, seating and meal",
          "Invitation of guests",
          "Support on the day",
        ],
      ],
      am: [
        "ሃይማኖታዊ ዓመታዊ በዓላት",
        "አስፈላጊ የእምነት ቀንን በጸሎት፣ ከቤተሰብ ጋር እና በእንግዳ ተቀባይነት ማሰብ።",
        "ዝግጅቱን በጸሎቱ ሰዓት ዙሪያ እናቅዳለን፦ ጥሪውን፣ ቦታውን፣ ማዕዱን እንዲሁም የሽማግሌዎችን እና የካህናትን መቀመጫ።",
        [
          "ከቤተክርስቲያኑ ጋር የተስማማ ቀን እና ሰዓት",
          "ቦታ፣ መቀመጫ እና ማዕድ",
          "የእንግዶች ጥሪ",
          "በዕለቱ ድጋፍ",
        ],
      ],
      om: [
        "Ayyaana Waggaa Amantii",
        "Guyyaa amantii barbaachisaa kadhannaan, maatii waliin fi keessummeessuun yaadachuu.",
        "Walga'ii yeroo kadhannaa irratti hundoofnee karoorsina: waamicha, bakka, nyaata, akkasumas teessoo maanguddootaa fi lubootaa.",
        [
          "Guyyaa fi yeroo mana kiristaanaa waliin waliigalame",
          "Bakka, teessoo fi nyaata",
          "Waamicha keessummootaa",
          "Deeggarsa guyyaa sanaa",
        ],
      ],
    },
  },
  {
    slug: "saint-celebration-gatherings",
    category: "religious-celebrations",
    text: {
      en: [
        "Saint Celebration Gatherings",
        "Hospitality for a saint's day, at home, in a hall or in the church compound.",
        "Families and associations often meet on the day of their saint. We organise the place, the meal and the flow of guests so that the hosts can take part in the prayers.",
        [
          "Plan for the place and number of guests",
          "Meal suited to the church calendar",
          "Tables, tents and seating",
          "Helpers for service and clean-up",
        ],
      ],
      am: [
        "የቅዱሳን በዓል ዝግጅቶች",
        "በቤት፣ በአዳራሽ ወይም በቤተክርስቲያን ቅጥር ግቢ ለሚከበር የቅዱሳን ቀን መስተንግዶ።",
        "ቤተሰቦች እና ማኅበራት ብዙ ጊዜ በሚያከብሩት ቅዱስ ቀን ይሰበሰባሉ። አስተናጋጆቹ በጸሎቱ እንዲካፈሉ ቦታውን፣ ማዕዱን እና የእንግዶችን ፍሰት እናደራጃለን።",
        [
          "ለቦታው እና ለእንግዶች ብዛት እቅድ",
          "ከቤተክርስቲያን የቀን አቆጣጠር ጋር የሚስማማ ማዕድ",
          "ጠረጴዛ፣ ድንኳን እና መቀመጫ",
          "ለመስተንግዶ እና ለጽዳት አጋዦች",
        ],
      ],
      om: [
        "Walga'ii Ayyaana Qulqullootaa",
        "Guyyaa qulqulluu manatti, galma keessatti yookaan mooraa mana kiristaanaatti kabajamuuf keessummeessuu.",
        "Maatii fi waldaaleen yeroo baay'ee guyyaa qulqulluu isaanii walitti dhufu. Warri keessummeessan kadhannaa irratti akka hirmaataniif bakka, nyaataa fi yaa'a keessummootaa ni qindeessina.",
        [
          "Karoora bakkaa fi baay'ina keessummootaa",
          "Nyaata kaalaandarii mana kiristaanaa waliin deemu",
          "Minjaala, dunkaana fi teessoo",
          "Gargaartota keessummeessuu fi qulqullinaaf",
        ],
      ],
    },
  },
  {
    slug: "church-related-special-events",
    category: "religious-celebrations",
    text: {
      en: [
        "Church-Related Special Events",
        "Practical help for special days in the life of a parish.",
        "When a parish receives guests or marks a special day, many small tasks come together. We write the plan with the parish and share the work clearly.",
        [
          "Planning meetings with the parish",
          "Reception of invited guests",
          "Seating, sound and shelter",
          "Clear task list for helpers",
        ],
      ],
      am: [
        "ከቤተክርስቲያን ጋር የተያያዙ ልዩ ዝግጅቶች",
        "በአጥቢያ ሕይወት ውስጥ ላሉ ልዩ ቀናት ተግባራዊ እገዛ።",
        "አጥቢያ እንግዶችን ሲቀበል ወይም ልዩ ቀን ሲያከብር ብዙ ትንንሽ ሥራዎች ይደራረባሉ። እቅዱን ከአጥቢያው ጋር ጽፈን ሥራውን በግልጽ እናከፋፍላለን።",
        [
          "ከአጥቢያው ጋር የእቅድ ስብሰባ",
          "የተጋበዙ እንግዶች አቀባበል",
          "መቀመጫ፣ ድምፅ እና መጠለያ",
          "ለአጋዦች ግልጽ የሥራ ዝርዝር",
        ],
      ],
      om: [
        "Qophii Addaa Mana Kiristaanaa Waliin Walqabatu",
        "Guyyoota addaa jireenya mana kiristaanaatiif gargaarsa hojii.",
        "Manni kiristaanaa yeroo keessummoota simatu yookaan guyyaa addaa kabaju hojiin xixiqqoon baay'een walitti dhufu. Karoora mana kiristaanaa waliin barreessinee hojii ifatti ni qoodna.",
        [
          "Walga'ii karooraa mana kiristaanaa waliin",
          "Simannaa keessummoota affeeramanii",
          "Teessoo, sagalee fi gaaddisa",
          "Tarree hojii ifa ta'e gargaartotaaf",
        ],
      ],
    },
  },
  {
    slug: "religious-family-celebrations-planning",
    category: "religious-celebrations",
    text: {
      en: [
        "Other Faith-Centred Family Celebrations",
        "Mahiber, Senbete, memorial and other gatherings, prepared with respect.",
        "Some gatherings are joyful and some are quiet. We listen first and then plan a gathering that suits the occasion, your family and your parish.",
        [
          "Personal conversation about the occasion",
          "Place, meal and seating",
          "Discreet help during the gathering",
          "Invitation or notice for guests",
        ],
      ],
      am: [
        "ሌሎች እምነትን ማዕከል ያደረጉ የቤተሰብ ዝግጅቶች",
        "ማኅበር፣ ሰንበቴ፣ መታሰቢያ እና ሌሎች ስብሰባዎች በአክብሮት ሲዘጋጁ።",
        "አንዳንድ ስብሰባዎች የደስታ፣ አንዳንዶቹ ደግሞ የጸጥታ ናቸው። መጀመሪያ እናዳምጣለን፤ ከዚያም ለሁኔታው፣ ለቤተሰባችሁ እና ለአጥቢያችሁ የሚስማማ ዝግጅት እናቅዳለን።",
        [
          "ስለ ሁኔታው የግል ውይይት",
          "ቦታ፣ ማዕድ እና መቀመጫ",
          "በስብሰባው ወቅት ጸጥ ያለ እገዛ",
          "ለእንግዶች ጥሪ ወይም ማስታወቂያ",
        ],
      ],
      om: [
        "Ayyaanota Maatii Amantii Irratti Hundaa'an Biroo",
        "Mahiber, Senbete, yaadannoo fi walga'iiwwan biroo kabajaan qophaa'an.",
        "Walga'iin tokko tokko kan gammachuu, kaan immoo kan callisaati. Dursa ni dhaggeeffanna; itti aansee qophii haala sanaaf, maatii fi mana kiristaanaa keessaniif ta'u ni karoorsina.",
        [
          "Haasaa dhuunfaa waa'ee haala sanaa",
          "Bakka, nyaataa fi teessoo",
          "Gargaarsa callisaa yeroo walga'ii",
          "Waamicha yookaan beeksisa keessummootaaf",
        ],
      ],
    },
  },
  // 5.3 Family and private events
  {
    slug: "birthdays",
    category: "family-private-events",
    text: {
      en: [
        "Birthday Celebrations",
        "A birthday that suits the person, from a child's first year to an elder's jubilee.",
        "Tell us about the person you are celebrating. We suggest a programme, a place and a table that fit their age and character.",
        [
          "Idea and programme",
          "Place, decoration and cake",
          "Activities for children or adults",
          "Digital invitation with RSVP",
        ],
      ],
      am: [
        "የልደት በዓላት",
        "ከሕፃን የመጀመሪያ ዓመት እስከ አረጋዊ ኢዮቤልዩ ድረስ ለባለቤቱ የሚስማማ ልደት።",
        "ስለምታከብሩት ሰው ንገሩን። ለዕድሜው እና ለባሕርዩ የሚስማማ መርሐ ግብር፣ ቦታ እና ማዕድ እናቀርባለን።",
        [
          "ሐሳብ እና መርሐ ግብር",
          "ቦታ፣ ማስዋብ እና ኬክ",
          "ለልጆች ወይም ለአዋቂዎች እንቅስቃሴዎች",
          "የመገኘት ማረጋገጫ ያለው ዲጂታል ጥሪ",
        ],
      ],
      om: [
        "Ayyaana Guyyaa Dhalootaa",
        "Waggaa jalqabaa daa'imaa hanga iyyoobeelyuu maanguddootti, guyyaa dhalootaa namichaaf ta'u.",
        "Waa'ee nama kabajjanii nutti himaa. Sagantaa, bakkaa fi minjaala umurii fi amala isaatiin deemu ni dhiyeessina.",
        [
          "Yaadaa fi sagantaa",
          "Bakka, miidhaginaa fi keekii",
          "Sochii ijoollee yookaan ga'eessotaaf",
          "Waamicha dijitaalaa RSVP waliin",
        ],
      ],
    },
  },
  {
    slug: "graduations",
    category: "family-private-events",
    text: {
      en: [
        "Graduation Celebrations",
        "Thank the family, honour the graduate and welcome friends in one well-planned day.",
        "Graduation days have a fixed ceremony and many guests. We plan the time before and after it: photographs, transport, the meal and a short programme.",
        [
          "Plan around the official ceremony",
          "Place and meal",
          "Short programme with speeches and blessings",
          "Photography coordination",
        ],
      ],
      am: [
        "የምረቃ በዓላት",
        "በአንድ በሚገባ በታቀደ ቀን ቤተሰብን ማመስገን፣ ተመራቂውን ማክበር እና ወዳጆችን መቀበል።",
        "የምረቃ ቀን የተወሰነ ሥነ ሥርዓት እና ብዙ እንግዶች አሉት። ከእሱ በፊት እና በኋላ ያለውን ጊዜ እናቅዳለን፦ ፎቶ፣ መጓጓዣ፣ ማዕድ እና አጭር መርሐ ግብር።",
        [
          "በይፋዊው ሥነ ሥርዓት ዙሪያ እቅድ",
          "ቦታ እና ማዕድ",
          "ንግግር እና ምርቃት ያለው አጭር መርሐ ግብር",
          "የፎቶ ማስተባበር",
        ],
      ],
      om: [
        "Ayyaana Eebbaa",
        "Guyyaa tokko karoorfameen maatii galateeffachuu, eebbifamaa kabajuu fi michoota simachuu.",
        "Guyyaan eebbaa sirna murtaa'aa fi keessummoota baay'ee qaba. Yeroo isa duraa fi boodaa ni karoorsina: suuraa, geejjiba, nyaataa fi sagantaa gabaabaa.",
        [
          "Karoora sirna idilee irratti hundaa'e",
          "Bakkaa fi nyaata",
          "Sagantaa gabaabaa haasaa fi eebba qabu",
          "Qindoomina suuraa",
        ],
      ],
    },
  },
  {
    slug: "family-gatherings",
    category: "family-private-events",
    text: {
      en: [
        "Family Gatherings",
        "Bring the whole family to one table without leaving all the work to a few people.",
        "Reunions and holiday meals bring together several generations. We find a suitable place, plan the meal and prepare a relaxed day.",
        [
          "Place for all generations",
          "Meal planning",
          "Transport and arrival information",
          "Help before, during and after",
        ],
      ],
      am: [
        "የቤተሰብ ስብሰባዎች",
        "ሥራውን ሁሉ ለጥቂት ሰዎች ሳይተዉ ቤተሰቡን በሙሉ በአንድ ማዕድ ማሰባሰብ።",
        "የቤተሰብ መገናኛዎች እና የበዓል ማዕዶች ብዙ ትውልዶችን ያሰባስባሉ። ተስማሚ ቦታ እንፈልጋለን፣ ማዕዱን እናቅዳለን፣ ዘና ያለ ቀንም እናዘጋጃለን።",
        [
          "ለሁሉም ትውልድ የሚስማማ ቦታ",
          "የማዕድ እቅድ",
          "የመጓጓዣ እና የአደራረስ መረጃ",
          "ከዝግጅቱ በፊት፣ በዕለቱ እና በኋላ እገዛ",
        ],
      ],
      om: [
        "Walga'ii Maatii",
        "Hojii hunda nama muraasatti osoo hin dhiisin maatii guutuu minjaala tokkotti fiduu.",
        "Wal argiin maatii fi nyaanni ayyaanaa dhaloota hedduu walitti fida. Bakka mijataa ni barbaanna, nyaata ni karoorsina, guyyaa tasgabbaa'aas ni qopheessina.",
        [
          "Bakka dhaloota hundaaf ta'u",
          "Karoora nyaataa",
          "Odeeffannoo geejjibaa fi dhufaatii",
          "Gargaarsa duraa, yeroo qophii fi boodaa",
        ],
      ],
    },
  },
  {
    slug: "engagement-celebrations",
    category: "family-private-events",
    text: {
      en: [
        "Engagement Celebrations",
        "The first meeting of two families, prepared with the respect it deserves.",
        "For the Shimglena and the engagement meal we follow the wishes of the elders of both families. We take care of the setting, the welcome and the meal.",
        [
          "Talks with both families",
          "Setting, seating and welcome",
          "Meal and coffee ceremony",
          "Digital invitation or announcement",
        ],
      ],
      am: [
        "የእጮኝነት በዓላት",
        "የሁለት ቤተሰቦች የመጀመሪያ ግንኙነት በሚገባው አክብሮት ሲዘጋጅ።",
        "ለሽምግልና እና ለእጮኝነት ማዕድ የሁለቱን ቤተሰቦች ሽማግሌዎች ፍላጎት እንከተላለን። ቦታውን፣ አቀባበሉን እና ማዕዱን እናዘጋጃለን።",
        [
          "ከሁለቱም ቤተሰቦች ጋር ውይይት",
          "የቦታ ዝግጅት፣ መቀመጫ እና አቀባበል",
          "ማዕድ እና የቡና ሥነ ሥርዓት",
          "ዲጂታል ጥሪ ወይም ማስታወቂያ",
        ],
      ],
      om: [
        "Ayyaana Kaadhimummaa",
        "Wal argii jalqabaa maatii lamaa kabaja isaaf maluun qophaa'e.",
        "Shimgilnaa fi nyaata kaadhimummaatiif fedhii maanguddoota maatii lamaanii hordofna. Bakka, simannaa fi nyaata ni qopheessina.",
        [
          "Marii maatii lamaan waliin",
          "Qophii bakkaa, teessoo fi simannaa",
          "Nyaataa fi sirna bunaa",
          "Waamicha yookaan beeksisa dijitaalaa",
        ],
      ],
    },
  },
  {
    slug: "private-celebrations",
    category: "family-private-events",
    text: {
      en: [
        "Private Celebrations",
        "Wedding anniversaries, housewarmings, homecomings and other personal occasions.",
        "Not every celebration has a name. If the day matters to you, we help you to plan it, large or small, with privacy and care.",
        [
          "Personal planning conversation",
          "Place, decoration and meal",
          "Music and short programme",
          "Respect for your privacy",
        ],
      ],
      am: [
        "የግል በዓላት",
        "የጋብቻ ዓመታዊ በዓል፣ የቤት ምረቃ፣ ከሩቅ የመጣን ሰው መቀበል እና ሌሎች የግል አጋጣሚዎች።",
        "ሁሉም በዓል ስም የለውም። ቀኑ ለእናንተ አስፈላጊ ከሆነ፣ ትልቅም ይሁን ትንሽ፣ ግላዊነታችሁን ጠብቀን በጥንቃቄ እንድታቅዱ እንረዳለን።",
        [
          "የግል የእቅድ ውይይት",
          "ቦታ፣ ማስዋብ እና ማዕድ",
          "ሙዚቃ እና አጭር መርሐ ግብር",
          "ለግላዊነታችሁ አክብሮት",
        ],
      ],
      om: [
        "Ayyaanota Dhuunfaa",
        "Ayyaana waggaa gaa'elaa, eebba manaa, simannaa nama fagoo dhufee fi haalawwan dhuunfaa biroo.",
        "Ayyaanni hundi maqaa hin qabu. Guyyichi isiniif barbaachisaa yoo ta'e, guddaas ta'ee xiqqaa, iccitii keessan eegnee of-eeggannoon akka karoorsitan isin gargaarra.",
        [
          "Haasaa karoora dhuunfaa",
          "Bakka, miidhaginaa fi nyaata",
          "Muuziqaa fi sagantaa gabaabaa",
          "Kabaja iccitii keessaniif",
        ],
      ],
    },
  },
  {
    slug: "diaspora-destination-event-coordination",
    category: "family-private-events",
    featured: true,
    text: {
      en: [
        "Diaspora & Destination Coordination",
        "Planning for families who live abroad and celebrate in Ethiopia, or the other way round.",
        "We plan with you in online meetings at hours that suit your time zone. On site we visit places, meet suppliers and send you clear reports.",
        [
          "Online planning meetings",
          "Visits to places and suppliers for you",
          "Arrival information for travelling guests",
          "One contact person in your language",
        ],
      ],
      am: [
        "የዲያስፖራ እና የሩቅ ቦታ ዝግጅት ማስተባበር",
        "በውጭ ሀገር ኖረው በኢትዮጵያ ለሚያከብሩ ወይም በተቃራኒው ለሆኑ ቤተሰቦች የሚደረግ ዝግጅት።",
        "ለሰዓት ሰቃችሁ በሚስማማ ጊዜ በበይነመረብ ስብሰባ ከእናንተ ጋር እናቅዳለን። በቦታው ላይ ሥፍራዎችን እንጎበኛለን፣ አቅራቢዎችን እናገኛለን፣ ግልጽ ሪፖርትም እንልካለን።",
        [
          "የበይነመረብ የእቅድ ስብሰባዎች",
          "በእናንተ ፋንታ የቦታ እና የአቅራቢዎች ጉብኝት",
          "ለተጓዥ እንግዶች የአደራረስ መረጃ",
          "በቋንቋችሁ አንድ ተጠሪ",
        ],
      ],
      om: [
        "Qindoomina Diyaaspooraa fi Bakka Fagoo",
        "Qophii maatii biyya alaa jiraatanii Itoophiyaatti kabajaniif, yookaan faallaa isaa.",
        "Yeroo naannoo keessaniif ta'utti walga'ii toora interneetiin isin waliin karoorsina. Bakka sanatti iddoowwan ni daawwanna, dhiyeessitoota ni qunnamna, gabaasa ifa ta'es isiniif ergina.",
        [
          "Walga'ii karooraa toora interneetiin",
          "Daawwannaa bakkaa fi dhiyeessitootaa bakka keessan buunee",
          "Odeeffannoo dhufaatii keessummoota imalaniif",
          "Nama qunnamtii tokko afaan keessaniin",
        ],
      ],
    },
  },
  // 5.4 Orthodox and institutional events
  {
    slug: "church-anniversaries",
    category: "orthodox-institutional-events",
    text: {
      en: [
        "Church Anniversaries",
        "Order and hospitality for the day a parish remembers its foundation.",
        "Church anniversaries welcome many people at once. We prepare the grounds, the guest places and the programme with the parish council.",
        [
          "Planning with the parish council",
          "Site plan with entrances and seating",
          "Welcome of clergy and invited guests",
          "Sound, shelter and refreshments",
        ],
      ],
      am: [
        "የቤተክርስቲያን ምሥረታ በዓላት",
        "አጥቢያ ምሥረታውን ለሚያስብበት ቀን ሥርዓት እና መስተንግዶ።",
        "የቤተክርስቲያን ምሥረታ በዓላት በአንድ ጊዜ ብዙ ሰው ይቀበላሉ። ግቢውን፣ የእንግዶችን ቦታ እና መርሐ ግብሩን ከሰበካ ጉባኤው ጋር እናዘጋጃለን።",
        [
          "ከሰበካ ጉባኤው ጋር እቅድ",
          "መግቢያዎችን እና መቀመጫዎችን የያዘ የቦታ እቅድ",
          "የካህናት እና የተጋበዙ እንግዶች አቀባበል",
          "ድምፅ፣ መጠለያ እና መስተንግዶ",
        ],
      ],
      om: [
        "Ayyaana Hundeeffama Mana Kiristaanaa",
        "Guyyaa manni kiristaanaa hundeeffama isaa yaadatuuf qindoominaa fi keessummeessuu.",
        "Ayyaanni hundeeffama mana kiristaanaa al tokkotti nama baay'ee simata. Mooraa, bakka keessummootaa fi sagantaa gumii mana kiristaanaa waliin ni qopheessina.",
        [
          "Karoora gumii mana kiristaanaa waliin",
          "Karoora bakkaa karaa seensaa fi teessoo qabu",
          "Simannaa lubootaa fi keessummoota affeeramanii",
          "Sagalee, gaaddisaa fi dhugaatii",
        ],
      ],
    },
  },
  {
    slug: "religious-conferences",
    category: "orthodox-institutional-events",
    text: {
      en: [
        "Religious Conferences",
        "Registration, rooms, sound and timing, so that speakers and listeners can concentrate.",
        "We organise the practical side of conferences and study days. The content and the choice of speakers remain with the church or the organising body.",
        [
          "Registration and guest lists",
          "Rooms, seating and sound",
          "Care for speakers and clergy",
          "Schedule and breaks",
        ],
      ],
      am: [
        "ሃይማኖታዊ ጉባኤዎች",
        "ተናጋሪዎች እና አድማጮች ትኩረት እንዲያደርጉ ምዝገባ፣ አዳራሽ፣ ድምፅ እና ሰዓት።",
        "የጉባኤዎችን እና የትምህርት ቀናትን ተግባራዊ ክፍል እናደራጃለን። ይዘቱ እና የተናጋሪዎች ምርጫ የቤተክርስቲያኑ ወይም የአዘጋጁ አካል ነው።",
        [
          "ምዝገባ እና የእንግዶች ዝርዝር",
          "አዳራሽ፣ መቀመጫ እና ድምፅ",
          "ለተናጋሪዎች እና ለካህናት እንክብካቤ",
          "የጊዜ ሰሌዳ እና እረፍት",
        ],
      ],
      om: [
        "Konfaransii Amantii",
        "Dubbattootaa fi dhaggeeffattoonni akka xiyyeeffataniif galmee, galma, sagalee fi yeroo.",
        "Gama hojii konfaransii fi guyyaa barnootaa ni qindeessina. Qabiyyee fi filannoon dubbattootaa kan mana kiristaanaa yookaan qaama qopheessuuti.",
        [
          "Galmee fi tarree keessummootaa",
          "Galma, teessoo fi sagalee",
          "Kunuunsa dubbattootaa fi lubootaaf",
          "Sagantaa yeroo fi boqonnaa",
        ],
      ],
    },
  },
  {
    slug: "spiritual-gatherings",
    category: "orthodox-institutional-events",
    text: {
      en: [
        "Spiritual Gatherings",
        "Quiet, orderly gatherings for prayer, teaching and hymns.",
        "A spiritual gathering needs calm. We arrange seating, sound and arrival so that nothing disturbs the prayer.",
        [
          "Seating and arrival plan",
          "Clear, moderate sound",
          "Water, shade and rest areas",
          "Briefed helpers",
        ],
      ],
      am: [
        "መንፈሳዊ ስብሰባዎች",
        "ለጸሎት፣ ለትምህርት እና ለመዝሙር የተረጋጉ እና ሥርዓት ያላቸው ስብሰባዎች።",
        "መንፈሳዊ ስብሰባ ጸጥታ ይፈልጋል። ጸሎቱን ምንም እንዳያውክ መቀመጫውን፣ ድምፁን እና አደራረሱን እናዘጋጃለን።",
        [
          "የመቀመጫ እና የአደራረስ እቅድ",
          "ግልጽ እና መጠነኛ ድምፅ",
          "ውኃ፣ ጥላ እና የማረፊያ ቦታ",
          "ገለጻ የተሰጣቸው አጋዦች",
        ],
      ],
      om: [
        "Walga'ii Hafuuraa",
        "Walga'ii tasgabbaa'aa fi sirna qabu kadhannaa, barumsaa fi faarfannaaf.",
        "Walga'iin hafuuraa tasgabbii barbaada. Wanti tokko illee kadhannaa akka hin jeeqneef teessoo, sagalee fi dhufaatii ni qopheessina.",
        [
          "Karoora teessoo fi dhufaatii",
          "Sagalee ifaa fi giddu galeessa",
          "Bishaan, gaaddisaa fi bakka boqonnaa",
          "Gargaartota ibsi kennameef",
        ],
      ],
    },
  },
  {
    slug: "church-community-event-management",
    category: "orthodox-institutional-events",
    featured: true,
    text: {
      en: [
        "Church & Community Event Management",
        "Parish feasts, youth days and charity events with clear roles and safe guest flow.",
        "We help committees to turn good will into a working plan: who does what, when, and with which material.",
        [
          "Task plan for committee and volunteers",
          "Guest flow and safety",
          "Seating, sound and refreshments",
          "Schedule for the day",
        ],
      ],
      am: [
        "የቤተክርስቲያን እና የማኅበረሰብ ዝግጅቶች አስተዳደር",
        "ግልጽ የሥራ ድርሻ እና ደኅንነቱ የተጠበቀ የእንግዶች ፍሰት ያላቸው የአጥቢያ በዓላት፣ የወጣቶች ቀናት እና የበጎ አድራጎት ዝግጅቶች።",
        "ኮሚቴዎች በጎ ፈቃድን ወደ ተግባራዊ እቅድ እንዲለውጡ እንረዳለን፦ ማን ምን፣ መቼ እና በምን ቁሳቁስ እንደሚሠራ።",
        [
          "ለኮሚቴ እና ለበጎ ፈቃደኞች የሥራ እቅድ",
          "የእንግዶች ፍሰት እና ደኅንነት",
          "መቀመጫ፣ ድምፅ እና መስተንግዶ",
          "የዕለቱ የጊዜ ሰሌዳ",
        ],
      ],
      om: [
        "Bulchiinsa Qophii Mana Kiristaanaa fi Hawaasaa",
        "Ayyaana mana kiristaanaa, guyyaa dargaggootaa fi qophii arjoomaa gahee ifaa fi yaa'a keessummootaa nagaa qabu.",
        "Koreen fedhii gaarii gara karoora hojiitti akka jijjiiran ni gargaarra: eenyu maal, yoom, meeshaa akkamiin akka hojjetu.",
        [
          "Karoora hojii koree fi tola ooltotaaf",
          "Yaa'a keessummootaa fi nageenya",
          "Teessoo, sagalee fi dhugaatii",
          "Sagantaa yeroo guyyaa sanaa",
        ],
      ],
    },
  },
  {
    slug: "institutional-celebrations",
    category: "orthodox-institutional-events",
    text: {
      en: [
        "Institutional Celebrations",
        "Openings, jubilees and staff celebrations for schools, associations and organisations.",
        "We work with your protocol and your public image. The programme, the guest list and the stage are prepared together with your team.",
        [
          "Programme and protocol",
          "Invitation and guest list",
          "Stage, sound and branding of the place",
          "Coordination on the day",
        ],
      ],
      am: [
        "የተቋማት በዓላት",
        "ለትምህርት ቤቶች፣ ለማኅበራት እና ለድርጅቶች የምረቃ፣ የኢዮቤልዩ እና የሠራተኞች በዓላት።",
        "ከፕሮቶኮላችሁ እና ከተቋማችሁ ገጽታ ጋር ተስማምተን እንሠራለን። መርሐ ግብሩ፣ የእንግዶች ዝርዝሩ እና መድረኩ ከቡድናችሁ ጋር ይዘጋጃሉ።",
        [
          "መርሐ ግብር እና ፕሮቶኮል",
          "ጥሪ እና የእንግዶች ዝርዝር",
          "መድረክ፣ ድምፅ እና የተቋሙ መለያ በቦታው",
          "በዕለቱ ማስተባበር",
        ],
      ],
      om: [
        "Ayyaanota Dhaabbilee",
        "Eebba, iyyoobeelyuu fi ayyaana hojjettootaa manneen barnootaa, waldaalee fi dhaabbileetiif.",
        "Pirootokoolii fi bifa dhaabbata keessanii hordofnee hojjenna. Sagantaan, tarreen keessummootaa fi waltajjiin garee keessan waliin qophaa'u.",
        [
          "Sagantaa fi pirootokoolii",
          "Waamichaa fi tarree keessummootaa",
          "Waltajjii, sagalee fi mallattoo dhaabbataa bakka sanatti",
          "Qindoomina guyyaa sanaa",
        ],
      ],
    },
  },
  {
    slug: "religious-cultural-programmes",
    category: "orthodox-institutional-events",
    text: {
      en: [
        "Religious Cultural Programmes",
        "Evenings of hymns, exhibitions and heritage events, checked with people who know the tradition.",
        "Religious culture must be shown correctly. We ask the church or the responsible scholars to approve the programme before it is announced.",
        [
          "Programme approved by the church or scholars",
          "Coordination of choirs and speakers",
          "Stage or exhibition layout",
          "Information for visitors",
        ],
      ],
      am: [
        "ሃይማኖታዊ የባህል መርሐ ግብሮች",
        "ትውፊቱን በሚያውቁ ሰዎች የተረጋገጡ የመዝሙር ምሽቶች፣ ዐውደ ርእዮች እና የቅርስ ዝግጅቶች።",
        "ሃይማኖታዊ ባህል በትክክል መቅረብ አለበት። መርሐ ግብሩ ከመገለጹ በፊት ቤተክርስቲያኑ ወይም ኃላፊነት ያላቸው ሊቃውንት እንዲያጸድቁት እንጠይቃለን።",
        [
          "በቤተክርስቲያን ወይም በሊቃውንት የጸደቀ መርሐ ግብር",
          "የመዘምራን እና የተናጋሪዎች ማስተባበር",
          "የመድረክ ወይም የዐውደ ርእይ አቀማመጥ",
          "ለጎብኚዎች መረጃ",
        ],
      ],
      om: [
        "Sagantaa Aadaa Amantii",
        "Galgala faarfannaa, agarsiisaa fi qophii hambaa kan namoota aadaa beekaniin mirkanaa'e.",
        "Aadaan amantii sirriitti dhiyaachuu qaba. Sagantaan osoo hin beeksifamin dura manni kiristaanaa yookaan hayyoonni itti gaafatamummaa qaban akka mirkaneessan ni gaafanna.",
        [
          "Sagantaa mana kiristaanaa yookaan hayyootaan mirkanaa'e",
          "Qindoomina faarfattootaa fi dubbattootaa",
          "Teessuma waltajjii yookaan agarsiisaa",
          "Odeeffannoo daawwattootaaf",
        ],
      ],
    },
  },
  // 5.5 Event production and coordination
  {
    slug: "concept-development-design",
    category: "event-production-coordination",
    text: {
      en: [
        "Event Concept Development and Design",
        "One idea that connects the invitation, the room and the programme.",
        "We turn your wishes into a clear concept with colours, materials and drawings, so that you can decide before anything is ordered.",
        [
          "Concept and mood images",
          "Colours and materials",
          "Room drawings",
          "Changes until you agree",
        ],
      ],
      am: [
        "የዝግጅት ሐሳብ ማዳበር እና ንድፍ",
        "ጥሪውን፣ አዳራሹን እና መርሐ ግብሩን የሚያገናኝ አንድ ሐሳብ።",
        "ማንኛውም ነገር ከመታዘዙ በፊት እንድትወስኑ ፍላጎታችሁን ቀለሞች፣ ቁሳቁሶች እና ሥዕላዊ መግለጫዎች ወዳሉት ግልጽ ሐሳብ እንለውጣለን።",
        ["ሐሳብ እና ማሳያ ምስሎች", "ቀለሞች እና ቁሳቁሶች", "የአዳራሽ ንድፍ", "እስክትስማሙ ድረስ ማሻሻያ"],
      ],
      om: [
        "Yaadaa fi Saxaxa Qophii",
        "Yaada tokko kan waamicha, galmaa fi sagantaa walitti hidhu.",
        "Wanti tokko osoo hin ajajamin dura akka murteessitaniif fedhii keessan gara yaada ifaa halluu, meeshaa fi kaasaa qabutti ni jijjiirra.",
        [
          "Yaadaa fi suuraa agarsiisaa",
          "Halluu fi meeshaalee",
          "Kaasaa galmaa",
          "Fooyya'iinsa hanga waliigaltanitti",
        ],
      ],
    },
  },
  {
    slug: "stage-venue-design",
    category: "event-production-coordination",
    text: {
      en: [
        "Stage and Venue Design",
        "A stage everyone can see and a room where people move easily.",
        "We measure the venue, plan the stage and the seating, and work with builders on safe, clean structures.",
        [
          "Venue visit and measurements",
          "Stage and seating plan",
          "Coordination of builders and decorators",
          "Check of entrances and exits",
        ],
      ],
      am: [
        "የመድረክ እና የቦታ ንድፍ",
        "ሁሉም የሚያየው መድረክ እና ሰዎች በቀላሉ የሚንቀሳቀሱበት አዳራሽ።",
        "ቦታውን እንለካለን፣ መድረኩን እና መቀመጫውን እናቅዳለን፣ ደኅንነቱ የተጠበቀ እና ንጹሕ ግንባታ እንዲኖር ከሠሪዎች ጋር እንሠራለን።",
        [
          "የቦታ ጉብኝት እና ልኬት",
          "የመድረክ እና የመቀመጫ እቅድ",
          "የግንበኞች እና የአስዋቢዎች ማስተባበር",
          "የመግቢያ እና የመውጫ ፍተሻ",
        ],
      ],
      om: [
        "Saxaxa Waltajjii fi Bakkaa",
        "Waltajjii namni hundi argu fi galma namoonni salphaatti keessa socho'an.",
        "Bakka ni safarra, waltajjii fi teessoo ni karoorsina, ijaarsa nagaa fi qulqulluu ta'eef ogeessota waliin hojjenna.",
        [
          "Daawwannaa fi safara bakkaa",
          "Karoora waltajjii fi teessoo",
          "Qindoomina ijaartotaa fi miidhagsitootaa",
          "Mirkaneessa karaa seensaa fi ba'uu",
        ],
      ],
    },
  },
  {
    slug: "sound-lighting-led-av",
    category: "event-production-coordination",
    text: {
      en: [
        "Sound, Lighting, LED and Audiovisual Coordination",
        "Speech that is easy to hear and light that suits the moment.",
        "We choose equipment for the size of the place and the kind of event, and we test it with the technicians before the guests arrive.",
        [
          "Equipment list for the place",
          "Coordination of technicians",
          "LED screens and presentations",
          "Sound and light test before the event",
        ],
      ],
      am: [
        "የድምፅ፣ የመብራት፣ የLED እና የምስል ማስተባበር",
        "በቀላሉ የሚሰማ ንግግር እና ለወቅቱ የሚስማማ መብራት።",
        "ለቦታው ስፋት እና ለዝግጅቱ ዓይነት የሚስማማ መሣሪያ እንመርጣለን፤ እንግዶች ከመድረሳቸው በፊትም ከቴክኒሻኖች ጋር እንሞክረዋለን።",
        [
          "ለቦታው የመሣሪያ ዝርዝር",
          "የቴክኒሻኖች ማስተባበር",
          "የLED ማያዎች እና ማቅረቢያዎች",
          "ከዝግጅቱ በፊት የድምፅ እና የመብራት ሙከራ",
        ],
      ],
      om: [
        "Qindoomina Sagalee, Ibsaa, LED fi Suur-sagalee",
        "Haasaa salphaatti dhagahamu fi ibsaa yeroo sanaaf ta'u.",
        "Meeshaa bal'ina bakkaa fi gosa qophii waliin deemu ni filanna; keessummoonni dhufuun dura teeknishaanota waliin ni yaalla.",
        [
          "Tarree meeshaa bakka sanaaf",
          "Qindoomina teeknishaanotaa",
          "Iskiriinii LED fi dhiyeessii",
          "Yaalii sagalee fi ibsaa qophii dura",
        ],
      ],
    },
  },
  {
    slug: "programme-development",
    category: "event-production-coordination",
    text: {
      en: [
        "Programme Development",
        "A programme with a clear order, realistic times and no long gaps.",
        "We write the running order minute by minute, agree on it with speakers and hosts, and keep one updated version for everyone.",
        [
          "Running order with times",
          "Notes for hosts and speakers",
          "Plan for delays",
          "Printed and digital versions",
        ],
      ],
      am: [
        "የመርሐ ግብር ዝግጅት",
        "ግልጽ ቅደም ተከተል፣ ሊተገበር የሚችል ሰዓት እና ረጅም ክፍተት የሌለው መርሐ ግብር።",
        "ቅደም ተከተሉን በደቂቃ ደረጃ እንጽፋለን፣ ከተናጋሪዎች እና ከመድረክ መሪዎች ጋር እንስማማለን፣ ለሁሉም አንድ የተሻሻለ ቅጂ እንይዛለን።",
        [
          "ሰዓት ያለው ቅደም ተከተል",
          "ለመድረክ መሪዎች እና ለተናጋሪዎች ማስታወሻ",
          "ለመዘግየት የሚሆን እቅድ",
          "የታተመ እና ዲጂታል ቅጂ",
        ],
      ],
      om: [
        "Qophii Sagantaa",
        "Sagantaa tartiiba ifaa, yeroo hojiirra ooluu danda'uu fi addaan cituu dheeraa hin qabne.",
        "Tartiiba daqiiqaa daqiiqaan ni barreessina, dubbattootaa fi keessummeessitoota waliin ni waliigalla, hundaaf garagalcha haaromfame tokko ni qabanna.",
        [
          "Tartiiba yeroo qabu",
          "Yaadannoo keessummeessitootaa fi dubbattootaaf",
          "Karoora yeroo turuuf",
          "Garagalcha maxxanfamaa fi dijitaalaa",
        ],
      ],
    },
  },
  {
    slug: "technical-production-coordination",
    category: "event-production-coordination",
    text: {
      en: [
        "Technical and Production Coordination",
        "Power, equipment, transport and set-up in one technical plan.",
        "Several technical teams often work in the same place. We plan who enters when, where the power comes from and who is responsible for each task.",
        [
          "Technical plan and contact list",
          "Delivery and set-up times",
          "Power and backup needs",
          "Orderly removal after the event",
        ],
      ],
      am: [
        "የቴክኒክ እና የምርት ማስተባበር",
        "የኤሌክትሪክ ኃይል፣ መሣሪያ፣ መጓጓዣ እና ተከላ በአንድ የቴክኒክ እቅድ።",
        "ብዙ የቴክኒክ ቡድኖች ብዙ ጊዜ በአንድ ቦታ ይሠራሉ። ማን መቼ እንደሚገባ፣ ኃይሉ ከየት እንደሚመጣ እና ለእያንዳንዱ ሥራ ኃላፊው ማን እንደሆነ እናቅዳለን።",
        [
          "የቴክኒክ እቅድ እና የተጠሪዎች ዝርዝር",
          "የማድረሻ እና የተከላ ሰዓት",
          "የኤሌክትሪክ እና የመጠባበቂያ ፍላጎት",
          "ከዝግጅቱ በኋላ ሥርዓት ያለው ማንሣት",
        ],
      ],
      om: [
        "Qindoomina Teeknikaa fi Oomishaa",
        "Humna ibsaa, meeshaa, geejjibaa fi dhaabbii karoora teeknikaa tokkoon.",
        "Gareen teeknikaa hedduun yeroo baay'ee bakka tokkotti hojjetu. Eenyu yoom akka seenu, humni eessaa akka dhufuu fi hojii hundaaf eenyu akka itti gaafatamu ni karoorsina.",
        [
          "Karoora teeknikaa fi tarree qunnamtii",
          "Yeroo geessuu fi dhaabuu",
          "Barbaachisummaa humna ibsaa fi kan qabannoo",
          "Qophii booda sirnaan kaasuu",
        ],
      ],
    },
  },
  {
    slug: "event-execution-supervision",
    category: "event-production-coordination",
    text: {
      en: [
        "Event Execution and Supervision",
        "A responsible team on site from set-up to closing.",
        "You may already have a plan and only need people to carry it out. We take over your plan, check it with you and lead the event on the day.",
        [
          "Hand-over meeting before the event",
          "Supervision of set-up",
          "Lead on site during the event",
          "Closing check of the venue",
        ],
      ],
      am: [
        "የዝግጅት አፈጻጸም እና ክትትል",
        "ከዝግጅቱ ጅማሬ እስከ መዝጊያ ድረስ በቦታው ኃላፊነት ያለው ቡድን።",
        "እቅድ ሊኖራችሁ እና የሚያስፈጽሙ ሰዎች ብቻ ሊያስፈልጓችሁ ይችላሉ። እቅዳችሁን ተረክበን፣ ከእናንተ ጋር ፈትሸን፣ በዕለቱ ዝግጅቱን እንመራለን።",
        [
          "ከዝግጅቱ በፊት የርክክብ ስብሰባ",
          "የተከላ ክትትል",
          "በዝግጅቱ ወቅት በቦታው መምራት",
          "የቦታው የመዝጊያ ፍተሻ",
        ],
      ],
      om: [
        "Raawwii fi Hordoffii Qophii",
        "Dhaabbii irraa hanga cufiinsaatti garee itti gaafatamummaa qabu bakka sanatti.",
        "Tarii karoora qabdu; namoota raawwatan qofa isin barbaachisa ta'a. Karoora keessan fudhannee, isin waliin mirkaneessinee, guyyaa sana qophii ni hogganna.",
        [
          "Walga'ii harka wal-fuudhinsaa qophii dura",
          "Hordoffii dhaabbii",
          "Hogganuu bakka qophii yeroo qophii",
          "Mirkaneessa cufiinsaa bakka sanaa",
        ],
      ],
    },
  },
];

/** English summaries of the first seed. Rows still holding them are updated. */
export const OLD_SEED_SUMMARIES = [
  "End-to-end coordination of church liturgy timing, bridal procession, Melsi hospitality, and reception design.",
  "Thoughtful planning for 40-day and 80-day christenings honoring Orthodox traditions and family warmth.",
  "Respectful, calm execution for Mahiber, Senbete, milestone anniversaries, and memorial Tezkar gatherings.",
  "Structured logistics for parish feasts, fellowships, and community gatherings.",
  "Remote-friendly planning for families abroad hosting celebrations in Ethiopia or internationally.",
];

/** Categories of the first seed, replaced by the five categories of the brief. */
export const REPLACED_CATEGORY_SLUGS = [
  "baptism-christening",
  "religious-family-celebrations",
  "church-community-events",
  "diaspora-destination-coordination",
];

export const DUPLICATE_SERVICE = {
  old: "diaspora-destination-coordination",
  keep: "diaspora-destination-event-coordination",
};
