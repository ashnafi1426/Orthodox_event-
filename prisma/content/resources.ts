import type { Localized } from "./services";

/**
 * Practical planning guides. They contain organisation advice only.
 * Articles about traditions and doctrine stay hidden (see REVIEW_NEEDED)
 * until the client and a member of the clergy have written or approved them.
 */
export interface ResourceContent {
  slug: string;
  kind: "ARTICLE" | "GUIDE" | "CHECKLIST" | "FAQ";
  category: "planning-guides" | "orthodox-traditions";
  text: Localized<[title: string, excerpt: string, html: string]>;
}

export const BLOG_CATEGORIES: Array<{
  slug: string;
  order: number;
  title: Localized<string>;
}> = [
  {
    slug: "planning-guides",
    order: 1,
    title: {
      en: "Planning Guides",
      am: "የዝግጅት መመሪያዎች",
      om: "Qajeelfama Qophii",
    },
  },
  {
    slug: "orthodox-traditions",
    order: 2,
    title: {
      en: "Orthodox Traditions",
      am: "የኦርቶዶክስ ትውፊቶች",
      om: "Aadaa Ortodoksii",
    },
  },
];

const p = (t: string) => `<p>${t}</p>`;
const h = (t: string) => `<h2>${t}</h2>`;
const ul = (...items: string[]) =>
  `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

export const RESOURCES: ResourceContent[] = [
  {
    slug: "orthodox-wedding-planning-guide",
    kind: "GUIDE",
    category: "planning-guides",
    text: {
      en: [
        "Orthodox Wedding Planning Guide",
        "The order of decisions that makes wedding planning easier, starting with your church.",
        h("Start with your parish") +
          p(
            "Speak with your priest before you book anything. The parish tells you which dates are possible, what preparation is needed and which documents to bring."
          ) +
          h("Bring both families together") +
          p(
            "Meet early and agree on three things: the size of the wedding, the customs each family wants to keep, and who takes decisions."
          ) +
          h("Choose the places") +
          p(
            "Look for a reception venue only after the church date is confirmed. Check the distance from the church, parking, shade and space for elders."
          ) +
          h("Build your team") +
          p(
            "Choose catering, photography, music and transport. Ask each supplier for a written offer and share the church rules with them."
          ) +
          h("Invite and prepare") +
          p(
            "Send invitations when places and times are certain. Collect the answers in one list and use it for food, seating and transport."
          ),
      ],
      am: [
        "የኦርቶዶክስ ሠርግ ዝግጅት መመሪያ",
        "ከቤተክርስቲያናችሁ ጀምሮ የሠርግ ዝግጅትን የሚያቀል የውሳኔዎች ቅደም ተከተል።",
        h("ከአጥቢያችሁ ጀምሩ") +
          p(
            "ምንም ነገር ከመያዛችሁ በፊት ከካህናችሁ ጋር ተነጋገሩ። የትኞቹ ቀኖች እንደሚቻሉ፣ ምን ዓይነት ዝግጅት እንደሚያስፈልግ እና ምን ሰነድ ማምጣት እንዳለባችሁ አጥቢያው ይነግራችኋል።"
          ) +
          h("ሁለቱንም ቤተሰቦች አገናኙ") +
          p(
            "ቀደም ብላችሁ ተገናኙ እና በሦስት ነገሮች ተስማሙ፦ በሠርጉ ስፋት፣ እያንዳንዱ ቤተሰብ ሊጠብቀው በሚፈልገው ልማድ እና ውሳኔ በሚሰጠው ሰው።"
          ) +
          h("ቦታዎቹን ምረጡ") +
          p(
            "የግብዣ አዳራሽ የምትፈልጉት የቤተክርስቲያኑ ቀን ከተረጋገጠ በኋላ ይሁን። ከቤተክርስቲያኑ ያለውን ርቀት፣ የመኪና ማቆሚያውን፣ ጥላውን እና ለአረጋውያን የሚሆን ቦታን አረጋግጡ።"
          ) +
          h("ቡድናችሁን አደራጁ") +
          p(
            "ምግብ፣ ፎቶ፣ ሙዚቃ እና መጓጓዣ ምረጡ። ከእያንዳንዱ አቅራቢ የጽሑፍ የዋጋ ሐሳብ ጠይቁ፤ የቤተክርስቲያኑንም ደንብ አካፍሏቸው።"
          ) +
          h("ጥሪ እና ዝግጅት") +
          p(
            "ቦታው እና ሰዓቱ ሲረጋገጥ ጥሪዎችን ላኩ። ምላሾቹን በአንድ ዝርዝር ሰብስባችሁ ለምግብ፣ ለመቀመጫ እና ለመጓጓዣ ተጠቀሙበት።"
          ),
      ],
      om: [
        "Qajeelfama Qophii Cidha Ortodoksii",
        "Tartiiba murtii mana kiristaanaa keessan irraa jalqabee qophii cidhaa salphisu.",
        h("Mana kiristaanaa keessan irraa jalqabaa") +
          p(
            "Waan tokko osoo hin qabsiisin dura luba keessan waliin haasa'aa. Guyyoota kam akka danda'amu, qophii maalii akka barbaachisuu fi sanada maalii akka fiddan manni kiristaanaa isinitti hima."
          ) +
          h("Maatii lamaan walitti fidaa") +
          p(
            "Dursaa walga'aatii waan sadii irratti waliigalaa: bal'ina cidhaa, aadaa maatiin hundi eeguu barbaadu, fi nama murtii kennu."
          ) +
          h("Bakka filadhaa") +
          p(
            "Galma affeerraa kan barbaaddan erga guyyaan mana kiristaanaa mirkanaa'ee booda haa ta'u. Fageenya mana kiristaanaa irraa, bakka konkolaataa, gaaddisaa fi bakka maanguddootaa mirkaneessaa."
          ) +
          h("Garee keessan ijaaraa") +
          p(
            "Nyaata, suuraa, muuziqaa fi geejjiba filadhaa. Dhiyeessaa hunda irraa gatii barreeffamaan gaafadhaa; seera mana kiristaanaas itti himaa."
          ) +
          h("Affeeraa fi qophaa'aa") +
          p(
            "Bakkii fi yeroon yoo mirkanaa'e waamicha ergaa. Deebii tarree tokkotti walitti qabaatii nyaata, teessoo fi geejjibaaf itti fayyadamaa."
          ),
      ],
    },
  },
  {
    slug: "wedding-preparation-checklist",
    kind: "CHECKLIST",
    category: "planning-guides",
    text: {
      en: [
        "Wedding Preparation Checklist",
        "A list to print and tick off, in the order most families need it.",
        h("First steps") +
          ul(
            "Talk with your priest and agree on a possible date",
            "Agree on the guest number with both families",
            "Set a budget and choose who follows it",
            "Choose a planner or one responsible person"
          ) +
          h("When the date is confirmed") +
          ul(
            "Book the reception venue",
            "Choose catering, photography, music and transport",
            "Order clothing and leave time for changes",
            "Choose a digital invitation"
          ) +
          h("In the last weeks") +
          ul(
            "Send invitations and collect answers",
            "Write the programme and share it with everyone involved",
            "Confirm times with every supplier",
            "Prepare seating for clergy, elders and family"
          ) +
          h("The day before") +
          ul(
            "Check the venue and the equipment",
            "Prepare clothing, rings and documents",
            "Give one person all telephone numbers",
            "Rest"
          ),
      ],
      am: [
        "የሠርግ ዝግጅት ማረጋገጫ ዝርዝር",
        "አብዛኛው ቤተሰብ በሚያስፈልገው ቅደም ተከተል የተዘጋጀ፣ ታትሞ ምልክት የሚደረግበት ዝርዝር።",
        h("የመጀመሪያ እርምጃዎች") +
          ul(
            "ከካህናችሁ ጋር ተነጋግሮ በሚቻል ቀን መስማማት",
            "በእንግዶች ብዛት ከሁለቱም ቤተሰቦች ጋር መስማማት",
            "በጀት መወሰን እና የሚከታተለውን ሰው መምረጥ",
            "አዘጋጅ ወይም አንድ ኃላፊ መምረጥ"
          ) +
          h("ቀኑ ሲረጋገጥ") +
          ul(
            "የግብዣ አዳራሹን መያዝ",
            "ምግብ፣ ፎቶ፣ ሙዚቃ እና መጓጓዣ መምረጥ",
            "ልብስ ማዘዝ እና ለማስተካከያ ጊዜ መተው",
            "ዲጂታል ጥሪ መምረጥ"
          ) +
          h("በመጨረሻዎቹ ሳምንታት") +
          ul(
            "ጥሪ መላክ እና ምላሽ መሰብሰብ",
            "መርሐ ግብሩን ጽፎ ለሚመለከታቸው ሁሉ ማካፈል",
            "ከእያንዳንዱ አቅራቢ ጋር ሰዓት ማረጋገጥ",
            "ለካህናት፣ ለሽማግሌዎች እና ለቤተሰብ መቀመጫ ማዘጋጀት"
          ) +
          h("ከአንድ ቀን በፊት") +
          ul(
            "ቦታውን እና መሣሪያዎቹን መፈተሽ",
            "ልብስ፣ ቀለበት እና ሰነድ ማዘጋጀት",
            "ሁሉንም ስልክ ቁጥሮች ለአንድ ሰው መስጠት",
            "ማረፍ"
          ),
      ],
      om: [
        "Tarree Mirkaneessa Qophii Cidhaa",
        "Tarree maxxanfamee mallattoo irra godhamu, tartiiba maatiin baay'een barbaaduun.",
        h("Tarkaanfii jalqabaa") +
          ul(
            "Luba keessan waliin haasa'aatii guyyaa danda'amu irratti waliigaluu",
            "Baay'ina keessummootaa irratti maatii lamaan waliin waliigaluu",
            "Baajata murteessuu fi nama hordofu filachuu",
            "Qopheessaa yookaan nama itti gaafatamummaa qabu tokko filachuu"
          ) +
          h("Yeroo guyyaan mirkanaa'u") +
          ul(
            "Galma affeerraa qabachuu",
            "Nyaata, suuraa, muuziqaa fi geejjiba filachuu",
            "Uffata ajajuu fi yeroo sirreeffamaa dhiisuu",
            "Waamicha dijitaalaa filachuu"
          ) +
          h("Torban dhumaa keessatti") +
          ul(
            "Waamicha erguu fi deebii walitti qabuu",
            "Sagantaa barreessanii warra ilaallatu hundaaf qooduu",
            "Dhiyeessaa hunda waliin yeroo mirkaneessuu",
            "Teessoo luboota, maanguddootaa fi maatii qopheessuu"
          ) +
          h("Guyyaa tokko dura") +
          ul(
            "Bakkaa fi meeshaalee mirkaneessuu",
            "Uffata, amartii fi sanada qopheessuu",
            "Lakkoofsa bilbilaa hunda nama tokkotti kennuu",
            "Boqochuu"
          ),
      ],
    },
  },
  {
    slug: "wedding-programme-and-timeline",
    kind: "GUIDE",
    category: "planning-guides",
    text: {
      en: [
        "Wedding Programme and Timeline",
        "How to write a programme that keeps the day calm.",
        h("Begin with the church") +
          p(
            "Ask your parish for the start and the likely length of the service. Write this first; everything else is placed around it."
          ) +
          h("Add time between the parts") +
          p(
            "Greeting, photographs and transport take longer than most people expect. Leave a free period after each part of the day."
          ) +
          h("Plan the reception") +
          p(
            "Decide on the entrance, blessings, meal, speeches and music. Serve elders and children early."
          ) +
          h("Plan the Melsi separately") +
          p(
            "The Melsi has its own hosts, clothing and customs. Give it its own page in the programme."
          ) +
          h("Name one person for the time") +
          p(
            "One person follows the clock and speaks with suppliers. The couple and the parents should not have to do this."
          ),
      ],
      am: [
        "የሠርግ መርሐ ግብር እና የጊዜ ሰሌዳ",
        "ቀኑን የተረጋጋ የሚያደርግ መርሐ ግብር እንዴት እንደሚጻፍ።",
        h("ከቤተክርስቲያኑ ጀምሩ") +
          p(
            "የአገልግሎቱን መጀመሪያ እና የሚወስደውን ጊዜ አጥቢያችሁን ጠይቁ። ይህን አስቀድማችሁ ጻፉ፤ ሌላው ሁሉ በዙሪያው ይደራጃል።"
          ) +
          h("በክፍሎቹ መካከል ጊዜ ጨምሩ") +
          p(
            "ሰላምታ፣ ፎቶ እና መጓጓዣ ብዙ ሰው ከሚጠብቀው በላይ ጊዜ ይወስዳሉ። ከእያንዳንዱ ክፍል በኋላ ክፍት ጊዜ ተዉ።"
          ) +
          h("ግብዣውን አቅዱ") +
          p(
            "መግቢያውን፣ ምርቃቱን፣ ማዕዱን፣ ንግግሮቹን እና ሙዚቃውን ወስኑ። ሽማግሌዎችን እና ልጆችን አስቀድማችሁ አስተናግዱ።"
          ) +
          h("መልሱን ለብቻው አቅዱ") +
          p("መልስ የራሱ አስተናጋጆች፣ ልብስ እና ልማድ አለው። በመርሐ ግብሩ የራሱን ገጽ ስጡት።") +
          h("ሰዓት የሚከታተል አንድ ሰው ሰይሙ") +
          p(
            "አንድ ሰው ሰዓቱን ይከታተላል፤ ከአቅራቢዎችም ጋር ይነጋገራል። ሙሽሮቹ እና ወላጆቻቸው ይህን መሥራት የለባቸውም።"
          ),
      ],
      om: [
        "Sagantaa fi Yeroo Cidhaa",
        "Sagantaa guyyicha tasgabbeessu akkamitti akka barreessitan.",
        h("Mana kiristaanaa irraa jalqabaa") +
          p(
            "Jalqabaa fi turtii tajaajilaa mana kiristaanaa keessan gaafadhaa. Kana dursaa barreessaa; kan biraa hundi naannoo isaatti qindaa'a."
          ) +
          h("Kutaalee gidduutti yeroo dabalaa") +
          p(
            "Nagaan, suuraan fi geejjibni yeroo namni baay'een eegu caalaa fudhatu. Kutaa hunda booda yeroo duwwaa dhiisaa."
          ) +
          h("Affeerraa karoorsaa") +
          p(
            "Seensa, eebba, nyaata, haasaa fi muuziqaa murteessaa. Maanguddootaa fi ijoollee dursaa keessummeessaa."
          ) +
          h("Melsii kophaatti karoorsaa") +
          p(
            "Melsiin keessummeessitoota, uffataa fi aadaa mataa isaa qaba. Sagantaa keessatti fuula mataa isaa kennaaf."
          ) +
          h("Nama yeroo hordofu tokko moggaasaa") +
          p(
            "Namni tokko yeroo ni hordofa, dhiyeessitoota waliinis ni haasa'a. Misirroonnii fi warri isaanii kana hojjechuu hin qaban."
          ),
      ],
    },
  },
  {
    slug: "baptism-planning-guide",
    kind: "GUIDE",
    category: "planning-guides",
    text: {
      en: [
        "Baptism Planning Guide",
        "Practical preparation for the christening of your child and the family meal.",
        h("Talk with your parish first") +
          p(
            "Your priest explains the day, the preparation and the role of the godparent. Follow this guidance even when relatives remember it differently."
          ) +
          h("Prepare for the morning") +
          p(
            "Services often start early. Prepare the child's clothes, a warm blanket and transport the evening before."
          ) +
          h("Keep the group small in church") +
          p(
            "Ask the parish how many people can attend and whether photographs are allowed. Tell your guests in advance."
          ) +
          h("Plan the meal at home or in a hall") +
          p(
            "Choose a menu that fits the church calendar. Give the mother and the child a quiet room to rest."
          ),
      ],
      am: [
        "የክርስትና ዝግጅት መመሪያ",
        "ለልጃችሁ ክርስትና እና ለቤተሰብ ማዕድ ተግባራዊ ዝግጅት።",
        h("መጀመሪያ ከአጥቢያችሁ ጋር ተነጋገሩ") +
          p(
            "ቀኑን፣ ዝግጅቱን እና የክርስትና አባት ወይም እናት ድርሻን ካህናችሁ ያብራራሉ። ዘመዶች በተለየ መንገድ ቢያስታውሱም ይህን መመሪያ ተከተሉ።"
          ) +
          h("ለጠዋቱ ተዘጋጁ") +
          p(
            "አገልግሎቱ ብዙ ጊዜ በማለዳ ይጀምራል። የልጁን ልብስ፣ ሞቃት ብርድ ልብስ እና መጓጓዣ ከምሽቱ አዘጋጁ።"
          ) +
          h("በቤተክርስቲያን ያለውን ቁጥር አነስተኛ አድርጉ") +
          p(
            "ስንት ሰው መገኘት እንደሚችል እና ፎቶ እንደሚፈቀድ አጥቢያውን ጠይቁ። ለእንግዶቻችሁ አስቀድማችሁ ንገሩ።"
          ) +
          h("ማዕዱን በቤት ወይም በአዳራሽ አቅዱ") +
          p(
            "ከቤተክርስቲያን የቀን አቆጣጠር ጋር የሚስማማ ምግብ ምረጡ። ለእናቲቱ እና ለልጁ ጸጥ ያለ ማረፊያ ክፍል አዘጋጁ።"
          ),
      ],
      om: [
        "Qajeelfama Qophii Cuuphaa",
        "Qophii hojii kiristinnaa mucaa keessanii fi nyaata maatiif.",
        h("Dursaa mana kiristaanaa keessan waliin haasa'aa") +
          p(
            "Lubni keessan guyyaa, qophii fi gahee abbaa yookaan haadha kiristinnaa isiniif ibsa. Firri haala biraatiin yoo yaadates qajeelfama kana hordofaa."
          ) +
          h("Ganamaaf qophaa'aa") +
          p(
            "Tajaajilli yeroo baay'ee ganama barii jalqaba. Uffata mucaa, uffata qorraa fi geejjiba galgala dura qopheessaa."
          ) +
          h("Lakkoofsa nama mana kiristaanaa xiqqeessaa") +
          p(
            "Nama meeqatu argamuu akka danda'uu fi suurri akka hayyamamu mana kiristaanaa gaafadhaa. Keessummoota keessanitti dursaa himaa."
          ) +
          h("Nyaata manatti yookaan galmatti karoorsaa") +
          p(
            "Nyaata kaalaandarii mana kiristaanaa waliin deemu filadhaa. Haadhaa fi mucaaf kutaa boqonnaa callisaa qopheessaa."
          ),
      ],
    },
  },
  {
    slug: "event-planning-tips",
    kind: "ARTICLE",
    category: "planning-guides",
    text: {
      en: [
        "Event Planning Tips",
        "Small habits that make every family event easier.",
        h("Write one list") +
          p(
            "Keep all tasks, names and telephone numbers in one place that everyone can read."
          ) +
          h("Decide on the number of guests early") +
          p(
            "The guest number decides the place, the food and most of the cost."
          ) +
          h("Think of elders and children") +
          p(
            "Offer seats close to the entrance, shade, water and a quiet corner."
          ) +
          h("Check the calendar") +
          p(
            "Look at fasting periods, feast days, public holidays and the season before you fix a date."
          ) +
          h("Prepare for change") +
          p(
            "Have a plan for rain, for a power cut and for a supplier who arrives late."
          ),
      ],
      am: [
        "የዝግጅት እቅድ ምክሮች",
        "እያንዳንዱን የቤተሰብ ዝግጅት የሚያቀሉ ትንንሽ ልማዶች።",
        h("አንድ ዝርዝር ጻፉ") +
          p("ሁሉንም ሥራዎች፣ ስሞች እና ስልክ ቁጥሮች ሁሉም ሊያነበው በሚችል አንድ ቦታ አስቀምጡ።") +
          h("የእንግዶችን ብዛት ቀድማችሁ ወስኑ") +
          p("የእንግዶች ብዛት ቦታውን፣ ምግቡን እና አብዛኛውን ወጪ ይወስናል።") +
          h("ሽማግሌዎችን እና ልጆችን አስቡ") +
          p("ከመግቢያው አጠገብ መቀመጫ፣ ጥላ፣ ውኃ እና ጸጥ ያለ ቦታ አዘጋጁ።") +
          h("የቀን መቁጠሪያውን ተመልከቱ") +
          p("ቀን ከመቁረጣችሁ በፊት የጾም ወቅቶችን፣ በዓላትን፣ የሕዝብ በዓላትን እና የአየሩን ሁኔታ ተመልከቱ።") +
          h("ለለውጥ ተዘጋጁ") +
          p("ለዝናብ፣ ለመብራት መቋረጥ እና ለሚዘገይ አቅራቢ እቅድ ይኑራችሁ።"),
      ],
      om: [
        "Gorsa Karoora Qophii",
        "Amala xixiqqoo qophii maatii hunda salphisu.",
        h("Tarree tokko barreessaa") +
          p(
            "Hojii, maqaa fi lakkoofsa bilbilaa hunda bakka tokko namni hundi dubbisuu danda'u kaa'aa."
          ) +
          h("Baay'ina keessummootaa dursaa murteessaa") +
          p(
            "Baay'inni keessummootaa bakka, nyaataa fi baasii irra caalaa murteessa."
          ) +
          h("Maanguddootaa fi ijoollee yaadaa") +
          p(
            "Teessoo karaa seensaatti dhiyoo, gaaddisa, bishaanii fi bakka callisaa qopheessaa."
          ) +
          h("Kaalaandarii ilaalaa") +
          p(
            "Guyyaa murteessuun dura yeroo soomaa, ayyaanota, guyyaa boqonnaa ummataa fi haala qilleensaa ilaalaa."
          ) +
          h("Jijjiiramaaf qophaa'aa") +
          p(
            "Roobaaf, addaan cituu ibsaatii fi dhiyeessaa turuuf karoora qabaadhaa."
          ),
      ],
    },
  },
  {
    slug: "frequently-asked-questions",
    kind: "FAQ",
    category: "planning-guides",
    text: {
      en: [
        "Frequently Asked Questions",
        "Short answers about planning, invitations and working with us.",
        h("How do we begin?") +
          p(
            "Send the consultation form. We answer you personally and arrange a first conversation."
          ) +
          h("How far in advance should we contact you?") +
          p(
            "As early as you can, even when the date is not fixed. We tell you honestly if the time is too short."
          ) +
          h("Do you work with families who live abroad?") +
          p("Yes. We meet online and coordinate the work on site for you.") +
          h("Who decides about the church service?") +
          p(
            "The parish and its clergy decide. We take care of the practical arrangements around the service."
          ) +
          h("Can guests answer the digital invitation?") +
          p(
            "Yes. Guests can confirm on the invitation page, and the answers are collected in one list."
          ) +
          h("Will you publish our photographs?") +
          p(
            "Only if you give permission. You can also change your mind later."
          ),
      ],
      am: [
        "በተደጋጋሚ የሚጠየቁ ጥያቄዎች",
        "ስለ ዝግጅት፣ ስለ ጥሪዎች እና ከእኛ ጋር ስለመሥራት አጭር መልሶች።",
        h("እንዴት እንጀምራለን?") +
          p("የምክክር ቅጹን ላኩ። በግል መልስ እንሰጣችኋለን፤ የመጀመሪያ ውይይትም እናመቻቻለን።") +
          h("ምን ያህል ቀደም ብለን ማነጋገር አለብን?") +
          p("ቀኑ ባይቆረጥም እንኳ በተቻላችሁ መጠን ቀድማችሁ። ጊዜው በጣም አጭር ከሆነ በግልጽ እንነግራችኋለን።") +
          h("በውጭ ሀገር ከሚኖሩ ቤተሰቦች ጋር ትሠራላችሁ?") +
          p("አዎ። በበይነመረብ እንገናኛለን፤ በቦታው ያለውን ሥራም እናስተባብርላችኋለን።") +
          h("ስለ ቤተክርስቲያን አገልግሎቱ የሚወስነው ማን ነው?") +
          p(
            "የሚወስኑት አጥቢያው እና ካህናቱ ናቸው። እኛ በአገልግሎቱ ዙሪያ ያለውን ተግባራዊ ዝግጅት እንሠራለን።"
          ) +
          h("እንግዶች ለዲጂታል ጥሪው መልስ መስጠት ይችላሉ?") +
          p("አዎ። እንግዶች በጥሪው ገጽ ማረጋገጥ ይችላሉ፤ ምላሾቹም በአንድ ዝርዝር ይሰበሰባሉ።") +
          h("ፎቶዎቻችንን ታትማላችሁ?") +
          p("ፈቃድ ከሰጣችሁ ብቻ። በኋላም ሐሳባችሁን መቀየር ትችላላችሁ።"),
      ],
      om: [
        "Gaaffiiwwan Yeroo Baay'ee Gaafataman",
        "Deebii gabaabaa waa'ee qophii, waamichaa fi nu waliin hojjechuu.",
        h("Akkamitti jalqabna?") +
          p(
            "Unka marii ergaa. Dhuunfaan isiniif deebisnee haasaa jalqabaa ni mijeessina."
          ) +
          h("Yeroo hammam dursinee isin qunnamuu qabna?") +
          p(
            "Guyyaan yoo murtaa'uu baates hanga danda'ametti dursaa. Yeroon baay'ee gabaabaa yoo ta'e ifatti isinitti himna."
          ) +
          h("Maatii biyya alaa jiraatan waliin ni hojjettuu?") +
          p(
            "Eeyyee. Toora interneetiin wal arginee hojii bakka sanaa isiniif qindeessina."
          ) +
          h("Tajaajila mana kiristaanaa irratti eenyutu murteessa?") +
          p(
            "Kan murteessu mana kiristaanaa fi luboota isaati. Nuti qophii hojii naannoo tajaajilichaa ni hojjenna."
          ) +
          h("Keessummoonni waamicha dijitaalaaf deebii kennuu danda'uu?") +
          p(
            "Eeyyee. Keessummoonni fuula waamichaa irratti mirkaneessuu danda'u; deebiinis tarree tokkotti walitti qabama."
          ) +
          h("Suuraa keenya ni maxxansituu?") +
          p(
            "Yoo hayyama kennitan qofa. Booda yaada keessan jijjiiruu dandeessu."
          ),
      ],
    },
  },
];

/** Created for staff, hidden from visitors while the text is a placeholder. */
export const REVIEW_NEEDED: Array<{ slug: string; title: string }> = [
  {
    slug: "ethiopian-orthodox-wedding-traditions",
    title: "Ethiopian Orthodox Wedding Traditions",
  },
  {
    slug: "cultural-and-religious-event-information",
    title: "Cultural and Religious Event Information",
  },
];
