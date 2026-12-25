import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const SITE_URL = (process.env.CANONICAL_URL || 'https://www.ezzyvue.com').replace(/\/+$/, '');

const INDEX_HTML_PATH = path.join(__dirname, 'index.html');
const INDEX_TEMPLATE = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

const BRAND = {
  name: 'EzzyVUE',
  legalName: 'EZZY VUE DISPLAY SYSTEMS TRADING L.L.C',
  email: 'info@ezzyvue.com',
  telephone: '+971558378610',
  telephoneDisplay: '+971 55 837 8610',
  instagram: 'https://www.instagram.com/ezzyvue/',
  logo: `${SITE_URL}/images/logoezzy.svg`,
  defaultImage: `${SITE_URL}/images/seo/og-cover.jpg`,
};

const AREA_SERVED = [
  { '@type': 'City', name: 'Dubai' },
  { '@type': 'AdministrativeArea', name: 'Abu Dhabi' },
  { '@type': 'AdministrativeArea', name: 'Sharjah' },
  { '@type': 'AdministrativeArea', name: 'Ajman' },
  { '@type': 'Country', name: 'United Arab Emirates' },
];

const PRODUCTS = [
  {
    slug: 'poster-led-screen-displays',
    name: 'Poster LED Screen & Displays',
    category: 'Premium LED Poster Screens',
    title: 'Poster LED Screens Dubai | Portable LED Displays UAE',
    description:
      'Poster LED screens in Dubai, UAE. Portable, plug-and-play LED displays for retail, events, and exhibitions, with indoor, outdoor, and foldable options.',
    keywords:
      'poster LED screen Dubai, portable LED display UAE, foldable LED poster Dubai, movable LED poster screen, digital poster screen UAE, EzzyVUE',
    image: '/images/prod4/2.webp',
    imageAlt: 'Portable poster LED screen display supplied in Dubai by EzzyVUE',
    gallery: ['/images/prod4/2.webp', '/images/prod4/3.webp', '/images/prod4/4.png'],
    summary:
      'Poster LED screens in Dubai, UAE with easy mobility, plug-and-play operation, and cluster control for single displays or seamless multi-screen configurations.',
    faqs: [],
  },
  {
    slug: 'indoor-led-modules',
    name: 'Indoor LED Modules',
    category: 'Indoor LED Display Module',
    title: 'Indoor LED Modules Dubai | High-Resolution LED Panels UAE',
    description:
      'Indoor LED display modules in Dubai, UAE. High-density pixel pitch LED panels for video walls, control rooms, retail, and exhibitions.',
    keywords:
      'indoor LED modules Dubai, indoor LED display panels UAE, video wall LED module Dubai, P1.5 COB LED module, SMD indoor LED panel UAE, EzzyVUE',
    image: '/images/prod5/hero.png',
    imageAlt: 'High-resolution indoor LED display modules in Dubai by EzzyVUE',
    gallery: ['/images/prod5/hero.png', '/images/prod5/module.webp', '/images/prod5/p15-cob.png'],
    summary:
      'High-density indoor LED display modules for sharp video walls, control rooms, retail displays, meeting rooms, exhibitions, and premium indoor business environments in Dubai and the UAE.',
    faqs: [
      {
        q: 'What is an indoor LED screen?',
        a: 'An indoor LED screen is a digital display panel that uses LED technology to show images and videos with rich color, high contrast, and wide viewing angles for indoor spaces.',
      },
      {
        q: 'What are indoor LED modules used for?',
        a: 'They are used to build indoor LED video walls for retail, meeting rooms, control centers, exhibitions, hotels, airports, and business environments.',
      },
      {
        q: 'How can indoor LED screens be controlled?',
        a: 'Indoor LED screens can support mainstream control systems and display common content formats such as text, images, video, and documents.',
      },
    ],
  },
  {
    slug: 'outdoor-led-modules',
    name: 'Outdoor LED Modules',
    category: 'Outdoor LED Display Module',
    title: 'Outdoor LED Modules Dubai | Weatherproof LED Panels UAE',
    description:
      'Outdoor LED display modules in Dubai, UAE. IP65 weatherproof, high-brightness LED panels for billboards, facades, and stadiums. Get a quote.',
    keywords:
      'outdoor LED modules Dubai, weatherproof LED panels UAE, IP65 outdoor LED screen Dubai, billboard LED module UAE, P2.5 outdoor LED module, EzzyVUE',
    image: '/images/prod6/hero.png',
    imageAlt: 'IP65 weatherproof outdoor LED display modules in Dubai by EzzyVUE',
    gallery: ['/images/prod6/hero.png', '/images/prod6/module.png', '/images/prod6/outdoor-module.webp'],
    summary:
      'Outdoor LED display modules for vivid, weather-resistant LED screens, billboards, stadium displays, facades, and public advertising installations in Dubai and the UAE.',
    faqs: [
      {
        q: 'What is an outdoor LED module?',
        a: 'An outdoor LED module is a weather-resistant LED panel component used to build outdoor LED screens, billboards, advertising displays, and public video walls.',
      },
      {
        q: 'Where can outdoor LED modules be used?',
        a: 'They can be used on shopping malls, stadiums, facades, highways, railway stations, cultural centers, theme parks, and outdoor advertising locations.',
      },
      {
        q: 'What makes outdoor LED modules different?',
        a: 'Outdoor modules prioritize brightness, weather protection, heat resistance, waterproofing, dust protection, and visibility in sunlight.',
      },
    ],
  },
  {
    slug: 'holographic-transparent-led',
    name: 'Holographic Transparent LED Displays',
    category: 'Transparent LED Display',
    title: 'Transparent LED Display Dubai | Holographic LED Screens UAE',
    description:
      'Transparent holographic LED displays in Dubai, UAE. Up to 90% transparency for glass facades, retail showcases, and immersive installations.',
    keywords:
      'transparent LED display Dubai, holographic LED screen UAE, glass facade LED screen Dubai, retail window transparent LED, EzzyVUE',
    image: '/images/prod3/1.jpg',
    imageAlt: 'Holographic transparent LED display installed on glass in Dubai by EzzyVUE',
    gallery: ['/images/prod3/1.jpg', '/images/prod3/2.png'],
    summary:
      'EzzyVUE transparent holographic LED screens combine futuristic visual technology with advanced LED engineering to transform glass surfaces into immersive digital storytelling media across Dubai and the UAE.',
    faqs: [],
  },
  {
    slug: 'front-desk-led-display',
    name: 'Front Desk LED Display',
    category: 'Reception LED Display',
    title: 'Front Desk LED Display Dubai | Reception LED Screens',
    description:
      'Front desk LED displays in Dubai, UAE. Premium reception LED screens for hotels, offices, and retail welcome areas. Request a quote from EzzyVUE.',
    keywords:
      'front desk LED display Dubai, reception LED screen UAE, hotel lobby LED counter display, office welcome LED display Dubai, EzzyVUE',
    image: '/images/prod2/1.png',
    imageAlt: 'Front desk reception LED display for hotels and offices in Dubai by EzzyVUE',
    gallery: ['/images/prod2/1.png', '/images/prod2/2.png'],
    summary:
      'A sleek LED front desk display designed for reception areas, hospitality spaces, premium retail, and branded welcome environments in Dubai and the UAE.',
    faqs: [],
  },
  {
    slug: 'digital-kiosks',
    name: 'Digital Kiosks',
    category: 'Interactive Digital Kiosk',
    title: 'Digital Kiosks Dubai | Interactive Touch Screen Kiosks UAE',
    description:
      'Digital kiosks in Dubai, UAE. Interactive touchscreen kiosks for retail, malls, airports, and corporate self-service, with IP65 outdoor options.',
    keywords:
      'digital kiosks Dubai, interactive touch screen kiosk UAE, outdoor digital signage kiosk Dubai, mall kiosk screen UAE, self-service kiosk Dubai, EzzyVUE',
    image: '/images/prod7/outdoor-kiosk.png',
    imageAlt: 'Interactive indoor and outdoor digital kiosks supplied in Dubai by EzzyVUE',
    gallery: [
      '/images/prod7/outdoor-kiosk.png',
      '/images/prod7/interactive-kiosk.jpg',
      '/images/prod7/outdoor-slim-kiosk.jpg',
    ],
    summary:
      'EzzyVUE digital kiosks in Dubai, UAE for interactive self-service, retail advertising, and dynamic communication in malls, airports, and corporate spaces.',
    faqs: [
      {
        q: 'Can digital kiosks be used outdoors?',
        a: 'Yes, EzzyVUE kiosks are designed for both indoor and outdoor use. With IP55/IP65 certification, they resist water, dust, and temperature changes, making them suitable for urban and commercial environments.',
      },
      {
        q: 'How are digital kiosks different from other digital signage?',
        a: 'Interactive digital kiosks allow direct user interaction, unlike static signage. They support self-service, personalized information, and payment processing, improving efficiency and customer experience.',
      },
      {
        q: 'How is content on digital kiosks managed?',
        a: 'Content is managed remotely through cloud platforms. You can update, schedule, and modify content in real time from any device, giving full flexibility to tailor messaging to your audience.',
      },
      {
        q: 'Can kiosks be customized to fit my brand?',
        a: "Yes, EzzyVUE kiosks are fully customizable. You can incorporate your brand's logo and colors, and tailor the software and features to your business needs.",
      },
      {
        q: 'How long do digital kiosks last?',
        a: 'EzzyVUE digital kiosks are built to last over 100,000 hours of continuous use, made from high-quality materials and powered by advanced technology for long-term performance.',
      },
    ],
  },
];

