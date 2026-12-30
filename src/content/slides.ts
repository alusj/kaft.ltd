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

const PHOTOS = {
  code: { photo: "photo-1498050108023-c5249f4df085" },
  servers: { photo: "photo-1558494949-ef010cbdcc31" },
  security: { photo: "photo-1550751827-4bd374c3f58b" },
  network: { photo: "photo-1544197150-b99a580bb7a8" },
  globe: { photo: "photo-1451187580459-43490279c0fa" },
  handshake: { photo: "photo-1521791136064-7986c2920216" },
  meeting: { photo: "photo-1556761175-5973dc0f32e7" },
  team: { photo: "photo-1600880292203-757bb62b4baf" },
  payment: { photo: "photo-1556740749-887f6717d7e4" },
  finance: { photo: "photo-1554224155-6726b3ff858f" },
  postits: { photo: "photo-1552664730-d307ca884978" },
  pitch: { photo: "photo-1542744173-8e7e53415bb0" },
  startup: { photo: "photo-1556761175-b413da4baf72" },
  gavel: { photo: "photo-1589829545856-d10d557cf95f" },
  lawBooks: { photo: "photo-1505664194779-8beaceb93744" },
  signing: { photo: "photo-1450101499163-c8848c66ca85" },
  doctor: { photo: "photo-1576091160550-2173dba999ef" },
  doctor2: { photo: "photo-1576091160399-112ba8d25d1d" },
  stethoscope: { photo: "photo-1505751172876-fa1923c5c528" },
  clinic: { photo: "photo-1579684385127-1ef15d508118" },
  students: { photo: "photo-1522202176988-66273c2fd55f" },
  classroom: { photo: "photo-1524178232363-1fb2b075b655" },
  coworkers: { photo: "photo-1531482615713-2afd69097998" },
  laptop: { photo: "photo-1517694712202-14dd9538aa97" },
  circuit: { photo: "photo-1518770660439-4636190af475" },
  repair: { photo: "photo-1588702547923-7093a6c3ba33" },
  motherboard: { photo: "photo-1591799264318-7e6ef8ddb7ea" },
  keys: { photo: "photo-1560518883-ce09059eeffa" },
  house: { photo: "photo-1564013799919-ab600027ffc6" },
  house2: { photo: "photo-1600585154340-be6161a56a0c" },
  city: { photo: "photo-1486406146926-c627a92ad1ab" },
  site: { photo: "photo-1504307651254-35680f356dfd" },
  crane: { photo: "photo-1541888946425-d81bb19240f5" },
  plans: { photo: "photo-1503387762-592deb58ef4e" },
  engineer: { photo: "photo-1581094794329-c8112a89af12" },
} as const;

export const ALL_PHOTOS = PHOTOS;
