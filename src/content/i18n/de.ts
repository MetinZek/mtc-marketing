import type { LocaleOverlay } from "./types";

/**
 * German CMS content overlay. Deep-merged over the English CMS result at
 * render time (src/lib/cms/localized.ts) — never edited via /admin.
 * Brand, project and person names stay untranslated by omission (those
 * fields aren't part of LocaleOverlay at all). Arrays merge over the English
 * array's length, so headline lines and paragraphs must match its count.
 * Journal posts are published in English only.
 */
export const de: LocaleOverlay = {
  services: {
    branding: {
      title: "Branding & visuelle Identität",
      summary:
        "Wir schaffen Marken, die man erkennt und sich merkt, von der ersten Idee bis zu einer visuellen Identität, die überall funktioniert.",
      capabilities: [
        "Markenstrategie & Positionierung",
        "Naming & Botschaften",
        "Logo & Identitätssysteme",
        "Art Direction & Guidelines",
        "Designsysteme für die Marke",
      ],
      ctaLabel: "Branding entdecken",
    },
    "web-app": {
      title: "Web- & App-Entwicklung",
      summary:
        "Websites und Web-Apps, rund um Ihr Unternehmen gebaut: reibungslos für Ihre Kunden und leicht zu pflegen, während Sie wachsen.",
      capabilities: [
        "UX- & UI-Design",
        "Next.js-/React-Entwicklung",
        "Headless-CMS-Integration",
        "Designsysteme & Komponenten",
        "Performance & Core Web Vitals",
      ],
      ctaLabel: "Entwicklung entdecken",
    },
    "social-marketing": {
      title: "Social Media & digitales Marketing",
      summary:
        "Inhalte und Kampagnen, die Ihr Unternehmen sichtbar machen, die richtigen Menschen erreichen und ihnen einen Grund zum Handeln geben.",
      capabilities: [
        "Kanal- & Content-Strategie",
        "Paid Social & Search",
        "Community-Management",
        "Analyse & Reporting",
        "Kampagnenoptimierung",
      ],
      ctaLabel: "Marketing entdecken",
    },
    "content-advertising": {
      title: "Content-Produktion & Werbung",
      summary:
        "Von Fotografie und Film bis zu Motion und Werbung: Wir schaffen Inhalte, die Ihre Ideen lebendig machen und Menschen einen Grund geben, hinzusehen.",
      capabilities: [
        "Kreativkonzepte",
        "Fotografie & Film",
        "Motion & Animation",
        "Copywriting",
        "Produktionsmanagement",
      ],
      ctaLabel: "Content entdecken",
    },
  },
  projects: {
    balkanbee: {
      category: "Branding & visuelle Identität",
      description:
        "BalkanBee ist ein Second-Hand-Marktplatz, der Käufer und Verkäufer auf dem ganzen Balkan verbindet: eine Plattform, viele Länder, keine Grenzen. Wir haben ihm eine passende Identität gegeben, mit einem Wabenzeichen rund um ein Paket, einer warmen Palette von Rot bis Bernstein und einer Stimme in drei Worten: „built for trade.“",
      content:
        "Ein Marktplatz wie dieser lebt vom Vertrauen zwischen Menschen, die sich nie begegnet sind. Die Marke musste deshalb verlässlich und freundlich wirken und einfach genug sein, um in jedem Land zu funktionieren.\n\nDas Zeichen geht von dem Moment aus, für den es die Plattform gibt: ein Paket, das den Besitzer wechselt. Es verbindet ein Paket, eine Wabe, eine Biene und eine Sprechblase und ist auf einem geometrischen Raster aufgebaut, damit es vom App-Icon auf der Uhr bis zur Plakatwand klar bleibt. Darum herum haben wir die Farbpalette, die Typografie und Logovarianten für jeden Einsatz festgelegt.\n\nVon dort zieht sich die Identität durch die Screens der mobilen App und die sozialen Medien, und wir haben sie groß in der Außenwerbung gezeigt: auf Plakatwänden, an Bushaltestellen und auf digitalen Screens.",
      services: ["Markenstrategie", "Logo & visuelle Identität", "Social Media"],
    },
    "as-med-healthcare-management-system": {
      category: "Web-App",
      description:
        "Ein maßgeschneidertes Gesundheitsmanagementsystem für AS-MED, das Patientenakten, klinische Dokumentation, ICD-10-Kodierung, Analysen und sichere Audit-Protokolle in einer Plattform vereint.",
      content:
        "AS-MED brauchte einen sicheren Ort für seine medizinischen Daten und alles, was das Team damit tut.\n\nNach der Anmeldung sehen die Nutzer ein Dashboard mit dem Überblick und gelangen von dort zur Patientenverwaltung, wo Akten und klinische Dokumentation nebeneinanderliegen. Diagnosen werden an derselben Stelle nach ICD-10 kodiert, ein Analyse-Dashboard macht aus den Daten Zahlen, mit denen das Team arbeiten kann, und ein Audit-Protokoll hält jede Änderung fest, damit sensible Informationen nachvollziehbar bleiben.\n\nWir haben das System nur für AS-MED gestaltet und entwickelt. So folgt es der Arbeitsweise des Teams, statt es an ein Standardprodukt anzupassen.",
      services: ["Web-App"],
    },
    "leo-gmbh": {
      category: "Webentwicklung & Wartung",
      description:
        "Eine moderne Website für ein Wiener Bau- und Renovierungsunternehmen, die die Leistungen, Projekte und Expertise der Leo GmbH klar präsentiert.",
      content:
        "Das Ziel war einfach: Besucher sollen schnell verstehen, was die Leo GmbH macht, und den Weg zur Kontaktaufnahme finden.\n\nDie Website beginnt mit einer Startseite, die das Unternehmen vorstellt, gefolgt von einem Bereich über das Unternehmen und seine Leistungen, einer FAQ-Seite, die häufige Fragen beantwortet, bevor sie gestellt werden, und einer Kontaktseite. Jede Seite ist responsiv und funktioniert auf dem Smartphone genauso gut wie am Desktop.\n\nMit dem Launch war die Arbeit nicht zu Ende: Wir entwickeln und warten die Website weiter und halten sie aktuell, während das Unternehmen wächst.",
      services: ["Webdesign", "Webentwicklung", "Responsive Design"],
    },
    "pixel-print": {
      category: "Branding & visuelle Identität",
      description:
        "Eine vollständige visuelle Identität für Pixel Print, aufgebaut auf einem markanten Logo, einem flexiblen Farbsystem und einem stimmigen Set an Markenanwendungen.",
      content:
        "Pixel Print ist ein Druckunternehmen aus Mitrovica im Kosovo, also muss die eigene Marke auf jeder Oberfläche stimmen, die es bedruckt. Wir sind von einem Design-Briefing ausgegangen und haben die Identität darauf aufgebaut.\n\nDas Logo ist auf einem Konstruktionsraster aufgebaut und hat Varianten für verschiedene Einsätze, festgehalten in Markenrichtlinien zusammen mit einer flexiblen Farbpalette und einem Markenmuster. Danach haben wir die Identität auf Visitenkarten, Umschläge, Mappen, Notizbücher und Stifte, Verpackungen, Papiertüten, Stofftaschen, Namensschilder für Events, Stoffe und Instagram übertragen.\n\nDas Ergebnis ist eine Marke, die auf der Visitenkarte, dem gelieferten Auftrag und dem Social-Media-Post gleich aussieht.",
      services: ["Markenstrategie", "Logodesign", "Visuelle Identität", "Markenanwendungen", "Printdesign"],
    },
    "summit-balkans": {
      category: "Branding & visuelle Identität",
      description:
        "Eine vollständige Markenidentität für Summit Balkans, eine Marke rund um Abenteuer, Entdeckung und die Natur des Balkans. Wir haben sie von Grund auf entwickelt: visuelle Identität, Logosystem, Typografie, Farbpalette und kreative Richtung, stimmig über digitale und physische Berührungspunkte hinweg.",
      content:
        "Das Berglogo hat eine Hauptversion und responsive Versionen für kleinere Größen sowie Varianten für Fluss-, Berg- und Trail-Abenteuer, damit jede Art von Tour ihr eigenes Zeichen innerhalb einer Marke trägt. Die Palette verbindet Grün und Orange mit Schwarz und Weiß, die Typografie ist in Inter gesetzt.\n\nDraußen trägt ein gebrandetes Abenteuerfahrzeug die Identität, ebenso Helme und Fahnen; für die Gäste gibt es Visitenkarten mit QR-Code zur Buchung, Notizbücher, Pins und Sticker. Ob auf dem Trail oder online, Summit Balkans sieht immer nach derselben Marke aus.",
      services: ["Visuelle Identität", "Logosystem", "Typografie", "Farbpalette", "Kreative Richtung"],
    },
    "d12-construction-engineering-brand-identity": {
      category: "Branding & visuelle Identität",
      description:
        "Markenidentität und visuelle Richtung für D12 Construction & Engineering: eine moderne, strukturierte und unverwechselbare Identität, die den Fokus des Unternehmens auf Bau und Ingenieurwesen widerspiegelt.",
      content:
        "Ein Bauunternehmen wird danach beurteilt, wie solide seine Arbeit wirkt, und die Marke sollte dasselbe sagen. Die Identität ist um ein geometrisches Zeichen mit dem Schriftzug D12 aufgebaut, entworfen auf einem Konstruktionsraster, mit einem vollständigen Logo und einer horizontalen Variante für verschiedene Flächen.\n\nDanach haben wir sie dorthin gebracht, wo man ein Bauunternehmen sieht: Banner und Bauzaunbranding auf der Baustelle, die Gebäudefassade, Plakate, Visitenkarten und Stofftaschen, und online auf der Facebook-Seite und auf Smartphone-Screens. Wo immer man D12 begegnet, wirkt die Marke bewusst und stimmig.",
      services: ["Markenidentität", "Visuelle Richtung"],
    },
  },
  homepage: {
    hero: {
      label: "Kreative Digitalagentur",
      headline: ["Oh, Sie haben", "uns gefunden"],
      supporting: "Kreativ gedacht. Digital gemacht.",
      primaryCta: { label: "Projekt starten", href: "/contact" },
      secondaryCta: { label: "Unsere Arbeiten", href: "/work" },
    },
    intro: {
      label: "Warum ein Team",
      statement:
        "Wie Ihr Unternehmen aussieht, wie es funktioniert und wie es wahrgenommen wird: Alles kommt unter einem Dach zusammen.",
      body: "Weniger Übergaben, ein Anspruch und Arbeit, die zusammenpasst, weil sie von denselben Menschen kommt.",
    },
    services: {
      label: "Was wir tun",
      headline: "Ein Team. Vier Disziplinen.",
      supporting:
        "Die meisten Projekte brauchen mehr als eine, damit Marke, Website und Kampagnen aussehen und klingen, als gehörten sie zusammen.",
    },
    approach: {
      label: "Der MTC-Ansatz",
      headline: ["Strategie zuerst.", "Kreativität immer.", "Gemacht, um zu wirken."],
    },
    whyPoints: [
      {
        id: "think",
        title: "Denken",
        body: "Strategie, Research und Positionierung, geklärt vor der ersten Designentscheidung.",
      },
      {
        id: "make",
        title: "Machen",
        body: "Branding, Design, Content und digitale Erlebnisse, mit Absicht gestaltet.",
      },
      {
        id: "move",
        title: "Bewegen",
        body: "Launchen, verbreiten, bewerben und messen, dann weiter verbessern.",
      },
    ],
    howWeWork: {
      label: "Wie wir arbeiten",
      headline: "Ein klarer Prozess, vom ersten Gespräch bis zum Launch.",
      supporting: "Vier Phasen und ein Team, das Sie den ganzen Weg begleitet.",
    },
    process: [
      {
        id: "discover",
        number: "01",
        title: "Entdecken",
        body: "Wir lernen Ihr Unternehmen, Ihre Ziele und die Menschen kennen, die Sie erreichen möchten.",
      },
      {
        id: "define",
        number: "02",
        title: "Definieren",
        body: "Wir finden die Richtung, erstellen den Plan und bringen alle auf denselben Stand.",
      },
      {
        id: "create",
        number: "03",
        title: "Gestalten",
        body: "Von den Visuals über die Website bis zum Content: Wir fügen alle Teile zusammen.",
      },
      {
        id: "launch",
        number: "04",
        title: "Launchen",
        body: "Wir bringen es an den Start, sehen, was funktioniert, und machen es laufend besser.",
      },
    ],
    testimonialsIntro: {
      label: "Kundenstimmen",
      headline: "In den Worten unserer Kunden.",
    },
    finalCta: {
      headline: "Haben Sie ein Projekt im Kopf?",
      supporting: "Wählen Sie, was Sie brauchen. Den Rest übernehmen wir.",
      primaryCta: { label: "Projekt starten", href: "/contact" },
    },
    seo: {
      seoTitle: "MTC | Kreative Digitalagentur",
      metaDescription:
        "MTC ist eine kreative Digitalagentur für Branding, Websites, Social Media und Content. Ein Team, von der ersten Idee bis zum Launch.",
      noindex: false,
    },
  },
  studio: {
    intro: {
      label: "Studio",
      headline: ["Ein kreatives und", "digitales Studio."],
      supporting: "Wir bauen Marken, digitale Produkte und den Content, der sie trägt.",
    },
    about: {
      label: "Das Studio",
      body: [
        "MTC vereint Branding, Web, Social Media und Content unter einem Dach. Ein Team ist für das ganze Ergebnis verantwortlich, keine Kette getrennter Dienstleister.",
        "Strategie formt die Marke, die Marke formt die Website, und die Website gibt Ihrem Content einen Ort. Jede Disziplin macht die nächste stärker.",
      ],
    },
    capabilities: {
      label: "Kompetenzen",
      supporting: "Vier Disziplinen, die als eine arbeiten.",
    },
    principles: {
      label: "Prinzipien",
      items: [
        { id: "clarity", title: "Klarheit", body: "Weniger sagen, mehr meinen. Jede Entscheidung hat einen Grund." },
        {
          id: "strategy",
          title: "Strategie zuerst",
          body: "Wir klären die Positionierung vor der ersten Designentscheidung.",
        },
        {
          id: "creativity",
          title: "Kreativität immer",
          body: "Arbeit, die Aufmerksamkeit verdient, statt nur Platz zu füllen.",
        },
        {
          id: "execution",
          title: "Gemacht, um zu bestehen",
          body: "Entworfen und gebaut, um sich in der echten Welt zu bewähren.",
        },
      ],
    },
    seo: {
      seoTitle: "Studio | MTC",
      metaDescription:
        "MTC ist ein kreatives und digitales Studio: Branding, Web- und App-Entwicklung, Social Media und Content, als ein System gebaut.",
      noindex: false,
    },
  },
};
