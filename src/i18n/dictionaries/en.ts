/**
 * English UI-chrome strings — the source of truth. `de.ts`/`sv.ts` are
 * typed against `Dictionary` (inferred from this file) so a missing or
 * mistyped key in either is a compile error, not a silent fallback.
 * CMS-authored content (service/project/post copy, etc.) is translated
 * separately via the overlay in src/content/i18n — this file only covers
 * text that's hardcoded directly in components.
 */
export const en = {
  meta: {
    /** "MTC | {titleSuffix}" — the default <title>. */
    titleSuffix: "Creative digital agency",
    tagline:
      "A creative digital agency. Branding, websites, social media and content under one roof.",
    description:
      "MTC is a creative digital agency for branding, websites, social media and content. One team, from the first idea to launch day.",
    ogHeadline: "We make brands impossible to ignore.",
  },
  nav: {
    logoAriaLabel: "MTC, home",
    primaryAriaLabel: "Primary",
    primaryMobileAriaLabel: "Primary (mobile)",
    work: "Work",
    services: "Services",
    studio: "Studio",
    journal: "Journal",
    faq: "FAQ",
    contact: "Contact",
    startAProject: "Start a project",
    closeMenu: "Close menu",
    languageSwitcherAriaLabel: "Language",
    menu: "Menu",
    dockAriaLabel: "Quick navigation",
  },
  footer: {
    contactHeading: "Contact",
    exploreHeading: "Explore",
    legalHeading: "Legal",
    followHeading: "Follow",
    contactLabel: "Contact",
    privacyPolicy: "Privacy Policy",
    termsAndConditions: "Terms of Use",
    cookiePolicy: "Cookie Policy",
    refundPolicy: "Refund Policy",
    dataRequest: "Your data",
    legalNotice: "Legal notice",
    cookieSettings: "Cookie settings",
    registrationNumber: "Reg. no.",
    fiscalNumber: "Fiscal no.",
    vatNumber: "VAT no.",
    allRightsReserved: "All rights reserved.",
    signOff: "Let’s create something that matters.",
    backToTop: "Back to top",
    openForProjects: "Open for new projects",
    hey: "hey!",
  },
  contactForm: {
    nameRequired: "Please enter your name.",
    emailRequired: "Please enter your email.",
    emailInvalid: "Please enter a valid email address.",
    phoneInvalid: "Please enter a valid phone number.",
    messageRequired: "Please enter at least 20 characters.",
    successLabel: "Message sent",
    successMessage: "Thank you. We’ll be in touch soon.",
    nameLabel: "Name",
    emailLabel: "Email",
    companyLabel: "Company",
    phoneLabel: "Phone",
    servicesLabel: "What do you need?",
    servicesHint: "Pick one or more, or leave it open.",
    messageLabel: "Message",
    optionalSuffix: "(optional)",
    messagePlaceholder: "A few sentences about the project, your timing and anything we should know.",
    sending: "Sending…",
    send: "Send message",
    sendFailure: "We couldn't send your message just now. Please try again shortly.",
    /** "I'm 16 or older and have read the [Privacy Policy]." */
    consentBefore: "I’m 16 or older and have read the ",
    consentLink: "Privacy Policy",
    consentAfter: ".",
    consentRequired: "Please confirm this to send your message.",
  },
  home: {
    workHeadline: "Recent work",
    workSupporting: "A few things we’ve been busy making.",
    workCountOne: "{count} case study",
    workCountOther: "{count} case studies",
    workAll: "See all work",
    servicesIncludes: "What’s included",
    servicesSeenIn: "Seen in",
    trustedClientsAriaLabel: "Clients",
    trustedByLabel: "Brands we’ve worked with",
    journalHeadline: "Worth Knowing",
    journalLede:
      "Short reads on what is changing in advertising, search and social, and what it means for your brand.",
    journalAll: "All notes",
    copyEmail: "Copy email",
    copied: "Copied",
    statement:
      "Work starts with understanding your business, your goals and the people you want to reach. From there, we plan the strategy, create your brand, website and content, and bring everything together for launch. And once you’re live, we keep an eye on what works and look for ways to make it even better.",
    stickers: {
      hello: "Say hi!",
      ready: "Ready when you are",
      languages: "EN · DE · SV",
    },
    wordsPrevious: "Previous quote",
    wordsNext: "Next quote",
    wordsDraft: "Draft",
  },
  work: {
    eyebrow: "Selected work",
    title: "Recent work",
    intro: "A few things we’ve been busy making.",
    projectCountOne: "project",
    projectCountOther: "projects",
    viewCaseStudy: "View case study",
    viewLiveSite: "View live site",
    viewCaseStudyAriaLabel: "View case study: {title}",
    viewLiveSiteAriaLabel: "View live site: {title}",
    metaTitle: "Work: brand identities, websites and web apps | MTC",
    metaDescription:
      "Selected projects from MTC: brand identities, websites and web apps for businesses from Kosovo to Vienna.",
    metaTitleSuffix: "Work",
    backToWork: "All work",
    allProjects: "All projects",
    filterAll: "All",
    filterLabel: "Filter projects by discipline",
    viewLabel: "Layout",
    viewIndex: "Index",
    viewGrid: "Grid",
    caseStudy: "Case study",
    openPiece: "Open {title}",
    closeViewer: "Close",
    previousPiece: "Previous",
    nextPiece: "Next",
    viewProject: "View project",
  },
  projectDetail: {
    client: "Client",
    servicesLabel: "Services",
    year: "Year",
    category: "Discipline",
    website: "Website",
    outcomes: "Outcomes",
    moreProjects: "More work",
    viewAll: "All work",
    nextProject: "Next project",
  },
  journal: {
    title: "Journal",
    supporting:
      "Short notes on what’s changing in advertising, search and social media, and what it means for your business.",
    entryCountOne: "article",
    entryCountOther: "articles",
    latest: "Latest",
    readArticle: "Read article",
    read: "Read",
    previous: "Older",
    next: "Newer",
    backToJournal: "All articles",
    by: "By {author}",
    metaTitle: "Journal: advertising, search and social media | MTC",
    metaDescription:
      "Notes from MTC on what’s changing in advertising, search and social media, and what it means for businesses.",
    metaTitleSuffix: "Journal",
  },
  /** /faq: what clients ask before a project, answered from what the site already says. */
  faqPage: {
    metaTitle: "FAQ: projects, prices and process | MTC",
    metaDescription:
      "What clients ask before a project with MTC: what we do, how a project runs, how pricing and payment work, and how to get started.",
    eyebrow: "FAQ",
    title: "Questions, answered.",
    supporting: "What clients usually ask before we start working together.",
    items: [
      {
        question: "What does MTC do?",
        answer:
          "We’re a creative digital agency with four disciplines under one roof: branding and visual identity, web and app development, social media and digital marketing, and content creation and advertising. You can bring us one of them or all four, so the way your business looks, works and gets noticed comes from one team.",
      },
      {
        question: "How does a project work?",
        answer:
          "In four steps. Discover: we get to know your business, your goals and the people you want to reach. Define: we figure out the direction, build the plan and get everyone on the same page. Create: from the visuals to the website and content, we bring the pieces together. Launch: we put it out there, see what works and keep making it better.",
      },
      {
        question: "How much does a project cost?",
        answer:
          "Every project is priced on its own, because everything we make is made to order. Before any work starts, we agree the scope, the price and the payment schedule with you in writing, in a proposal, quote or contract. There are no costs beyond that agreement unless you approve them in writing first.",
      },
      {
        question: "How does payment work?",
        answer:
          "The written agreement sets out when each payment is due, for example a deposit before work begins and the rest at agreed milestones or on delivery. Nothing is sold or charged through this website. Costs from other companies for your project, such as domain names, hosting, licences or ad spend on Meta or Google, follow those companies’ own rules.",
      },
      {
        question: "How long does a project take?",
        answer:
          "It depends on the project. A brand identity, a website and a custom web app each take a different amount of time, so the timeline is agreed in writing before work starts, together with the scope, the deliverables and the price.",
      },
      {
        question: "Can you build a web app, not just a website?",
        answer:
          "Yes. Besides marketing websites, we design and build web apps on a modern stack (Next.js and React). For AS-MED, for example, we built a healthcare management system that brings patient records, clinical documentation, ICD-10 coding, analytics and audit tracking together in one platform.",
      },
      {
        question: "Do you look after the website after launch?",
        answer:
          "Yes. Once you’re live, we keep an eye on what works and look for ways to make it even better. Ongoing development and maintenance can be part of the agreement, as in our work for Leo GmbH in Vienna.",
      },
      {
        question: "Can you run our social media and ads?",
        answer:
          "Yes. We plan and produce always-on social and paid media against a strategy with clear targets: channel and content strategy, paid social and search, community management, analytics and reporting, and campaign optimisation. We also make the photos, films, motion and copy that go with it.",
      },
      {
        question: "Do you work with clients outside Kosovo?",
        answer:
          "Yes. We work with clients in Kosovo and abroad, such as Leo GmbH in Vienna, and this website is in English, German and Swedish.",
      },
      {
        question: "What if I need to cancel a project?",
        answer:
          "You can cancel at any time by telling us in writing. You pay for the work done up to that date and for costs already committed on your behalf, such as licences you approved, and we refund anything you paid in advance for work we haven’t started. The details are in our Refund Policy.",
      },
      {
        question: "How do we get started?",
        answer:
          "Tell us what you’re working on through the contact form, by email or by phone. The more context, the better: what you need, what you already have and when you’d like to launch. We’ll take it from there.",
      },
    ],
    moreTitle: "Still have a question?",
    moreBody: "Ask us directly. We’re happy to help.",
    moreCta: "Get in touch",
  },
  contactPage: {
    metaTitle: "Contact: start a project | MTC",
    metaDescription:
      "Tell us about your project. MTC is a creative digital agency: branding, websites, social media and content.",
    eyebrow: "Contact",
    title: "Let’s talk.",
    supporting: "Tell us what you’re working on. The more context, the better.",
    direct: "Or reach us directly",
    emailLabel: "Email",
    phoneLabel: "Phone",
    followLabel: "Follow",
  },
  /** The menu a click on the studio email opens on computers (EmailLink). */
  emailMenu: {
    label: "Ways to email us",
    mailApp: "Email app",
    copy: "Copy address",
    copied: "Copied",
  },
  notFound: {
    errorLabel: "Error 404",
    title: "This page isn’t here.",
    body: "The page you were looking for doesn’t exist or has moved.",
    backToHome: "Back to home",
    viewOurWork: "See our work",
    homeAriaLabel: "MTC home",
  },
  misc: {
    skipToContent: "Skip to content",
  },
  carousel: {
    theTeam: "The team",
    previousTeamMembers: "Previous team members",
    nextTeamMembers: "Next team members",
  },
  consent: {
    regionLabel: "Cookie choice",
    title: "Your cookie choice",
    bodyBoth:
      "With your OK, we use Google Analytics to see which pages help people and the Meta Pixel to measure our ads. Neither runs until you say yes, and you can change your mind at any time.",
    bodyAnalytics:
      "With your OK, we use Google Analytics to see which pages help people. It doesn’t run until you say yes, and you can change your mind at any time.",
    bodyMarketing:
      "With your OK, we use the Meta Pixel to measure our ads. It doesn’t run until you say yes, and you can change your mind at any time.",
    policyLink: "Cookie Policy",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    choose: "Let me choose",
    save: "Save my choice",
    close: "Close",
    necessaryLabel: "Necessary",
    necessaryText: "Remembers this choice. Always on.",
    analyticsLabel: "Analytics",
    analyticsText: "Counts visits and which pages are read, so we can make the site better.",
    marketingLabel: "Marketing",
    marketingText: "Shows us whether our ads on Facebook and Instagram bring people here.",
  },
  dataRequest: {
    metaTitle: "Your data: copy, correct or delete | MTC",
    metaDescription: "Ask MTC for a copy of your personal data, or to correct or delete it.",
    eyebrow: "Privacy",
    title: "Your data",
    intro:
      "Ask for a copy of the personal data we hold about you, or ask us to correct or delete it. We reply within one month, usually much sooner.",
    typeLabel: "What would you like us to do?",
    typeRequired: "Please choose what you would like us to do.",
    types: {
      access: "Send me a copy of my data",
      correct: "Correct my data",
      delete: "Delete my data",
      object: "Stop using my data",
    },
    emailLabel: "The email you used with us",
    detailsLabel: "Anything we should know",
    detailsHint: "For example, which details to correct.",
    verifyNote:
      "To protect your data, we act only on requests from the email address it belongs to, and we may ask you to confirm that it’s you.",
    send: "Send request",
    successLabel: "Request received",
    successMessage: "Thank you. We’ll reply by email within one month.",
    orEmail: "You can also write to us at",
  },
};

export type Dictionary = typeof en;
