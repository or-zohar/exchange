// ===== SITE CONFIGURATION =====
// Update these values with your own details.

export const siteConfig = {
  name: 'אור זהר ויצמן',
  tagline: 'תיק עבודות',
  title: 'אור זהר ויצמן — תיק עבודות',
  description: 'תיק עבודות בעיצוב גרפי וצילום.',
  intro: 'תיק עבודות בעיצוב גרפי ובצילום. המחלקה לתקשורת חזותית, בצלאל, אקדמיה לאמנות ועיצוב, ירושלים.',
  url: 'https://or-zohar.github.io/exchange',

  // Navigation, grouped to match the header layout (work links, then page links).
  // When photography projects are added back, add { label: 'צילום', href: '/photo-projects' }
  // and restore src/pages/photo-projects from the main site.
  nav: {
    work: [
      { label: 'אינדקס', href: '/design-projects' },
    ],
    pages: [
      { label: 'אודות', href: '/info' },
    ],
  },

  // Social links (add or remove as needed)
  social: [
    { label: 'אימייל', href: 'mailto:oriweizman71@gmail.com' },
    { label: 'אינסטגרם', href: 'https://www.instagram.com/or_zohar/' },
  ],
};
