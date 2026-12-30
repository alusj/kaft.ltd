/**
 * Photo slides: an introduction on the home page, and a set for each division
 * shown just after the division page's header text.
 *
 * Photos come from Unsplash under the Unsplash License (free to use, including
 * commercially; credit is appreciated but not required). They are served from
 * Unsplash's image CDN at the size each screen needs. To swap one, replace its id
 * with the id from the photo's images.unsplash.com address, and keep a credit.
 */
export interface Slide {
  /** Unsplash image id, e.g. "photo-1498050108023-c5249f4df085" */
  photo: string;
  /** Short label shown on the slide */
  label: string;
  /** One line under the label */
  caption: string;
  /** Description of the photo for screen readers */
  alt: string;
}

export const slideImage = (photo: string, width: number, height: number) =>
  `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&h=${height}&q=70`;

const P = {
  code: "photo-1498050108023-c5249f4df085",
  servers: "photo-1558494949-ef010cbdcc31",
  security: "photo-1550751827-4bd374c3f58b",
  network: "photo-1544197150-b99a580bb7a8",
  handshake: "photo-1521791136064-7986c2920216",
  meeting: "photo-1556761175-5973dc0f32e7",
  finance: "photo-1554224155-6726b3ff858f",
  postits: "photo-1552664730-d307ca884978",
  pitch: "photo-1542744173-8e7e53415bb0",
  justice: "photo-1589829545856-d10d557cf95f",
  library: "photo-1505664194779-8beaceb93744",
  signing: "photo-1450101499163-c8848c66ca85",
  laptopStethoscope: "photo-1576091160550-2173dba999ef",
  doctorPhone: "photo-1576091160399-112ba8d25d1d",
  stethoscope: "photo-1505751172876-fa1923c5c528",
  students: "photo-1522202176988-66273c2fd55f",
  classroom: "photo-1524178232363-1fb2b075b655",
  coders: "photo-1531482615713-2afd69097998",
  laptop: "photo-1517694712202-14dd9538aa97",
  circuit: "photo-1518770660439-4636190af475",
  processor: "photo-1591799264318-7e6ef8ddb7ea",
  keys: "photo-1560518883-ce09059eeffa",
  house: "photo-1564013799919-ab600027ffc6",
  newHouse: "photo-1600585154340-be6161a56a0c",
  site: "photo-1504307651254-35680f356dfd",
  crew: "photo-1541888946425-d81bb19240f5",
  plans: "photo-1503387762-592deb58ef4e",
} as const;

/** Home page introduction: what KAFT works on. */
export const introSlides: Slide[] = [
  { photo: P.code, label: "Technology", caption: "Software, networks and IT systems for businesses and institutions.", alt: "A laptop showing code on a bright desk" },
  { photo: P.postits, label: "Entrepreneurship", caption: "Helping founders turn an idea into a business with a clear plan.", alt: "A team planning with sticky notes on a wall" },
  { photo: P.handshake, label: "Business & partnerships", caption: "Clear, documented agreements with partners and clients.", alt: "Two people shaking hands across a table" },
  { photo: P.justice, label: "Legal", caption: "Making professional legal support easier to find.", alt: "A statue of Lady Justice holding scales" },
  { photo: P.doctorPhone, label: "Health", caption: "Reliable health information and local care.", alt: "A doctor in a white coat using a phone" },
  { photo: P.coders, label: "Education", caption: "Practical skills, learned by building real things.", alt: "Two young people working together at a computer" },
  { photo: P.site, label: "Construction & real estate", caption: "Building and property projects, explained clearly from the start.", alt: "Builders in safety vests on a construction site" },
];

