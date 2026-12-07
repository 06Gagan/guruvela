// src/lib/seoConfig.js
// Pure SEO metadata and Schema.org JSON-LD generator for every Guruvela route.

export const SITE_NAME = 'Guruvela';

export const DEFAULT_SEO = {
  path: '/',
  title: 'Guruvela – JoSAA & CSAB Rank Predictor & Counseling',
  description:
    'Predict IIT, NIT, IIIT & GFTI admission chances using 5-year JoSAA & CSAB cutoffs, official document checklists, choice-filling guides, and IIT/NIT mentors.',
  keywords:
    'Guruvela, JoSAA rank predictor, CSAB rank predictor, JEE Main college predictor, JEE Advanced college predictor, JoSAA opening and closing rank, IIT NIT IIIT GFTI cutoffs, JoSAA choice filling, JoSAA documents checklist, IIT NIT mentorship',
  breadcrumbName: 'Home',
  schemaType: 'WebApplication',
};

export const HOME_FAQS = [
  {
    question: 'How does the Guruvela JoSAA Rank Predictor calculate admission probability?',
    answer:
      'Guruvela evaluates your JEE Main or JEE Advanced rank against official 2021–2025 JoSAA Opening and Closing Ranks across IITs, NITs, IIITs, and GFTIs, incorporating 5-year cutoff volatility and walk-forward backtested calibration.',
  },
  {
    question: 'Does Guruvela support both JEE Main and JEE Advanced college predictions?',
    answer:
      'Yes. Enter your JEE Advanced rank to evaluate IIT programs and your JEE Main rank to evaluate NIT, IIIT, and GFTI programs across All India, Home State, Other State, and category/gender pools.',
  },
  {
    question: 'Can I check CSAB Special Round cutoffs for NITs, IIITs, and GFTIs?',
    answer:
      'Yes. The dedicated CSAB Special Round Rank Predictor uses official CSAB cutoff records and JEE Main CRL ranks to show realistic Safe, Moderate, and Ambitious options for vacant seats after JoSAA rounds.',
  },
  {
    question: 'Where can I get official JoSAA document formats like OBC-NCL, EWS, and Medical certificates?',
    answer:
      'Visit the JoSAA & CSAB Documents page on Guruvela to access official document verification checklists and downloadable certificate annexures for OBC-NCL, GEN-EWS, SC/ST, PwD, and medical fitness.',
  },
];