const BLOG_POSTS = [
  {
    title: 'What is LED Display Viewing Distance? Here is a Full Guide',
    image: '/images/blog/viewing-distance.jpg',
    excerpt:
      'Viewing distance helps define how far audiences should stand from an LED screen to see clear content without pixel structure or visual fatigue.',
  },
  {
    title: 'Indoor vs Outdoor LED Screens - Which One to Use?',
    image: '/images/blog/indoor-outdoor.png',
    excerpt:
      'Indoor and outdoor LED screens are built for different lighting, brightness, weather, and viewing conditions. Choosing the right type depends on the venue.',
  },
  {
    title: 'Office LED Screens Dubai: The Ultimate Guide',
    image: '/images/blog/office-led.jpg',
    excerpt:
      'Office LED displays support meetings, welcome areas, internal communication, and premium presentation in modern business spaces.',
  },
  {
    title: 'The Future of LED Screens: Emerging Trends and Innovations',
    image: '/images/blog/future-led.webp',
    excerpt:
      'LED display technology continues to move toward immersive, flexible, high-resolution, and more creative display experiences.',
  },
  {
    title: 'Weatherproof LED Screens: A Must-Have for Outdoor Installations',
    image: '/images/blog/weatherproof.jpg',
    excerpt:
      'Outdoor LED screens need weather-resistant design to handle sun, rain, temperature changes, wind, and demanding public environments.',
  },
  {
    title: 'LED Screens for Retailers: Enhancing Engagement and Sales',
    image: '/images/blog/retail.jpeg',
    excerpt:
      'Retail LED displays turn storefronts and interiors into dynamic brand experiences that can promote offers, trends, and product stories.',
  },
  {
    title: 'Benefits of Installing High-Quality LED Screens for Your Business',
    image: '/images/blog/business-benefits.jpg',
    excerpt:
      'High-quality LED screens help businesses improve brightness, clarity, customer engagement, communication, and brand visibility.',
  },
  {
    title: 'LED Screens: Display Technology and How They Work',
    image: '/images/blog/display-tech.jpeg',
    excerpt:
      'LED screens use a matrix of light-emitting diodes to display content, with SMD, outdoor, video wall, flexible, and micro-LED formats.',
  },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.xml', '.txt', '.svg']);

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function absUrl(routeOrPath = '/') {
  if (/^https?:\/\//i.test(routeOrPath)) return routeOrPath;
  return `${SITE_URL}${routeOrPath.startsWith('/') ? routeOrPath : `/${routeOrPath}`}`;
}

const OG_IMAGE_DIMENSIONS = {
  '/images/seo/og-cover.jpg': { width: 1200, height: 630 },
  '/images/prod4/2.webp': { width: 1170, height: 963 },
  '/images/prod5/hero.png': { width: 2000, height: 1310 },
  '/images/prod6/hero.png': { width: 1600, height: 900 },
  '/images/prod7/outdoor-kiosk.png': { width: 682, height: 495 },
  '/images/prod3/1.jpg': { width: 1000, height: 1000 },
  '/images/prod2/1.png': { width: 430, height: 450 },
  '/images/prod1/1.png': { width: 430, height: 450 },
  '/images/blog/viewing-distance.jpg': { width: 1024, height: 796 },
};

function detectMimeFromBuffer(buf, fallbackMime) {
  if (buf && buf.length >= 12) {
    if (
      buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
      buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
    ) {
      return 'image/webp';
    }
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return 'image/png';
    }
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return 'image/jpeg';
    }
  }
  return fallbackMime;
}

