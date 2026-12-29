import type { Dictionary } from "./en";

/** German UI-chrome strings. Typed against `Dictionary` — a missing key is a compile error. */
export const de: Dictionary = {
  meta: {
    titleSuffix: "Kreative Digitalagentur",
    tagline:
      "Eine kreative Digitalagentur. Branding, Websites, Social Media und Content unter einem Dach.",
    description:
      "MTC ist eine kreative Digitalagentur für Branding, Websites, Social Media und Content. Ein Team, von der ersten Idee bis zum Launch.",
    ogHeadline: "Wir machen Marken unübersehbar.",
  },
  nav: {
    logoAriaLabel: "MTC, Startseite",
    primaryAriaLabel: "Hauptnavigation",
    primaryMobileAriaLabel: "Hauptnavigation (mobil)",
    work: "Arbeiten",
    services: "Leistungen",
    studio: "Studio",
    journal: "Journal",
    faq: "FAQ",
    contact: "Kontakt",
    startAProject: "Projekt starten",
    closeMenu: "Menü schließen",
    languageSwitcherAriaLabel: "Sprache",
    menu: "Menü",
    dockAriaLabel: "Schnellnavigation",
  },
  footer: {
    contactHeading: "Kontakt",
    exploreHeading: "Entdecken",
    legalHeading: "Rechtliches",
    followHeading: "Folgen",
    contactLabel: "Kontakt",
    privacyPolicy: "Datenschutzerklärung",
    termsAndConditions: "Nutzungsbedingungen",
    cookiePolicy: "Cookie-Richtlinie",
    refundPolicy: "Rückerstattung",
    dataRequest: "Ihre Daten",
    legalNotice: "Impressum",
    cookieSettings: "Cookie-Einstellungen",
    registrationNumber: "Reg.-Nr.",
    fiscalNumber: "Steuer-Nr.",
    vatNumber: "USt-IdNr.",
    allRightsReserved: "Alle Rechte vorbehalten.",
    signOff: "Lassen Sie uns etwas schaffen, das zählt.",
    backToTop: "Nach oben",
    openForProjects: "Offen für neue Projekte",
    hey: "hallo!",
  },
  contactForm: {
    nameRequired: "Bitte geben Sie Ihren Namen ein.",
    emailRequired: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
    emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    phoneInvalid: "Bitte geben Sie eine gültige Telefonnummer ein.",
    messageRequired: "Bitte geben Sie mindestens 20 Zeichen ein.",
    successLabel: "Nachricht gesendet",
    successMessage: "Vielen Dank. Wir melden uns in Kürze.",
    nameLabel: "Name",
    emailLabel: "E-Mail",
    companyLabel: "Unternehmen",
    phoneLabel: "Telefon",
    servicesLabel: "Was brauchen Sie?",
    servicesHint: "Wählen Sie eine oder mehrere Leistungen, oder lassen Sie es offen.",
    messageLabel: "Nachricht",
    optionalSuffix: "(optional)",
    messagePlaceholder: "Ein paar Sätze zum Projekt, zum Zeitplan und zu allem, was wir wissen sollten.",
    sending: "Wird gesendet …",
    send: "Nachricht senden",
    sendFailure:
      "Ihre Nachricht konnte gerade nicht gesendet werden. Bitte versuchen Sie es in Kürze erneut.",
    consentBefore: "Ich bin mindestens 16 Jahre alt und habe die ",
    consentLink: "Datenschutzerklärung",
    consentAfter: " gelesen.",
    consentRequired: "Bitte bestätigen Sie dies, um Ihre Nachricht zu senden.",
  },
  home: {
    workHeadline: "Aktuelle Arbeiten",
    workSupporting: "Ein paar Dinge, an denen wir fleißig gearbeitet haben.",
    workCountOne: "{count} Fallstudie",
    workCountOther: "{count} Fallstudien",
    workAll: "Alle Arbeiten ansehen",
    servicesIncludes: "Was dazugehört",
    servicesSeenIn: "Zu sehen bei",
    trustedClientsAriaLabel: "Kunden",
    trustedByLabel: "Marken, mit denen wir gearbeitet haben",
    journalHeadline: "Wissenswertes",
    journalLede:
      "Kurze Texte darüber, was sich in Werbung, Suche und Social Media verändert, und was das für Ihre Marke bedeutet.",
    journalAll: "Alle Notizen",
    copyEmail: "E-Mail kopieren",
    copied: "Kopiert",
    statement:
      "Am Anfang steht das Verständnis für Ihr Unternehmen, Ihre Ziele und die Menschen, die Sie erreichen möchten. Darauf aufbauend planen wir die Strategie, gestalten Ihre Marke, Website und Inhalte und bringen alles für den Launch zusammen. Und sobald Sie live sind, behalten wir im Blick, was funktioniert, und suchen nach Wegen, es noch besser zu machen.",
    stickers: {
      hello: "Hallo sagen!",
      ready: "Bereit, wenn Sie es sind",
      languages: "EN · DE · SV",
    },
    wordsPrevious: "Vorheriges Zitat",
    wordsNext: "Nächstes Zitat",
    wordsDraft: "Entwurf",
  },
  work: {
    eyebrow: "Ausgewählte Arbeiten",
    title: "Aktuelle Arbeiten",
    intro: "Ein paar Dinge, an denen wir fleißig gearbeitet haben.",
    projectCountOne: "Projekt",
    projectCountOther: "Projekte",
    viewCaseStudy: "Fallstudie ansehen",
    viewLiveSite: "Website ansehen",
    viewCaseStudyAriaLabel: "Fallstudie ansehen: {title}",
    viewLiveSiteAriaLabel: "Website ansehen: {title}",
    metaTitle: "Arbeiten: Markenidentitäten, Websites und Web-Apps | MTC",
    metaDescription:
      "Ausgewählte Projekte von MTC: Markenidentitäten, Websites und Web-Apps für Unternehmen vom Kosovo bis nach Wien.",
    metaTitleSuffix: "Arbeiten",
    backToWork: "Alle Arbeiten",
    allProjects: "Alle Projekte",
    filterAll: "Alle",
    filterLabel: "Projekte nach Disziplin filtern",
    viewLabel: "Ansicht",
    viewIndex: "Index",
    viewGrid: "Raster",
    caseStudy: "Fallstudie",
    openPiece: "{title} öffnen",
    closeViewer: "Schließen",
    previousPiece: "Zurück",
    nextPiece: "Weiter",
    viewProject: "Projekt ansehen",
  },
  projectDetail: {
    client: "Kunde",
    servicesLabel: "Leistungen",
    year: "Jahr",
    category: "Disziplin",
    website: "Website",
    outcomes: "Ergebnisse",
    moreProjects: "Weitere Arbeiten",
    viewAll: "Alle Arbeiten",
    nextProject: "Nächstes Projekt",
  },
  journal: {
    title: "Journal",
    supporting:
      "Kurze Notizen dazu, was sich in Werbung, Suche und Social Media verändert, und was das für Ihr Unternehmen bedeutet.",
    entryCountOne: "Artikel",
    entryCountOther: "Artikel",
    latest: "Neueste",
    readArticle: "Artikel lesen",
    read: "Lesen",
    previous: "Älter",
    next: "Neuer",
    backToJournal: "Alle Artikel",
    by: "Von {author}",
    metaTitle: "Journal: Werbung, Suche und Social Media | MTC",
    metaDescription:
      "Notizen von MTC dazu, was sich in Werbung, Suche und Social Media verändert, und was das für Unternehmen bedeutet.",
    metaTitleSuffix: "Journal",
  },
  /** /faq: what clients ask before a project, answered from what the site already says. */
  faqPage: {
    metaTitle: "FAQ: Projekte, Preise und Ablauf | MTC",
    metaDescription:
      "Was Kunden vor einem Projekt mit MTC fragen: was wir machen, wie ein Projekt abläuft, wie Preise und Zahlung funktionieren und wie Sie starten.",
    eyebrow: "FAQ",
    title: "Fragen und Antworten.",
    supporting: "Was Kunden uns meist fragen, bevor wir zusammenarbeiten.",
    items: [
      {
        question: "Was macht MTC?",
        answer:
          "Wir sind eine kreative Digitalagentur mit vier Disziplinen unter einem Dach: Branding und visuelle Identität, Web- und App-Entwicklung, Social Media und digitales Marketing sowie Content-Produktion und Werbung. Sie können uns eine davon anvertrauen oder alle vier, damit Auftritt, Funktion und Sichtbarkeit Ihres Unternehmens aus einem Team kommen.",
      },
      {
        question: "Wie läuft ein Projekt ab?",
        answer:
          "In vier Phasen. Entdecken: Wir lernen Ihr Unternehmen, Ihre Ziele und die Menschen kennen, die Sie erreichen möchten. Definieren: Wir finden die Richtung, erstellen den Plan und bringen alle auf denselben Stand. Gestalten: Von den Visuals über die Website bis zum Content fügen wir alle Teile zusammen. Launchen: Wir bringen es an den Start, sehen, was funktioniert, und machen es laufend besser.",
      },
      {
        question: "Was kostet ein Projekt?",
        answer:
          "Jedes Projekt wird einzeln kalkuliert, denn alles, was wir machen, entsteht auf Bestellung. Bevor die Arbeit beginnt, vereinbaren wir Umfang, Preis und Zahlungsplan schriftlich mit Ihnen, in einem Angebot, Kostenvoranschlag oder Vertrag. Kosten über diese Vereinbarung hinaus entstehen nur, wenn Sie ihnen vorher schriftlich zustimmen.",
      },
      {
        question: "Wie funktioniert die Zahlung?",
        answer:
          "Die schriftliche Vereinbarung legt fest, wann welche Zahlung fällig ist, zum Beispiel eine Anzahlung vor Arbeitsbeginn und der Rest zu vereinbarten Meilensteinen oder bei Lieferung. Über diese Website wird nichts verkauft oder abgerechnet. Kosten anderer Unternehmen für Ihr Projekt, etwa für Domains, Hosting, Lizenzen oder Werbebudgets bei Meta oder Google, richten sich nach deren eigenen Regeln.",
      },
      {
        question: "Wie lange dauert ein Projekt?",
        answer:
          "Das hängt vom Projekt ab. Eine Markenidentität, eine Website und eine maßgeschneiderte Web-App brauchen unterschiedlich viel Zeit. Deshalb wird der Zeitplan vor Arbeitsbeginn schriftlich vereinbart, zusammen mit Umfang, Leistungen und Preis.",
      },
      {
        question: "Entwickeln Sie auch Web-Apps, nicht nur Websites?",
        answer:
          "Ja. Neben Marketing-Websites gestalten und entwickeln wir Web-Apps auf einem modernen Stack (Next.js und React). Für AS-MED haben wir zum Beispiel ein Gesundheitsmanagementsystem gebaut, das Patientenakten, klinische Dokumentation, ICD-10-Kodierung, Analysen und Audit-Protokolle in einer Plattform vereint.",
      },
      {
        question: "Betreuen Sie die Website nach dem Launch?",
        answer:
          "Ja. Sobald Sie live sind, beobachten wir, was funktioniert, und suchen nach Wegen, es noch besser zu machen. Weiterentwicklung und Wartung können Teil der Vereinbarung sein, wie bei unserer Arbeit für die Leo GmbH in Wien.",
      },
      {
        question: "Übernehmen Sie Social Media und Werbung?",
        answer:
          "Ja. Wir planen und produzieren laufende Arbeit in Social Media und bezahlten Medien nach einer Strategie mit klaren Zielen: Kanal- und Content-Strategie, Paid Social und Suchmaschinenwerbung, Community-Management, Analysen und Reporting sowie Kampagnenoptimierung. Die passenden Fotos, Filme, Animationen und Texte produzieren wir ebenfalls.",
      },
      {
        question: "Arbeiten Sie auch mit Kunden außerhalb des Kosovo?",
        answer:
          "Ja. Wir arbeiten mit Kunden im Kosovo und im Ausland, etwa mit der Leo GmbH in Wien, und diese Website gibt es auf Englisch, Deutsch und Schwedisch.",
      },
      {
        question: "Was passiert, wenn ich ein Projekt abbrechen muss?",
        answer:
          "Sie können jederzeit schriftlich kündigen. Sie bezahlen die bis dahin geleistete Arbeit und die Kosten, die wir bereits in Ihrem Auftrag eingegangen sind, etwa für Lizenzen, die Sie freigegeben haben. Was Sie im Voraus für noch nicht begonnene Arbeit bezahlt haben, erstatten wir. Die Einzelheiten stehen auf der Seite „Rückerstattung“.",
      },
      {
        question: "Wie fangen wir an?",
        answer:
          "Erzählen Sie uns über das Kontaktformular, per E-Mail oder telefonisch, woran Sie arbeiten. Je mehr Kontext, desto besser: was Sie brauchen, was schon da ist und wann Sie starten möchten. Den Rest übernehmen wir.",
      },
    ],
    moreTitle: "Noch eine Frage?",
    moreBody: "Fragen Sie uns direkt, wir helfen gern.",
    moreCta: "Kontakt aufnehmen",
  },
  contactPage: {
    metaTitle: "Kontakt: Projekt anfragen | MTC",
    metaDescription:
      "Erzählen Sie uns von Ihrem Projekt. MTC ist eine kreative Digitalagentur: Branding, Websites, Social Media und Content.",
    eyebrow: "Kontakt",
    title: "Sprechen wir.",
    supporting: "Erzählen Sie uns, woran Sie arbeiten. Je mehr Kontext, desto besser.",
    direct: "Oder direkt",
    emailLabel: "E-Mail",
    phoneLabel: "Telefon",
    followLabel: "Folgen",
  },
  emailMenu: {
    label: "So erreichen Sie uns per E-Mail",
    mailApp: "E-Mail-App",
    copy: "Adresse kopieren",
    copied: "Kopiert",
  },
  notFound: {
    errorLabel: "Fehler 404",
    title: "Diese Seite gibt es hier nicht.",
    body: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    backToHome: "Zur Startseite",
    viewOurWork: "Unsere Arbeiten ansehen",
    homeAriaLabel: "MTC Startseite",
  },
  misc: {
    skipToContent: "Zum Inhalt springen",
  },
  carousel: {
    theTeam: "Das Team",
    previousTeamMembers: "Vorherige Teammitglieder",
    nextTeamMembers: "Nächste Teammitglieder",
  },
  consent: {
    regionLabel: "Cookie-Auswahl",
    title: "Ihre Cookie-Auswahl",
    bodyBoth:
      "Mit Ihrer Zustimmung nutzen wir Google Analytics, um zu sehen, welche Seiten weiterhelfen, und das Meta Pixel, um unsere Anzeigen zu messen. Beides läuft erst, wenn Sie zustimmen, und Sie können Ihre Wahl jederzeit ändern.",
    bodyAnalytics:
      "Mit Ihrer Zustimmung nutzen wir Google Analytics, um zu sehen, welche Seiten weiterhelfen. Es läuft erst, wenn Sie zustimmen, und Sie können Ihre Wahl jederzeit ändern.",
    bodyMarketing:
      "Mit Ihrer Zustimmung nutzen wir das Meta Pixel, um unsere Anzeigen zu messen. Es läuft erst, wenn Sie zustimmen, und Sie können Ihre Wahl jederzeit ändern.",
    policyLink: "Cookie-Richtlinie",
    acceptAll: "Alle akzeptieren",
    rejectAll: "Alle ablehnen",
    choose: "Selbst auswählen",
    save: "Auswahl speichern",
    close: "Schließen",
    necessaryLabel: "Notwendig",
    necessaryText: "Speichert diese Auswahl. Immer aktiv.",
    analyticsLabel: "Statistik",
    analyticsText: "Zählt Besuche und gelesene Seiten, damit wir die Website verbessern können.",
    marketingLabel: "Marketing",
    marketingText: "Zeigt uns, ob unsere Anzeigen auf Facebook und Instagram Besucher bringen.",
  },
  dataRequest: {
    metaTitle: "Ihre Daten: Auskunft, Berichtigung, Löschung | MTC",
    metaDescription:
      "Fordern Sie bei MTC eine Kopie Ihrer personenbezogenen Daten an oder lassen Sie sie berichtigen oder löschen.",
    eyebrow: "Datenschutz",
    title: "Ihre Daten",
    intro:
      "Fordern Sie eine Kopie der Daten an, die wir über Sie gespeichert haben, oder lassen Sie sie berichtigen oder löschen. Wir antworten innerhalb eines Monats, meist deutlich schneller.",
    typeLabel: "Was sollen wir tun?",
    typeRequired: "Bitte wählen Sie, was wir tun sollen.",
    types: {
      access: "Kopie meiner Daten senden",
      correct: "Meine Daten berichtigen",
      delete: "Meine Daten löschen",
      object: "Meine Daten nicht mehr nutzen",
    },
    emailLabel: "Die E-Mail-Adresse, die Sie bei uns verwendet haben",
    detailsLabel: "Was wir wissen sollten",
    detailsHint: "Zum Beispiel, welche Angaben wir berichtigen sollen.",
    verifyNote:
      "Zum Schutz Ihrer Daten bearbeiten wir nur Anfragen von der E-Mail-Adresse, zu der die Daten gehören, und bitten Sie eventuell um eine Bestätigung.",
    send: "Anfrage senden",
    successLabel: "Anfrage erhalten",
    successMessage: "Danke. Wir antworten Ihnen innerhalb eines Monats per E-Mail.",
    orEmail: "Sie können uns auch schreiben an",
  },
};
