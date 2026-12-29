import type { LocaleOverlay } from "./types";

/**
 * Swedish CMS content overlay. Deep-merged over the English CMS result at
 * render time (src/lib/cms/localized.ts) — never edited via /admin.
 * Brand, project and person names stay untranslated by omission (those
 * fields aren't part of LocaleOverlay at all). Arrays merge over the English
 * array's length, so headline lines and paragraphs must match its count.
 * Journal posts are published in English only.
 */
export const sv: LocaleOverlay = {
  services: {
    branding: {
      title: "Varumärke & visuell identitet",
      summary:
        "Vi bygger varumärken som folk känner igen och minns, från den första idén till en visuell identitet som fungerar överallt.",
      capabilities: [
        "Varumärkesstrategi & positionering",
        "Namngivning & budskap",
        "Logotyp & identitetssystem",
        "Art direction & riktlinjer",
        "Designsystem för varumärket",
      ],
      ctaLabel: "Utforska varumärke",
    },
    "web-app": {
      title: "Webb- & apputveckling",
      summary:
        "Webbplatser och webbappar byggda kring ditt företag, gjorda för att fungera smidigt för dina kunder och vara enkla att hantera när du växer.",
      capabilities: [
        "UX- & UI-design",
        "Next.js-/React-utveckling",
        "Headless CMS-integration",
        "Designsystem & komponenter",
        "Prestanda & Core Web Vitals",
      ],
      ctaLabel: "Utforska utveckling",
    },
    "social-marketing": {
      title: "Sociala medier & digital marknadsföring",
      summary:
        "Innehåll och kampanjer som får ditt företag att synas, når rätt människor och ger dem en anledning att agera.",
      capabilities: [
        "Kanal- & innehållsstrategi",
        "Betald social & sök",
        "Community management",
        "Analys & rapportering",
        "Kampanjoptimering",
      ],
      ctaLabel: "Utforska marknadsföring",
    },
    "content-advertising": {
      title: "Innehållsproduktion & reklam",
      summary:
        "Från foto och film till motion och reklam skapar vi innehåll som väcker dina idéer till liv och ger människor en anledning att lägga märke till dem.",
      capabilities: ["Kreativa koncept", "Foto & film", "Motion & animation", "Copywriting", "Produktionsledning"],
      ctaLabel: "Utforska innehåll",
    },
  },
  projects: {
    balkanbee: {
      category: "Varumärke & visuell identitet",
      description:
        "BalkanBee är en marknadsplats för begagnat som förbinder köpare och säljare över hela Balkan: en plattform, många länder, inga gränser. Vi gav den en identitet som matchar, med ett bikakemärke byggt kring ett paket, en varm palett från rött till bärnsten och en röst som sammanfattas i tre ord: ”built for trade.”",
      content:
        "En marknadsplats som den här bygger på förtroende mellan människor som aldrig har träffats. Varumärket behövde därför kännas pålitligt och vänligt, och vara enkelt nog att fungera i varje land.\n\nMärket utgår från ögonblicket plattformen finns till för, ett paket som byter ägare. Det förenar ett paket, en bikaka, ett bi och en pratbubbla, uppbyggt på ett geometriskt rutnät så att det håller sig tydligt från en appikon på en klocka till en reklamtavla. Runt det tog vi fram färgpaletten, typografin och logotypvarianter för alla användningar.\n\nDärifrån löper identiteten genom mobilappens skärmar och sociala medier, och vi visade den i stort format i utomhusreklam: reklamtavlor, busshållplatser och digitala skärmar.",
      services: ["Varumärkesstrategi", "Logotyp & visuell identitet", "Sociala medier"],
    },
    "as-med-healthcare-management-system": {
      category: "Webbapp",
      description:
        "Ett skräddarsytt system för vårdadministration åt AS-MED som samlar patientjournaler, klinisk dokumentation, ICD-10-kodning, analys och säker granskningsloggning i en plattform.",
      content:
        "AS-MED behövde en säker plats för sina medicinska uppgifter och allt teamet gör med dem.\n\nAnvändarna loggar in till en översiktspanel och går därifrån vidare till patienthanteringen, där journaler och klinisk dokumentation ligger sida vid sida. Diagnoser kodas enligt ICD-10 på samma ställe, en analyspanel gör om uppgifterna till siffror som teamet kan agera på, och en logg registrerar varje ändring så att känslig information förblir spårbar.\n\nVi designade och byggde systemet enbart för AS-MED. Därför följer det teamets eget sätt att arbeta, i stället för att teamet ska anpassa sig till en standardprodukt.",
      services: ["Webbapp"],
    },
    "leo-gmbh": {
      category: "Webbutveckling & underhåll",
      description:
        "En modern webbplats för ett bygg- och renoveringsföretag i Wien, byggd för att tydligt presentera Leo GmbH:s tjänster, projekt och expertis.",
      content:
        "Målet var enkelt: besökare ska snabbt förstå vad Leo GmbH gör och hitta vägen till att ta kontakt.\n\nWebbplatsen börjar med en startsida som presenterar företaget, följd av en del om företaget och dess tjänster, en sida med vanliga frågor som besvarar frågorna innan de ställs, och en kontaktsida. Varje sida är responsiv och fungerar lika bra i mobilen som på datorn.\n\nArbetet slutade inte vid lanseringen: vi fortsätter att utveckla och underhålla webbplatsen och håller den aktuell i takt med att företaget växer.",
      services: ["Webbdesign", "Webbutveckling", "Responsiv design"],
    },
    "pixel-print": {
      category: "Varumärke & visuell identitet",
      description:
        "En komplett visuell identitet för Pixel Print, byggd kring en distinkt logotyp, ett flexibelt färgsystem och en enhetlig uppsättning varumärkestillämpningar.",
      content:
        "Pixel Print är ett tryckeri från Mitrovica i Kosovo, så dess eget varumärke måste se rätt ut på varje yta det trycker. Vi utgick från ett designbrief och byggde identiteten därifrån.\n\nLogotypen är uppbyggd på ett konstruktionsrutnät och har varianter för olika användningar, samlade i en grafisk manual tillsammans med en flexibel färgpalett och ett varumärkesmönster. Sedan förde vi ut identiteten på visitkort, kuvert, mappar, anteckningsböcker och pennor, förpackningar, papperspåsar, tygkassar, namnbrickor för evenemang, tyg och Instagram.\n\nResultatet är ett varumärke som ser likadant ut på ett visitkort, en levererad beställning och ett inlägg i sociala medier.",
      services: ["Varumärkesstrategi", "Logotypdesign", "Visuell identitet", "Varumärkestillämpningar", "Tryckdesign"],
    },
    "summit-balkans": {
      category: "Varumärke & visuell identitet",
      description:
        "En komplett varumärkesidentitet för Summit Balkans, ett varumärke byggt kring äventyr, upptäckt och Balkans natur. Vi utvecklade det från grunden: visuell identitet, logotypsystem, typografi, färgpalett och kreativ riktning, enhetligt i både digitala och fysiska kontaktpunkter.",
      content:
        "Berglogotypen har en huvudversion och responsiva versioner för mindre storlekar, plus varianter för äventyr vid floder, i berg och på leder, så att varje slags tur bär sitt eget tecken inom ett och samma varumärke. Paletten parar grönt och orange med svart och vitt, och typografin är satt i Inter.\n\nUte i naturen bärs identiteten av ett profilerat äventyrsfordon, hjälmar och flaggor; för gästerna finns visitkort med QR-kod för bokning, anteckningsböcker, pins och klistermärken. På leden eller på nätet ser Summit Balkans ut som samma varumärke.",
      services: ["Visuell identitet", "Logotypsystem", "Typografi", "Färgpalett", "Kreativ riktning"],
    },
    "d12-construction-engineering-brand-identity": {
      category: "Varumärke & visuell identitet",
      description:
        "Varumärkesidentitet och visuell riktning för D12 Construction & Engineering: en modern, strukturerad och distinkt identitet som speglar företagets fokus på bygg och ingenjörskonst.",
      content:
        "Ett byggföretag bedöms efter hur stabilt dess arbete ser ut, och varumärket skulle säga samma sak. Identiteten är uppbyggd kring en geometrisk symbol med texten D12, ritad på ett konstruktionsrutnät, med en fullständig logotyp och en liggande variant för olika ytor.\n\nSedan tog vi den dit ett byggföretag syns: banderoller och byggstaket på arbetsplatsen, byggnadens fasad, affischer, visitkort och tygkassar, och på nätet på företagets Facebooksida och i mobilen. Var man än möter D12 ser varumärket genomtänkt och enhetligt ut.",
      services: ["Varumärkesidentitet", "Visuell riktning"],
    },
  },
  homepage: {
    hero: {
      label: "Kreativ digitalbyrå",
      headline: ["Åh titta,", "du hittade oss"],
      supporting: "Kreativt tänkt. Digitalt gjort.",
      primaryCta: { label: "Starta ett projekt", href: "/contact" },
      secondaryCta: { label: "Se våra arbeten", href: "/work" },
    },
    intro: {
      label: "Varför ett team",
      statement:
        "Från hur ditt företag ser ut till hur det fungerar och blir uppmärksammat, allt samlas under ett tak.",
      body: "Färre överlämningar, en standard och arbete som hänger ihop eftersom samma människor har gjort det.",
    },
    services: {
      label: "Vad vi gör",
      headline: "Ett team. Fyra discipliner.",
      supporting:
        "De flesta projekt behöver mer än en, så att ditt varumärke, din webbplats och dina kampanjer ser ut och låter som att de hör ihop.",
    },
    approach: {
      label: "MTC:s arbetssätt",
      headline: ["Strategi först.", "Kreativitet alltid.", "Byggt för att prestera."],
    },
    whyPoints: [
      {
        id: "think",
        title: "Tänk",
        body: "Strategi, research och positionering, klart före det första designbeslutet.",
      },
      {
        id: "make",
        title: "Skapa",
        body: "Varumärke, design, innehåll och digitala upplevelser, byggda med avsikt.",
      },
      {
        id: "move",
        title: "Agera",
        body: "Lansera, sprid, annonsera och mät, och fortsätt sedan förbättra.",
      },
    ],
    howWeWork: {
      label: "Hur vi arbetar",
      headline: "En tydlig process, från första samtalet till lansering.",
      supporting: "Fyra steg, och ett team med dig hela vägen.",
    },
    process: [
      {
        id: "discover",
        number: "01",
        title: "Upptäck",
        body: "Vi lär känna ditt företag, dina mål och de människor du vill nå.",
      },
      {
        id: "define",
        number: "02",
        title: "Definiera",
        body: "Vi tar fram riktningen, gör upp planen och ser till att alla är överens.",
      },
      {
        id: "create",
        number: "03",
        title: "Skapa",
        body: "Från det visuella till webbplatsen och innehållet för vi ihop alla delar.",
      },
      {
        id: "launch",
        number: "04",
        title: "Lansera",
        body: "Vi släpper ut det, ser vad som fungerar och fortsätter att göra det bättre.",
      },
    ],
    testimonialsIntro: {
      label: "Kundröster",
      headline: "Med våra kunders ord.",
    },
    finalCta: {
      headline: "Har du ett projekt i åtanke?",
      supporting: "Välj vad du behöver, så tar vi det därifrån.",
      primaryCta: { label: "Starta ett projekt", href: "/contact" },
    },
    seo: {
      seoTitle: "MTC | Kreativ digitalbyrå",
      metaDescription:
        "MTC är en kreativ digitalbyrå för varumärke, webbplatser, sociala medier och innehåll. Ett team, från första idé till lanseringsdagen.",
      noindex: false,
    },
  },
  studio: {
    intro: {
      label: "Studio",
      headline: ["En kreativ och", "digital studio."],
      supporting: "Vi bygger varumärken, digitala produkter och innehållet som bär dem.",
    },
    about: {
      label: "Studion",
      body: [
        "MTC samlar varumärke, webb, sociala medier och innehåll under ett tak. Ett team ansvarar för hela resultatet, inte en kedja av separata leverantörer.",
        "Strategin formar varumärket, varumärket formar webbplatsen och webbplatsen ger ditt innehåll en plats att leva. Varje disciplin gör nästa starkare.",
      ],
    },
    capabilities: {
      label: "Kompetenser",
      supporting: "Fyra discipliner som arbetar som en.",
    },
    principles: {
      label: "Principer",
      items: [
        { id: "clarity", title: "Tydlighet", body: "Säg mindre, mena mer. Varje val har ett skäl." },
        {
          id: "strategy",
          title: "Strategi först",
          body: "Vi landar positioneringen före det första designbeslutet.",
        },
        {
          id: "creativity",
          title: "Kreativitet alltid",
          body: "Arbete som förtjänar uppmärksamhet i stället för att bara fylla ut.",
        },
        {
          id: "execution",
          title: "Byggt för att leverera",
          body: "Designat och byggt för att hålla i verkligheten.",
        },
      ],
    },
    seo: {
      seoTitle: "Studio | MTC",
      metaDescription:
        "MTC är en kreativ och digital studio: varumärke, webb- och apputveckling, sociala medier och innehåll, byggt som ett system.",
      noindex: false,
    },
  },
};
