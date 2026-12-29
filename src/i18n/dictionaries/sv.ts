import type { Dictionary } from "./en";

/** Swedish UI-chrome strings. Typed against `Dictionary` — a missing key is a compile error. */
export const sv: Dictionary = {
  meta: {
    titleSuffix: "Kreativ digitalbyrå",
    tagline:
      "En kreativ digitalbyrå. Varumärke, webbplatser, sociala medier och innehåll under ett tak.",
    description:
      "MTC är en kreativ digitalbyrå för varumärke, webbplatser, sociala medier och innehåll. Ett team, från första idé till lansering.",
    ogHeadline: "Vi gör varumärken omöjliga att ignorera.",
  },
  nav: {
    logoAriaLabel: "MTC, startsida",
    primaryAriaLabel: "Huvudmeny",
    primaryMobileAriaLabel: "Huvudmeny (mobil)",
    work: "Arbeten",
    services: "Tjänster",
    studio: "Studio",
    journal: "Journal",
    faq: "Vanliga frågor",
    contact: "Kontakt",
    startAProject: "Starta ett projekt",
    closeMenu: "Stäng menyn",
    languageSwitcherAriaLabel: "Språk",
    menu: "Meny",
    dockAriaLabel: "Snabbnavigering",
  },
  footer: {
    contactHeading: "Kontakt",
    exploreHeading: "Utforska",
    legalHeading: "Juridiskt",
    followHeading: "Följ oss",
    contactLabel: "Kontakt",
    privacyPolicy: "Integritetspolicy",
    termsAndConditions: "Användarvillkor",
    cookiePolicy: "Cookiepolicy",
    refundPolicy: "Återbetalning",
    dataRequest: "Dina uppgifter",
    legalNotice: "Juridisk information",
    cookieSettings: "Cookieinställningar",
    registrationNumber: "Reg.nr",
    fiscalNumber: "Skattenr.",
    vatNumber: "Momsreg.nr",
    allRightsReserved: "Alla rättigheter förbehållna.",
    signOff: "Låt oss skapa något som spelar roll.",
    backToTop: "Till toppen",
    openForProjects: "Öppna för nya projekt",
    hey: "hej!",
  },
  contactForm: {
    nameRequired: "Ange ditt namn.",
    emailRequired: "Ange din e-postadress.",
    emailInvalid: "Ange en giltig e-postadress.",
    phoneInvalid: "Ange ett giltigt telefonnummer.",
    messageRequired: "Ange minst 20 tecken.",
    successLabel: "Meddelandet har skickats",
    successMessage: "Tack. Vi hör av oss snart.",
    nameLabel: "Namn",
    emailLabel: "E-post",
    companyLabel: "Företag",
    phoneLabel: "Telefon",
    servicesLabel: "Vad behöver du?",
    servicesHint: "Välj en eller flera tjänster, eller lämna det öppet.",
    messageLabel: "Meddelande",
    optionalSuffix: "(valfritt)",
    messagePlaceholder: "Några meningar om projektet, din tidsplan och allt vi bör veta.",
    sending: "Skickar …",
    send: "Skicka meddelande",
    sendFailure: "Vi kunde inte skicka ditt meddelande just nu. Försök igen om en liten stund.",
    consentBefore: "Jag är 16 år eller äldre och har läst ",
    consentLink: "integritetspolicyn",
    consentAfter: ".",
    consentRequired: "Bekräfta detta för att skicka ditt meddelande.",
  },
  home: {
    workHeadline: "Senaste arbeten",
    workSupporting: "Några saker vi har haft fullt upp med att skapa.",
    workCountOne: "{count} fallstudie",
    workCountOther: "{count} fallstudier",
    workAll: "Se alla arbeten",
    servicesIncludes: "Det här ingår",
    servicesSeenIn: "Syns i",
    trustedClientsAriaLabel: "Kunder",
    trustedByLabel: "Varumärken vi har arbetat med",
    journalHeadline: "Värt att veta",
    journalLede:
      "Korta texter om vad som förändras inom reklam, sök och sociala medier, och vad det betyder för ditt varumärke.",
    journalAll: "Alla anteckningar",
    copyEmail: "Kopiera e-post",
    copied: "Kopierad",
    statement:
      "Arbetet börjar med att förstå ditt företag, dina mål och de människor du vill nå. Därifrån planerar vi strategin, skapar ditt varumärke, din webbplats och ditt innehåll och för ihop allt inför lanseringen. Och när du väl är live håller vi koll på vad som fungerar och letar efter sätt att göra det ännu bättre.",
    stickers: {
      hello: "Säg hej!",
      ready: "Redo när du är det",
      languages: "EN · DE · SV",
    },
    wordsPrevious: "Föregående citat",
    wordsNext: "Nästa citat",
    wordsDraft: "Utkast",
  },
  work: {
    eyebrow: "Utvalda arbeten",
    title: "Senaste arbeten",
    intro: "Några saker vi har haft fullt upp med att skapa.",
    projectCountOne: "projekt",
    projectCountOther: "projekt",
    viewCaseStudy: "Se fallstudien",
    viewLiveSite: "Se webbplatsen",
    viewCaseStudyAriaLabel: "Se fallstudien: {title}",
    viewLiveSiteAriaLabel: "Se webbplatsen: {title}",
    metaTitle: "Arbeten: varumärken, webbplatser och webbappar | MTC",
    metaDescription:
      "Utvalda projekt från MTC: varumärkesidentiteter, webbplatser och webbappar för företag från Kosovo till Wien.",
    metaTitleSuffix: "Arbeten",
    backToWork: "Alla arbeten",
    allProjects: "Alla projekt",
    filterAll: "Alla",
    filterLabel: "Filtrera projekt efter disciplin",
    viewLabel: "Vy",
    viewIndex: "Index",
    viewGrid: "Rutnät",
    caseStudy: "Fallstudie",
    openPiece: "Öppna {title}",
    closeViewer: "Stäng",
    previousPiece: "Föregående",
    nextPiece: "Nästa",
    viewProject: "Se projektet",
  },
  projectDetail: {
    client: "Kund",
    servicesLabel: "Tjänster",
    year: "År",
    category: "Disciplin",
    website: "Webbplats",
    outcomes: "Resultat",
    moreProjects: "Fler arbeten",
    viewAll: "Alla arbeten",
    nextProject: "Nästa projekt",
  },
  journal: {
    title: "Journal",
    supporting:
      "Korta anteckningar om vad som förändras inom annonsering, sök och sociala medier, och vad det betyder för ditt företag.",
    entryCountOne: "artikel",
    entryCountOther: "artiklar",
    latest: "Senaste",
    readArticle: "Läs artikeln",
    read: "Läs",
    previous: "Äldre",
    next: "Nyare",
    backToJournal: "Alla artiklar",
    by: "Av {author}",
    metaTitle: "Journal: annonsering, sök och sociala medier | MTC",
    metaDescription:
      "Anteckningar från MTC om vad som förändras inom annonsering, sök och sociala medier, och vad det betyder för företag.",
    metaTitleSuffix: "Journal",
  },
  /** /faq: what clients ask before a project, answered from what the site already says. */
  faqPage: {
    metaTitle: "Vanliga frågor: projekt, priser och process | MTC",
    metaDescription:
      "Det kunder frågar innan ett projekt med MTC: vad vi gör, hur ett projekt går till, hur pris och betalning fungerar och hur du kommer igång.",
    eyebrow: "Vanliga frågor",
    title: "Frågor och svar.",
    supporting: "Det kunder oftast frågar innan vi börjar arbeta tillsammans.",
    items: [
      {
        question: "Vad gör MTC?",
        answer:
          "Vi är en kreativ digitalbyrå med fyra discipliner under ett tak: varumärke och visuell identitet, webb- och apputveckling, sociala medier och digital marknadsföring samt innehållsproduktion och annonsering. Du kan ge oss en av dem eller alla fyra, så att hur ditt företag ser ut, fungerar och syns kommer från ett och samma team.",
      },
      {
        question: "Hur går ett projekt till?",
        answer:
          "I fyra steg. Upptäck: vi lär känna ditt företag, dina mål och de människor du vill nå. Definiera: vi tar fram riktningen, gör upp planen och ser till att alla är överens. Skapa: från det visuella till webbplatsen och innehållet för vi ihop alla delar. Lansera: vi släpper ut det, ser vad som fungerar och fortsätter att göra det bättre.",
      },
      {
        question: "Vad kostar ett projekt?",
        answer:
          "Varje projekt prissätts för sig, eftersom allt vi gör görs på beställning. Innan arbetet börjar kommer vi skriftligen överens med dig om omfattning, pris och betalningsplan, i ett förslag, en offert eller ett avtal. Inga kostnader tillkommer utöver avtalet om du inte först har godkänt dem skriftligen.",
      },
      {
        question: "Hur fungerar betalningen?",
        answer:
          "Det skriftliga avtalet anger när varje betalning ska göras, till exempel en handpenning innan arbetet börjar och resten vid överenskomna delmål eller vid leverans. Ingenting säljs eller debiteras via den här webbplatsen. Kostnader från andra företag för ditt projekt, som domännamn, webbhotell, licenser eller annonsbudget hos Meta eller Google, följer de företagens egna regler.",
      },
      {
        question: "Hur lång tid tar ett projekt?",
        answer:
          "Det beror på projektet. En varumärkesidentitet, en webbplats och en skräddarsydd webbapp tar olika lång tid, så tidsplanen bestäms skriftligen innan arbetet börjar, tillsammans med omfattning, leveranser och pris.",
      },
      {
        question: "Bygger ni webbappar, inte bara webbplatser?",
        answer:
          "Ja. Utöver marknadsföringssajter designar och bygger vi webbappar med modern teknik (Next.js och React). Åt AS-MED byggde vi till exempel ett system för vårdadministration som samlar patientjournaler, klinisk dokumentation, ICD-10-kodning, analys och spårbar loggning i en plattform.",
      },
      {
        question: "Tar ni hand om webbplatsen efter lanseringen?",
        answer:
          "Ja. När du är live håller vi koll på vad som fungerar och letar efter sätt att göra det ännu bättre. Vidareutveckling och underhåll kan ingå i avtalet, som i vårt arbete för Leo GmbH i Wien.",
      },
      {
        question: "Kan ni sköta våra sociala medier och annonser?",
        answer:
          "Ja. Vi planerar och producerar löpande arbete i sociala och betalda medier utifrån en strategi med tydliga mål: kanal- och innehållsstrategi, betald social media och sökannonsering, communityhantering, analys och rapportering samt kampanjoptimering. Foton, film, rörlig grafik och texter till det gör vi också.",
      },
      {
        question: "Arbetar ni med kunder utanför Kosovo?",
        answer:
          "Ja. Vi arbetar med kunder i Kosovo och utomlands, till exempel Leo GmbH i Wien, och den här webbplatsen finns på engelska, tyska och svenska.",
      },
      {
        question: "Vad händer om jag behöver avbryta ett projekt?",
        answer:
          "Du kan avbryta när som helst genom att meddela oss skriftligen. Du betalar för arbetet som gjorts fram till dess och för kostnader vi redan har åtagit oss för din räkning, till exempel licenser du har godkänt, och vi betalar tillbaka det du har betalat i förskott för arbete vi inte har påbörjat. Detaljerna finns på sidan Återbetalning.",
      },
      {
        question: "Hur kommer vi igång?",
        answer:
          "Berätta vad du arbetar med via kontaktformuläret, mejl eller telefon. Ju mer sammanhang, desto bättre: vad du behöver, vad som redan finns och när du vill lansera. Sedan tar vi det därifrån.",
      },
    ],
    moreTitle: "Har du fler frågor?",
    moreBody: "Fråga oss direkt, vi hjälper gärna till.",
    moreCta: "Kontakta oss",
  },
  contactPage: {
    metaTitle: "Kontakt: starta ett projekt | MTC",
    metaDescription:
      "Berätta om ditt projekt. MTC är en kreativ digitalbyrå: varumärke, webbplatser, sociala medier och innehåll.",
    eyebrow: "Kontakt",
    title: "Låt oss prata.",
    supporting: "Berätta vad du arbetar med. Ju mer sammanhang, desto bättre.",
    direct: "Eller hör av dig direkt",
    emailLabel: "E-post",
    phoneLabel: "Telefon",
    followLabel: "Följ oss",
  },
  notFound: {
    errorLabel: "Fel 404",
    title: "Den här sidan finns inte här.",
    body: "Sidan du letade efter finns inte eller har flyttats.",
    backToHome: "Till startsidan",
    viewOurWork: "Se våra arbeten",
    homeAriaLabel: "MTC startsida",
  },
  misc: {
    skipToContent: "Hoppa till innehållet",
  },
  carousel: {
    theTeam: "Teamet",
    previousTeamMembers: "Föregående teammedlemmar",
    nextTeamMembers: "Nästa teammedlemmar",
  },
  consent: {
    regionLabel: "Val om cookies",
    title: "Ditt val om cookies",
    bodyBoth:
      "Med ditt godkännande använder vi Google Analytics för att se vilka sidor som hjälper och Meta Pixel för att mäta våra annonser. Inget av dem körs förrän du säger ja, och du kan ändra dig när som helst.",
    bodyAnalytics:
      "Med ditt godkännande använder vi Google Analytics för att se vilka sidor som hjälper. Det körs inte förrän du säger ja, och du kan ändra dig när som helst.",
    bodyMarketing:
      "Med ditt godkännande använder vi Meta Pixel för att mäta våra annonser. Det körs inte förrän du säger ja, och du kan ändra dig när som helst.",
    policyLink: "Cookiepolicy",
    acceptAll: "Godkänn alla",
    rejectAll: "Avvisa alla",
    choose: "Välj själv",
    save: "Spara mitt val",
    close: "Stäng",
    necessaryLabel: "Nödvändiga",
    necessaryText: "Kommer ihåg ditt val. Alltid på.",
    analyticsLabel: "Statistik",
    analyticsText: "Räknar besök och vilka sidor som läses, så att vi kan förbättra webbplatsen.",
    marketingLabel: "Marknadsföring",
    marketingText: "Visar oss om våra annonser på Facebook och Instagram leder hit.",
  },
  dataRequest: {
    metaTitle: "Dina uppgifter: kopia, rättelse, radering | MTC",
    metaDescription: "Be MTC om en kopia av dina personuppgifter, eller om att rätta eller radera dem.",
    eyebrow: "Integritet",
    title: "Dina uppgifter",
    intro:
      "Be om en kopia av de personuppgifter vi har om dig, eller be oss rätta eller radera dem. Vi svarar inom en månad, oftast mycket snabbare.",
    typeLabel: "Vad vill du att vi gör?",
    typeRequired: "Välj vad du vill att vi gör.",
    types: {
      access: "Skicka en kopia av mina uppgifter",
      correct: "Rätta mina uppgifter",
      delete: "Radera mina uppgifter",
      object: "Sluta använda mina uppgifter",
    },
    emailLabel: "E-postadressen du använde hos oss",
    detailsLabel: "Något vi bör veta",
    detailsHint: "Till exempel vilka uppgifter som ska rättas.",
    verifyNote:
      "För att skydda dina uppgifter agerar vi bara på förfrågningar från den e-postadress uppgifterna gäller, och vi kan be dig bekräfta att det är du.",
    send: "Skicka förfrågan",
    successLabel: "Förfrågan mottagen",
    successMessage: "Tack. Vi svarar dig via e-post inom en månad.",
    orEmail: "Du kan också skriva till oss på",
  },
};