export const ROUTE_SEO_MAP = {
  '/': DEFAULT_SEO,
  '/rank-predictor': {
    path: '/rank-predictor',
    title: 'JoSAA Rank Predictor 2025 – IIT, NIT & IIIT Cutoffs',
    description:
      'Check JEE Main & JEE Advanced college chances across IITs, NITs, IIITs & GFTIs with calibrated 2021–2025 JoSAA opening and closing rank cutoffs on Guruvela.',
    keywords:
      'JoSAA rank predictor, JEE Main college predictor, JEE Advanced college predictor, JoSAA opening closing rank 2025, IIT cutoff predictor, NIT cutoff predictor, IIIT GFTI rank predictor',
    breadcrumbName: 'JoSAA Rank Predictor',
    schemaType: 'WebApplication',
  },
  '/csab-predictor': {
    path: '/csab-predictor',
    title: 'CSAB Special Round Rank Predictor – NIT, IIIT & GFTI',
    description:
      'Predict NIT, IIIT, and GFTI seats in CSAB Special Rounds using official JEE Main CRL cutoffs, Home State & Other State quotas, and admission probabilities.',
    keywords:
      'CSAB rank predictor, CSAB special round cutoff, CSAB college predictor, JEE Main CRL college predictor, NIT vacant seats CSAB, IIIT CSAB cutoff, GFTI CSAB predictor',
    breadcrumbName: 'CSAB Special Round Predictor',
    schemaType: 'WebApplication',
  },
  '/mentors': {
    path: '/mentors',
    title: 'IIT, NIT & IIIT Peer Mentors – JoSAA 1-on-1 Counseling',
    description:
      'Connect with verified IIT, NIT, and IIIT senior students and alumni for 1-on-1 JoSAA & CSAB choice-filling help, branch selection, and campus guidance.',
    keywords:
      'IIT mentors, NIT mentors, IIIT peer mentorship, JoSAA 1-on-1 counseling, JEE counseling mentorship, engineering college choice filling mentor, Guruvela mentors',
    breadcrumbName: 'Peer Mentors',
    schemaType: 'CollectionPage',
  },
  '/josaa-documents': {
    path: '/josaa-documents',
    title: 'JoSAA & CSAB Documents Checklist & Certificate Formats',
    description:
      'Download official JoSAA & CSAB document verification checklists, OBC-NCL, EWS, SC/ST, PwD, and medical certificate formats required for IIT and NIT admission.',
    keywords:
      'JoSAA documents required, CSAB document verification checklist, JoSAA medical certificate format, OBC-NCL certificate format JoSAA, GEN-EWS certificate annexure, SC ST PwD JoSAA format',
    breadcrumbName: 'JoSAA & CSAB Documents',
    schemaType: 'CollectionPage',
  },
  '/preference-guides': {
    path: '/preference-guides',
    title: 'JoSAA Choice Filling & Preference Order Guides – Guruvela',
    description:
      'Build a winning JoSAA & CSAB preference list with structured IIT, NIT, IIIT & GFTI branch comparison guides for CSE, ECE, EE, Mechanical, and core branches.',
    keywords:
      'JoSAA choice filling order, JoSAA preference list, IIT NIT branch comparison, CSE vs ECE NIT IIT, CSAB choice filling guide, engineering preference order India',
    breadcrumbName: 'Preference Guides',
    schemaType: 'CollectionPage',
  },
  '/faqs': {
    path: '/faqs',
    title: 'JoSAA & CSAB Counseling FAQs – Freeze, Float & Rules',
    description:
      'Find clear answers on JoSAA & CSAB rules, Freeze Float Slide choices, seat acceptance fees, cutoffs, and reporting in English, Hinglish, and Tenglish.',
    keywords:
      'JoSAA FAQs, CSAB FAQs, Freeze Float Slide JoSAA rules, JoSAA seat acceptance fee, JoSAA withdrawal rules, JEE counseling questions English Hinglish Tenglish',
    breadcrumbName: 'FAQs & Guides',
    schemaType: 'FAQPage',
  },
  '/how-to-use': {
    path: '/how-to-use',
    title: 'How to Use Guruvela – JoSAA & CSAB Counseling Guide',
    description:
      'Step-by-step guide to using Guruvela’s JEE Main & Advanced rank predictor, CSAB special round tool, choice-filling guides, and IIT/NIT mentorship sessions.',
    keywords:
      'how to use Guruvela, JoSAA counseling step by step guide, JEE college predictor tutorial, CSAB counseling walkthrough',
    breadcrumbName: 'How to Use',
    schemaType: 'HowTo',
  },
  '/about-us': {
    path: '/about-us',
    title: 'About Guruvela – Data-Driven JoSAA & CSAB Counseling',
    description:
      'Learn how Guruvela empowers JEE aspirants with backtested 5-year JoSAA & CSAB cutoff analytics, verified IIT/NIT mentors, and transparent counseling guides.',
    keywords:
      'About Guruvela, JoSAA admissions counseling platform, JEE Main JEE Advanced mentorship, transparent engineering admissions India',
    breadcrumbName: 'About Us',
    schemaType: 'AboutPage',
  },
  '/merchandise': {
    path: '/merchandise',
    title: 'Guruvela Campus Merchandise – Official Partner Store',
    description:
      'Explore official college and campus apparel via Guruvela’s merchandise partner store for IIT, NIT, IIIT, and engineering students.',
    keywords: 'Guruvela merchandise, IIT NIT campus apparel, engineering student merchandise',
    breadcrumbName: 'Merchandise',
    schemaType: 'WebPage',
  },
};

export function getRouteSeo(pathname = '/') {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  if (ROUTE_SEO_MAP[normalized]) {
    return ROUTE_SEO_MAP[normalized];
  }

  if (normalized.startsWith('/pages/')) {
    const slug = normalized.replace('/pages/', '');
    const readableTitle = slug
      .split(/[-_]+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    const shortTitle = `${readableTitle || 'Counseling Guide'} – Guruvela JoSAA Guide`.slice(0, 60);
    return {
      path: normalized,
      title: shortTitle,
      description: `Read ${readableTitle || 'this official JoSAA and CSAB counseling guide'} on Guruvela with verified admissions rules, cutoff insights, and JEE preparation checklists.`,
      keywords: `${readableTitle}, JoSAA guide, CSAB counseling, Guruvela, JEE Main, JEE Advanced`,
      breadcrumbName: readableTitle || 'Counseling Guide',
      schemaType: 'Article',
    };
  }

  return DEFAULT_SEO;
}

export function buildRouteJsonLd(pathname = '/', origin = 'https://guruvela.com') {
  const seo = getRouteSeo(pathname);
  const safeOrigin = (origin || 'https://guruvela.com').replace(/\/+$/, '');
  const canonicalUrl = `${safeOrigin}${seo.path === '/' ? '/' : seo.path}`;

  const graph = [
    {
      '@type': seo.schemaType || 'WebPage',
      name: seo.title,
      description: seo.description,
      url: canonicalUrl,
      inLanguage: 'en-IN',
      ...(seo.schemaType === 'WebApplication'
        ? {
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
            },
          }
        : {}),
    },
  ];

  // BreadcrumbList for nested routes
  if (seo.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Guruvela Home',
          item: `${safeOrigin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: seo.breadcrumbName,
          item: canonicalUrl,
        },
      ],
    });
  }

  // FAQPage rich snippet on Home and FAQs pages
  if (seo.path === '/' || seo.path === '/faqs') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
