interface Project {
  title: string;
  // Calendar date of the repository's root commit in Malaysia time. Omit if unverified.
  firstCommit?: string;
  featured?: { title: string; description: string; mark: string };
  description: string;
  techStacks: string[];
  appLink?: string;
  githubLink?: string;
  image?: string;
  status?: 'live' | 'discontinued' | 'finished' | 'development' | 'active';
}

export const projects: Project[] = [
  {
    title: 'RheaHR',
    firstCommit: '2026-10-27', // 1b3609b
    description: 'HR software for Malaysian teams to manage employee records, approve leave requests, and run payroll.',
    techStacks: ['React', 'Vite', 'Hono', 'Bun', 'PostgreSQL'],
    appLink: 'https://rheahr.com/',
    status: 'active',
    featured: {
      title: 'RheaHR',
      description: 'Employee records, leave, and payroll for Malaysian teams.',
      mark: 'M5 24V4h9a6 6 0 0 1 0 12H5m9 0 8 8M9 10h4',
    },
  },
  {
    title: 'IKSN',
    firstCommit: '2024-11-25', // 95c96bf (backend, earlier than frontend)
    description:
      'Agency management platform with real-time push notifications and client tracking. Built with serverless architecture for scalability.',
    techStacks: ['React', 'Vite', 'AWS CDK', 'ExpressJS', 'Ant Design', 'DynamoDB', 'Lambda', 'AWS SES'],
    status: 'development',
  },
  {
    title: 'WildVine',
    description:
      'Interactive forest management dashboard with real-time data visualization and environmental monitoring tools.',
    techStacks: ['NextJS', 'TailwindCSS', 'AWS'],
    status: 'development',
  },
  {
    title: 'Walimah.co',
    firstCommit: '2025-07-19', // 162b2cf (current monorepo)
    description: 'Modern digital wedding invitation platform with customizable themes and real-time guest management.',
    techStacks: ['NextJS', 'TailwindCSS', 'Neon Postgres', 'Vercel'],
    status: 'development',
    appLink: 'https://walimah.co/',
    featured: {
      title: 'Walimah.co',
      description: 'Digital wedding invitations with custom themes and live guest lists.',
      mark: 'M14 22C8 18 3 14 3 9a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-5 9-11 13ZM14 6c-5 6-5 9 0 9s5-3 0-9Z',
    },
  },
  {
    title: 'Ezdurian Lalamove Integration',
    firstCommit: '2024-07-15', // a5ce1e4
    description:
      'Custom API integration enabling seamless delivery management and real-time tracking for Ezydurian Putrajaya.',
    techStacks: ['HonoJS', 'Bun', 'Turso SQLite', 'Lalamove API', 'Drizzle ORM'],
    status: 'live',
  },
  {
    title: 'Karbon Kore Online Store',
    firstCommit: '2024-07-23', // adf53d8
    description:
      'Modern headless e-commerce platform for Karbon Kore with seamless shopping and dynamic product management.',
    image: '/storefront.k1.karbonko.re_.png',
    techStacks: ['NextJS', 'TailwindCSS', 'Shopify Headless'],
    appLink: 'https://store.karbonko.re/',
    featured: {
      title: 'Karbon Kore Store',
      description: 'A custom storefront built on Shopify for Karbon Kore.',
      mark: 'M5 4v20M23 4 12 14l11 10M15 4 5 14l10 10',
    },
    status: 'development',
  },
  {
    title: 'WTF Tech By Karbon Kore',
    firstCommit: '2024-06-10', // 99eda08dc
    description:
      'Dynamic landing page showcasing community hackathon events with interactive registration and event details.',
    image: '/wtf-tech.png',
    techStacks: ['NextJS', 'TailwindCSS', 'Vercel'],
    githubLink: 'https://github.com/cc0-lib/wtf-tech',
    appLink: 'https://tech.karbon.wtf/',
    featured: {
      title: 'WTF Tech',
      description: 'Events and registration for Karbon Kore’s creative tech community.',
      mark: 'M2 14h5l3-9 5 18 3-13 2 4h6',
    },
    status: 'live',
  },
  {
    title: 'CC0-LIB Community Vote Site',
    firstCommit: '2024-01-20', // 48f495232
    description: 'Secure voting platform for art contests with real-time results and authenticated participation.',
    image: '/cc0-vote.png',
    techStacks: ['NextJS', 'TailwindCSS', 'Supabase', 'Dynamic Auth'],
    githubLink: 'https://github.com/cc0-lib/cc0-lib-vote',
    appLink: 'https://vote.cc0-lib.wtf/',
    status: 'live',
  },
  {
    title: 'Resepi Bangman',
    firstCommit: '2023-05-31', // c45d13206
    description: 'Fast and responsive recipe showcase with intuitive search and categorization.',
    image: '/resepi-bangman.webp',
    techStacks: ['Astro'],
    githubLink: 'https://github.com/ismi-abbas/resepi-bangman',
    appLink: 'https://resepi-bangman.vercel.app/',
    status: 'finished',
  },
  {
    title: 'Baca Hadith',
    description: 'Digital hadith reference application with search and categorized collections.',
    image: '/baca-hadith.webp',
    techStacks: ['NextJS'],
    githubLink: 'https://github.com/ismi-abbas/jami-kutub-sittah',
    status: 'discontinued',
  },
  {
    title: 'Expense Split',
    firstCommit: '2023-10-19', // f59864c61
    description: 'Mobile app for easy expense tracking and fair bill splitting between groups.',
    techStacks: ['React Native', 'Supabase'],
    githubLink: 'https://github.com/ismi-abbas/expense-split',
    status: 'finished',
  },
  {
    title: 'Barbershop System (Mock)',
    firstCommit: '2023-11-07', // 270c07be9
    description: 'Digital solution for appointment scheduling and customer management.',
    techStacks: ['React Native', 'Supabase'],
    githubLink: 'https://github.com/ismi-abbas/barber-shop-system',
    status: 'finished',
  },
  {
    title: 'Discharge App',
    firstCommit: '2023-11-28', // e1b95c57d
    description: 'Mobile solution for tracking petrol pump oil discharge records with offline capabilities.',
    techStacks: ['React Native', 'Expo'],
    githubLink: 'https://github.com/ismi-abbas/discharge',
    status: 'finished',
  },
];

export const selectedProjects = projects.flatMap(({ featured, appLink, firstCommit }) =>
  featured && appLink ? [{ ...featured, href: appLink, firstCommit }] : [],
);