function getImageMime(url = '') {
  try {
    const pathname = new URL(url, SITE_URL).pathname;
    const rel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^\/+/, '');
    const full = path.resolve(__dirname, rel);
    if (full.startsWith(__dirname + path.sep) && fs.existsSync(full)) {
      const fd = fs.openSync(full, 'r');
      const header = Buffer.alloc(12);
      fs.readSync(fd, header, 0, 12, 0);
      fs.closeSync(fd);
      const detected = detectMimeFromBuffer(header, null);
      if (detected) return detected;
    }
  } catch {
    // Fallback to extension below
  }
  const lower = url.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

function getOgImageDimensions(url = '') {
  try {
    const pathname = new URL(url, SITE_URL).pathname;
    return OG_IMAGE_DIMENSIONS[pathname] || null;
  } catch {
    return null;
  }
}

function buildNavLinks() {
  return [
    ...PRODUCTS.map((p) => `<li><a href="/products/${p.slug}">${escapeHtml(p.name)}</a></li>`),
    '<li><a href="/about">About EzzyVUE</a></li>',
    '<li><a href="/blogs">LED Screen Blog &amp; Guides</a></li>',
    '<li><a href="/led-wall-calculator">LED Wall Calculator</a></li>',
  ].join('');
}

function resolveRouteSeo(pathname) {
  if (pathname === '/') {
    return null; // Keep default enhanced homepage metadata in index.html
  }

  if (pathname === '/about') {
    const url = absUrl('/about');
    const image = absUrl('/images/prod1/1.png');
    return {
      status: 200,
      noindex: false,
      title: 'About EzzyVUE | LED Screen Company in Dubai, UAE',
      description:
        'Learn about EzzyVUE, a Dubai LED screen supplier delivering poster displays, indoor and outdoor LED modules, video walls, and digital signage across the UAE.',
      keywords:
        'about EzzyVUE, LED screen company Dubai, digital signage supplier UAE, EZZY VUE DISPLAY SYSTEMS TRADING L.L.C',
      url,
      ogType: 'website',
      image,
      imageAlt: 'About EzzyVUE LED display and digital signage company in Dubai',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'AboutPage',
            name: 'About EzzyVUE',
            description:
              'Learn about EzzyVUE, a Dubai LED screen supplier delivering poster displays, indoor and outdoor LED modules, video walls, and digital signage across the UAE.',
            url,
            about: {
              '@type': 'Organization',
              name: BRAND.legalName,
              alternateName: BRAND.name,
              email: BRAND.email,
              telephone: BRAND.telephone,
              areaServed: AREA_SERVED,
              sameAs: [BRAND.instagram],
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: absUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'About', item: url },
            ],
          },
        ],
      },
      noscript: `<main><h1>About EzzyVUE</h1><p>${escapeHtml(BRAND.legalName)} is a Dubai LED screen and digital signage supplier serving Dubai, Abu Dhabi, Sharjah, Ajman, and the UAE.</p><nav aria-label="EzzyVUE Pages"><ul>${buildNavLinks()}</ul></nav><p>Contact: <a href="mailto:${BRAND.email}">${BRAND.email}</a> | <a href="tel:${BRAND.telephone}">${BRAND.telephoneDisplay}</a></p></main>`,
    };
  }

  if (pathname === '/blogs') {
    const url = absUrl('/blogs');
    const image = absUrl('/images/blog/viewing-distance.jpg');
    return {
      status: 200,
      noindex: false,
      title: 'LED Screen Blog Dubai | EzzyVUE LED Display Guides',
      description:
        'Explore EzzyVUE LED screen guides for Dubai and UAE businesses covering viewing distance, indoor vs outdoor panels, office walls, retail, and weatherproofing.',
      keywords:
        'LED screen blog Dubai, LED display viewing distance guide, indoor vs outdoor LED screens, office LED screens Dubai, retail LED signage UAE',
      url,
      ogType: 'website',
      image,
      imageAlt: 'EzzyVUE LED display guides and blog articles for Dubai businesses',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Blog',
            name: 'EzzyVUE LED Screen Blog',
            description:
              'Explore EzzyVUE LED screen guides for Dubai and UAE businesses covering viewing distance, indoor vs outdoor panels, office walls, retail, and weatherproofing.',
            url,
            publisher: {
              '@type': 'Organization',
              name: BRAND.name,
              logo: { '@type': 'ImageObject', url: BRAND.logo },
            },
            blogPost: BLOG_POSTS.map((post) => ({
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.excerpt,
              image: absUrl(post.image),
              author: { '@type': 'Organization', name: BRAND.name },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: absUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
            ],
          },
        ],
      },
      noscript: `<main><h1>EzzyVUE LED Screen Blog &amp; Guides</h1><ul>${BLOG_POSTS.map((p) => `<li><strong>${escapeHtml(p.title)}</strong>: ${escapeHtml(p.excerpt)}</li>`).join('')}</ul><nav aria-label="EzzyVUE Pages"><ul>${buildNavLinks()}</ul></nav></main>`,
    };
  }

  if (pathname.startsWith('/products/')) {
    const slug = pathname.slice('/products/'.length);
    const product = PRODUCTS.find((item) => item.slug === slug);
    if (product) {
      const url = absUrl(`/products/${product.slug}`);
      const image = absUrl(product.image);
      const graph = [
        {
          '@type': 'Product',
          name: product.name,
          category: product.category,
          description: product.summary,
          url,
          image: product.gallery.map(absUrl),
          brand: { '@type': 'Brand', name: BRAND.name },
          seller: {
            '@type': 'Organization',
            name: BRAND.legalName,
            url: absUrl('/'),
            telephone: BRAND.telephone,
            email: BRAND.email,
          },
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'AED',
            availability: 'https://schema.org/InStock',
            areaServed: AREA_SERVED,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: absUrl('/') },
            { '@type': 'ListItem', position: 2, name: product.name, item: url },
          ],
        },
      ];

      if (product.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: product.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        });
      }

      return {
        status: 200,
        noindex: false,
        title: product.title,
        description: product.description,
        keywords: product.keywords,
        url,
        ogType: 'product',
        image,
        imageAlt: product.imageAlt,
        schema: { '@context': 'https://schema.org', '@graph': graph },
        noscript: `<main><h1>${escapeHtml(product.name)}</h1><p>${escapeHtml(product.summary)}</p>${
          product.faqs.length
            ? `<section><h2>Frequently Asked Questions</h2>${product.faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`
            : ''
        }<nav aria-label="EzzyVUE Products"><ul>${buildNavLinks()}</ul></nav><p>Contact: <a href="mailto:${BRAND.email}">${BRAND.email}</a> | <a href="tel:${BRAND.telephone}">${BRAND.telephoneDisplay}</a></p></main>`,
      };
    }
  }

  return {
    status: 404,
    noindex: true,
    title: 'Page Not Found | EzzyVUE',
    description: 'The requested EzzyVUE page could not be found. Browse our LED screens, modules, and digital signage solutions in Dubai, UAE.',
    keywords: 'EzzyVUE, LED screen Dubai',
    url: absUrl('/404'),
    ogType: 'website',
    image: BRAND.defaultImage,
    imageAlt: 'EzzyVUE LED displays in Dubai, UAE',
    schema: null,
    noscript: `<main><h1>Page Not Found</h1><p>The page you are looking for does not exist.</p><nav aria-label="EzzyVUE Pages"><ul><li><a href="/">Home</a></li>${buildNavLinks()}</ul></nav></main>`,
  };
}

