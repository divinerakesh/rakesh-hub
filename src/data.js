// ============================================================
//  All the words on the site live here. Edit, then run:
//      npm run build
//  (the bundled js/bundle.js is what index.html loads)
// ============================================================

export const profile = {
  name: "Rakesh",
  domain: "rakesh.party",
  eyebrow: "CURIOUS BY NATURE",
  overline: "HELLO, I'M RAKESH",
  headline: ["Curious mind.", "Digital", "world."], // middle word is outlined
  lead: "I explore technology, learn by doing and enjoy turning ideas into useful digital experiences.",
  meta: ["BASED IN SAUDI ARABIA", "ALWAYS LEARNING"],
  hint: "Click a floating object or use the menu to explore"
};

// key must be one of: about, approach, work, achievements, contact (each has its own 3D shape)
export const sections = [
  {
    key: "about",
    nav: "About",
    kicker: "01 / ABOUT",
    title: ["Always learning.", "Always evolving."],
    accent: "accent",
    paragraphs: [
      "I'm Rakesh. I enjoy exploring technology, discovering useful tools and learning how things work. This website is my digital space to share a little about me, the things that interest me and the projects I build along the way."
    ],
    muted: "I believe progress comes from curiosity, consistency and being willing to start.",
    tags: ["Learning", "Creating", "Growing"],
    philosophy: { label: "PERSONAL PHILOSOPHY", text: "Stay curious." },
    cta: { label: "Let's start a conversation", go: "contact" }
  },
  {
    key: "approach",
    nav: "What I do",
    kicker: "02 / MY APPROACH",
    title: ["Built on", "curiosity."],
    accent: "outline",
    note: "A practical mindset, an open mind and a growing interest in the possibilities of technology.",
    cards: [
      { n: "01", icon: "⌘", title: "Technology", text: "Exploring digital tools, platforms and practical ways to make technology work better.", tag: "EXPLORE & LEARN" },
      { n: "02", icon: "✳", title: "Creative thinking", text: "Finding fresh perspectives, shaping ideas and paying attention to the details.", tag: "IDEA TO ACTION" },
      { n: "03", icon: "↗", title: "Problem solving", text: "Breaking challenges into manageable steps and staying focused on useful outcomes.", tag: "KEEP IMPROVING" }
    ]
  },
  {
    key: "work",
    nav: "Projects",
    kicker: "03 / SELECTED WORK",
    title: ["Ideas in", "progress."],
    accent: "accent",
    note: "A few things I'm exploring. I'll add more projects and details here as I build and learn.",
    items: [
      { n: "01", type: "PERSONAL BRAND · WEB", title: "My digital home", text: "A personal portfolio bringing my profile, interests and work together in one place.", status: "LIVE PROJECT ↗" },
      { n: "02", type: "DIGITAL EXPERIMENT", title: "Learning by building", text: "Exploring new tools and creating small experiments to turn ideas into practical skills.", status: "IN PROGRESS ＋" },
      { n: "03", type: "MORE TO COME", title: "The next chapter", text: "This space will grow with new projects, useful discoveries and things worth sharing.", status: "COMING SOON ＋" }
    ]
  },
  {
    key: "achievements",
    nav: "Achievements",
    kicker: "04 / ACHIEVEMENTS",
    title: ["Milestones &", "moments."],
    accent: "accent",
    note: "Wins, certificates and milestones will be collected here as they happen.",
    // To add one, copy a block below and change the words.
    // Optional: add  link: "https://..."  to make the status line a clickable link.
    items: [
      { n: "01", type: "DIGITAL INVITATION · WEB", title: "Digital invitations", text: "A first-birthday invitation website with a photo story, music and all the event details in one shareable link.", status: "VIEW ON GITHUB ↗", link: "https://github.com/divinerakesh/deanna" },
      { n: "02", type: "THE NEXT ENTRY", title: "More to come", text: "This space is ready for the next achievement. I'll add certificates, wins and milestones as I earn them.", status: "COMING SOON ＋" }
    ]
  },
  {
    key: "contact",
    nav: "Let's talk",
    kicker: "05 / GET IN TOUCH",
    title: ["Have something", "in mind?"],
    accent: "accent",
    text: "I'm always happy to connect, exchange ideas and hear about interesting opportunities.",
    button: { label: "Message me on WhatsApp", url: "https://wa.me/966554530205" },
    foot: [["WHATSAPP", "+966 55 453 0205"], ["WEBSITE", "rakesh.party"]],
    mantra: ["STAY CURIOUS.", "KEEP BUILDING.", "MAKE IT MATTER."]
  }
];

// Colour themes shown in the swatch picker (top right).
//   accent  = highlights, text accents, buttons      accent2 = logo mark, active menu, chips
//   glow    = soft background glow                   on2     = text colour that sits on accent2
// The first theme is the default. Add or edit freely, then run: npm run build
export const defaultTheme = "rose";
export const themes = {
  rose: { label: "Neon rose + blue", accent: "#ff2d95", accent2: "#007ba7", on2: "#ffffff", bg: "#0a0a0a", glow: "#06222d" },
  cyan: { label: "Cyan + indigo", accent: "#22d3ee", accent2: "#6366f1", on2: "#ffffff", bg: "#0a0a0a", glow: "#0a1e2c" },
  mint: { label: "Mint + teal", accent: "#34d399", accent2: "#0e7490", on2: "#ffffff", bg: "#0a0a0a", glow: "#0a2420" },
  lime: { label: "Original lime", accent: "#c4f35b", accent2: "#4d7c0f", on2: "#ffffff", bg: "#0a0a0a", glow: "#14201a" }
};