/** Slides shown just after each division page's header text, by division slug. */
export const divisionSlides: Record<string, Slide[]> = {
  technologies: [
    { photo: P.code, label: "Software & digital products", caption: "Websites, web apps and mobile apps built around how you work.", alt: "A laptop showing code on a bright desk" },
    { photo: P.network, label: "Networks & connectivity", caption: "Planning, installing and managing the networks that keep teams connected.", alt: "Network cables plugged into a patch panel" },
    { photo: P.security, label: "Security, data & cloud", caption: "Protecting systems and information on reliable platforms.", alt: "A glowing circuit board" },
    { photo: P.servers, label: "IT infrastructure", caption: "Server rooms, cabling and the systems behind daily work.", alt: "Server racks with neatly run cables" },
    { photo: P.meeting, label: "Consulting & integration", caption: "Independent advice and the work to make systems fit together.", alt: "A presenter speaking to a team in an office" },
  ],
  academy: [
    { photo: P.classroom, label: "Digital foundations", caption: "Everyday computer and productivity skills every learner needs.", alt: "Learners in a classroom facing a screen" },
    { photo: P.coders, label: "Software & development", caption: "Programming for the web and mobile, taught through projects.", alt: "Two young people working together at a computer" },
    { photo: P.students, label: "Professional growth", caption: "Workplace skills that turn technical ability into opportunity.", alt: "Students laughing while studying with laptops" },
  ],
  "computer-lab": [
    { photo: P.circuit, label: "Repairs & diagnostics", caption: "Finding the real cause of a fault and fixing it properly.", alt: "Close-up of a computer circuit board" },
    { photo: P.processor, label: "Upgrades & software", caption: "Making existing devices faster and up to date.", alt: "A processor fitted on a motherboard" },
    { photo: P.laptop, label: "Maintenance & data", caption: "Keeping devices healthy and protecting important files.", alt: "A laptop on a desk with a plant and a cup" },
  ],
  entrepreneurship: [
    { photo: P.postits, label: "Start & plan", caption: "Turning an idea into a business with a clear model and next steps.", alt: "A team planning with sticky notes on a wall" },
    { photo: P.pitch, label: "Learn & innovate", caption: "Building entrepreneurial skills and supporting promising ideas.", alt: "A team around a table with laptops during a presentation" },
    { photo: P.handshake, label: "Partner & invest", caption: "Connecting businesses with partners and opportunities.", alt: "Two people shaking hands across a table" },
    { photo: P.finance, label: "Audit & compliance", caption: "Independent reviews that keep organisations accountable.", alt: "Hands working through financial papers with a calculator" },
  ],
  "real-estate": [
    { photo: P.keys, label: "Buy, sell & rent", caption: "Helping buyers, sellers, landlords and tenants find the right match.", alt: "House keys beside a small model house" },
    { photo: P.house, label: "Manage & advise", caption: "Looking after property and advising on real estate decisions.", alt: "A two-storey house with a pool" },
    { photo: P.newHouse, label: "Develop", caption: "Bringing new residential and commercial property to market.", alt: "A modern house lit up at dusk" },
    { photo: P.signing, label: "Agree & complete", caption: "Support through to a clear, documented agreement.", alt: "A hand signing a document" },
  ],
  construction: [
    { photo: P.site, label: "Building", caption: "New buildings, and renovation of existing ones.", alt: "Builders in safety vests on a construction site" },
    { photo: P.crew, label: "Civil & infrastructure", caption: "The roads, drainage and structures communities depend on.", alt: "A construction crew standing on a large site" },
    { photo: P.plans, label: "Management & advisory", caption: "Planning and overseeing projects so they stay on track.", alt: "Hands rolling out building plans on a table" },
  ],
  health: [
    { photo: P.doctorPhone, label: "Health information", caption: "Helping people find reliable health information and local care.", alt: "A doctor in a white coat using a phone" },
    { photo: P.stethoscope, label: "Community health education", caption: "Common health topics explained in everyday language.", alt: "A stethoscope on a white surface" },
    { photo: P.laptopStethoscope, label: "Digital tools for clinics", caption: "Tools designed with clinic staff to share information and plan visits.", alt: "Hands typing on a laptop next to a stethoscope" },
  ],
  legal: [
    { photo: P.justice, label: "Legal support", caption: "Making professional legal support easier to find.", alt: "A statue of Lady Justice holding scales" },
    { photo: P.library, label: "Public legal education", caption: "Resources that explain common documents and processes.", alt: "A library of law books with marble busts" },
    { photo: P.signing, label: "Support for businesses", caption: "Connecting entrepreneurs with qualified practitioners.", alt: "A hand signing a document" },
  ],
};