function renderHtml(routeSeo) {
  if (!routeSeo) return INDEX_TEMPLATE;

  let html = INDEX_TEMPLATE;
  const robotsValue = routeSeo.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(routeSeo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="description" content="${escapeHtml(routeSeo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="keywords" content="${escapeHtml(routeSeo.keywords)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/i,
    `<meta name="robots" content="${robotsValue}" />`
  );
  html = html.replace(
    /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/>/i,
    `<meta name="googlebot" content="${robotsValue}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escapeHtml(routeSeo.url)}" />`
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="en-ae"\s+href="[^"]*"\s*\/>/i,
    `<link rel="alternate" hreflang="en-ae" href="${escapeHtml(routeSeo.url)}" />`
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/i,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(routeSeo.url)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta property="og:title" content="${escapeHtml(routeSeo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta property="og:description" content="${escapeHtml(routeSeo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:type" content="${escapeHtml(routeSeo.ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${escapeHtml(routeSeo.url)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image" content="${escapeHtml(routeSeo.image)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:secure_url" content="${escapeHtml(routeSeo.image)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:type" content="${getImageMime(routeSeo.image)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:alt" content="${escapeHtml(routeSeo.imageAlt)}" />`
  );
  const ogDims = getOgImageDimensions(routeSeo.image);
  html = html.replace(/\s*<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/>/i, '');
  html = html.replace(/\s*<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/>/i, '');
  if (ogDims) {
    html = html.replace(
      /(<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/>)/i,
      `$1\n  <meta property="og:image:width" content="${ogDims.width}" />\n  <meta property="og:image:height" content="${ogDims.height}" />`
    );
  }
  if (routeSeo.ogType === 'product') {
    html = html.replace(
      /(<meta\s+property="og:url"\s+content="[^"]*"\s*\/>)/i,
      `$1\n  <meta property="product:brand" content="${escapeHtml(BRAND.name)}" />\n  <meta property="product:availability" content="in stock" />\n  <meta property="product:price:currency" content="AED" />`
    );
  }
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(routeSeo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(routeSeo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image" content="${escapeHtml(routeSeo.image)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(routeSeo.imageAlt)}" />`
  );

  const schemaBlock = routeSeo.schema
    ? `<script type="application/ld+json">${JSON.stringify(routeSeo.schema)}</script>`
    : '';
  html = html.replace(
    /<!--SEO_JSON_LD_START-->[\s\S]*?<!--SEO_JSON_LD_END-->/,
    `<!--SEO_JSON_LD_START-->\n  ${schemaBlock}\n  <!--SEO_JSON_LD_END-->`
  );

  html = html.replace(
    /<!--SEO_NOSCRIPT_START-->[\s\S]*?<!--SEO_NOSCRIPT_END-->/,
    `<!--SEO_NOSCRIPT_START-->\n    <noscript>${routeSeo.noscript}</noscript>\n    <!--SEO_NOSCRIPT_END-->`
  );

  return html;
}

function sendBuffer(req, res, statusCode, headers, body, ext, mtime = null) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const canGzip = COMPRESSIBLE_EXTS.has(ext) && body.length > 512 && acceptEncoding.includes('gzip');
  const etag = `W/"${body.length}-${crypto.createHash('sha1').update(body).digest('hex').slice(0, 12)}"`;

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('ETag', etag);
  if (mtime) {
    res.setHeader('Last-Modified', mtime.toUTCString());
  }

  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }

  // Conditional request support (304 Not Modified) for crawl efficiency
  const ifNoneMatch = req.headers['if-none-match'];
  const ifModifiedSince = req.headers['if-modified-since'];
  if (
    statusCode === 200 &&
    ((ifNoneMatch && ifNoneMatch === etag) ||
      (!ifNoneMatch && ifModifiedSince && mtime && mtime.getTime() <= new Date(ifModifiedSince).getTime() + 1000))
  ) {
    res.writeHead(304);
    return res.end();
  }

  if (canGzip) {
    const compressed = zlib.gzipSync(body);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', compressed.length);
    res.writeHead(statusCode);
    if (req.method === 'HEAD') return res.end();
    return res.end(compressed);
  }

  res.setHeader('Content-Length', body.length);
  res.writeHead(statusCode);
  if (req.method === 'HEAD') return res.end();
  return res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  const rawPathname = decodeURIComponent(parsedUrl.pathname);

  // Canonical 301 redirects for duplicate URL forms
  if (rawPathname === '/index.html') {
    res.writeHead(301, { Location: `/${parsedUrl.search}` });
    return res.end();
  }
  if (rawPathname.length > 1 && rawPathname.endsWith('/') && !path.extname(rawPathname)) {
    const trimmed = rawPathname.replace(/\/+$/, '');
    res.writeHead(301, { Location: `${trimmed}${parsedUrl.search}` });
    return res.end();
  }

  // Block hidden files and server source
  const normalizedRel = path.normalize(rawPathname).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^\/+/, '');
  if (
    normalizedRel === 'server.js' ||
    normalizedRel === 'package.json' ||
    normalizedRel.toLowerCase().endsWith('.md') ||
    normalizedRel.toLowerCase().endsWith('.doc') ||
    normalizedRel.startsWith('.') ||
    normalizedRel.includes('/.')
  ) {
    const notFoundSeo = resolveRouteSeo('/404');
    const body = Buffer.from(renderHtml(notFoundSeo), 'utf8');
    return sendBuffer(
      req,
      res,
      404,
      {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Robots-Tag': 'noindex, nofollow',
      },
      body,
      '.html'
    );
  }

  // Serve icons/favicon-32x32.png for automatic /favicon.ico requests
  if (rawPathname === '/favicon.ico') {
    const faviconPath = path.join(__dirname, 'icons', 'favicon-32x32.png');
    if (fs.existsSync(faviconPath)) {
      const body = fs.readFileSync(faviconPath);
      return sendBuffer(
        req,
        res,
        200,
        { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' },
        body,
        '.png'
      );
    }
  }

  // Dedicated LED Wall Calculator page
  if (rawPathname === '/led-wall-calculator') {
    const calcPath = path.join(__dirname, 'led-wall-calculator', 'index.html');
    if (fs.existsSync(calcPath)) {
      const stat = fs.statSync(calcPath);
      const body = fs.readFileSync(calcPath);
      return sendBuffer(
        req,
        res,
        200,
        { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
        body,
        '.html',
        stat.mtime
      );
    }
  }

  // Serve existing static files (assets, images, icons, sitemap.xml, robots.txt, llms.txt, webmanifest)
  if (normalizedRel) {
    const candidatePath = path.resolve(__dirname, normalizedRel);
    if (candidatePath.startsWith(__dirname + path.sep) && fs.existsSync(candidatePath)) {
      const stat = fs.statSync(candidatePath);
      if (stat.isFile()) {
        const ext = path.extname(candidatePath).toLowerCase();
        const body = fs.readFileSync(candidatePath);
        const baseMime = MIME_TYPES[ext] || 'application/octet-stream';
        const contentType = baseMime.startsWith('image/') && ext !== '.svg' && ext !== '.ico'
          ? detectMimeFromBuffer(body, baseMime)
          : baseMime;
        let cacheControl = 'public, max-age=3600';
        if (normalizedRel.startsWith('assets/')) {
          cacheControl = 'public, max-age=31536000, immutable';
        } else if (normalizedRel.startsWith('images/') || normalizedRel.startsWith('icons/')) {
          cacheControl = 'public, max-age=604800';
        }
        return sendBuffer(
          req,
          res,
          200,
          { 'Content-Type': contentType, 'Cache-Control': cacheControl },
          body,
          ext,
          stat.mtime
        );
      }
    }
  }

  // Dynamic per-route SEO HTML rendering (with real HTTP 404 for unknown routes)
  const routeSeo = resolveRouteSeo(rawPathname);
  const statusCode = routeSeo ? routeSeo.status : 200;
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
  };
  if (routeSeo?.noindex) {
    headers['X-Robots-Tag'] = 'noindex, nofollow';
  }
  const body = Buffer.from(renderHtml(routeSeo), 'utf8');
  return sendBuffer(req, res, statusCode, headers, body, '.html');
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
