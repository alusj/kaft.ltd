import type { Division, DivisionId } from "@/types/content";

export const divisions: Division[] = [
  {
    id: "technologies",
    slug: "technologies",
    index: "01",
    name: "KAFT Technologies",
    shortName: "Technologies",
    summary: "Software, networks and digital infrastructure for businesses and institutions.",
    description:
      "The technology and digital infrastructure division of KAFT, delivering software, connectivity and IT systems that help organizations operate, scale and stay secure.",
    accent: "var(--color-div-tech)",
    audiences: [
      "Small and growing businesses",
      "Schools and training institutions",
      "NGOs and development organizations",
      "Government and public institutions",
      "Startups building digital products",
    ],
    capabilities: [
      {
        title: "Software & digital products",
        text: "Custom software, websites and mobile apps designed around how your organization actually works.",
        services: [
          "Software development and digital solutions",
          "Website and web application development",
          "Mobile application development",
        ],
      },
      {
        title: "Networks & connectivity",
        text: "Planning, installing and managing the networks that keep teams and sites connected.",
        services: [
          "Computer networking and network infrastructure",
          "Network installation and configuration",
          "Internet connectivity solutions and network management",
          "Starlink satellite internet installation",
          "Structured voice and data cabling, including fiber optic networks",
        ],
      },
      {
        title: "Security, data & cloud",
        text: "Protecting systems and information, and moving workloads onto reliable cloud platforms.",
        services: [
          "Cybersecurity and IT infrastructure support",
          "Database design, management and cloud solutions",
          "Website hosting",
        ],
      },
      {
        title: "Communication & access systems",
        text: "Installing and maintaining the systems that connect calls and control who gets in.",
        services: [
          "PBX and business telephone systems",
          "Intercom system installation",
          "Biometric and access control systems, installation and maintenance",
        ],
      },
      {
        title: "Consulting & integration",
        text: "Independent technology advice and the hands-on work to make different systems work together.",
        services: [
          "IT consulting and technology support",
          "Technology integration for businesses and institutions",
          "AI, machine learning and workflow automation",
          "IT and information systems audits",
        ],
      },
    ],
    process: [
      { title: "Discover", text: "We learn your goals, users, existing systems and constraints." },
      { title: "Design", text: "We agree on scope, architecture and a clear delivery plan." },
      { title: "Build", text: "We deliver in stages, with regular reviews so there are no surprises." },
      { title: "Support", text: "We deploy, train your team and stay available for maintenance." },
    ],
    primaryAction: { label: "Start a project", anchor: "inquiry" },
  },
  {
    id: "academy",
    slug: "academy",
    index: "02",
    name: "KAFT Academy",
    shortName: "Academy",
    summary: "Practical digital skills, technology training and professional development.",
    description:
      "An education and professional development initiative focused on practical technology skills, with the long-term goal of establishing a dedicated computer school and technology learning center.",
    accent: "var(--color-div-academy)",
    audiences: [
      "Students and school leavers",
      "Job seekers building employable skills",
      "Working professionals",
      "Entrepreneurs and small business owners",
      "Organizations training their staff",
    ],
    capabilities: [
      {
        title: "Digital foundations",
        text: "The everyday computer and productivity skills that every learner and workplace needs.",
        services: [
          "Computer literacy and digital skills",
          "Microsoft Office and productivity tools",
          "Hardware maintenance and troubleshooting",
        ],
      },
      {
        title: "Software & development",
        text: "Programming and building for the web and mobile, taught through practical projects.",
        services: ["Computer programming and software development", "Web and mobile development"],
      },
      {
        title: "Infrastructure & security",
        text: "Running networks and systems, and keeping them secure.",
        services: ["Networking and system administration", "Cybersecurity fundamentals"],
      },
      {
        title: "Creative & emerging tech",
        text: "Design skills and an introduction to artificial intelligence and new technologies.",
        services: ["Graphic design and digital creativity", "Artificial intelligence and emerging technologies"],
      },
      {
        title: "Professional growth",
        text: "Workplace and business skills that turn technical ability into opportunity.",
        services: [
          "Professional and entrepreneurship training",
          "Seminars and workshops in IT, accounting, auditing and management",
        ],
      },
    ],
    process: [
      { title: "Register interest", text: "Tell us which program you want and how you prefer to learn." },
      { title: "Placement", text: "We help you choose the right starting level for your experience." },
      { title: "Practical learning", text: "Hands-on sessions built around real tools and real tasks." },
      { title: "Apply your skills", text: "Projects that build a portfolio. Certification details are announced per program." },
    ],
    primaryAction: { label: "View programs", anchor: "programs" },
  },
  {
    id: "computer-lab",
    slug: "computer-lab",
    index: "03",
    name: "KAFT Computer Lab & Technical Services",
    shortName: "Computer Lab",
    summary: "Repairs, diagnostics, maintenance and hands-on IT support for devices.",
    description:
      "Practical computer and device services, from diagnostics and repairs to maintenance, upgrades and on-site IT support for organizations.",
    accent: "var(--color-div-lab)",
    audiences: [
      "Individuals and students",
      "Home offices and freelancers",
      "Small businesses",
      "Schools and institutions",
      "Organizations needing ongoing IT support",
    ],
    capabilities: [
      {
        title: "Repairs & diagnostics",
        text: "Finding the real cause of a fault and fixing it properly.",
        services: [
          "Laptop and desktop repairs",
          "Computer diagnostics",
          "Phone and electronic device repairs",
          "Printer servicing",
        ],
      },
      {
        title: "Upgrades & software",
        text: "Making existing devices faster, more capable and up to date.",
        services: [
          "Hardware replacement and upgrades",
          "Software installation and troubleshooting",
          "Operating system installation",
        ],
      },
      {
        title: "Maintenance & data",
        text: "Keeping devices healthy and helping protect and recover important files.",
        services: ["Computer maintenance", "Data recovery and backup assistance"],
      },
      {
        title: "Equipment & organizational support",
        text: "Accessories, equipment and dependable IT support for teams.",
        services: ["Computer accessories and technology equipment", "IT support for organizations"],
      },
    ],
    process: [
      { title: "Request", text: "Describe the problem using the service request form or WhatsApp." },
      { title: "Diagnose", text: "We assess the device and explain the options before work begins." },
      { title: "Repair", text: "Work goes ahead once you have approved it." },
      { title: "Return", text: "We hand the device back, explain what was done and follow up." },
    ],
    primaryAction: { label: "Request service", anchor: "service-request" },
  },
  {
    id: "enterprise",
    slug: "entrepreneurship",
    index: "04",
    name: "KAFT Entrepreneurship & Business Development",
    shortName: "Entrepreneurship",
    summary: "Building entrepreneurs and helping businesses plan, digitize and grow.",
    description:
      "Supporting individuals, startups and SMEs with business planning, digital transformation and the innovation support needed to build lasting enterprises.",
    accent: "var(--color-div-enterprise)",
    audiences: [
      "Aspiring entrepreneurs",
      "Early-stage startups",
      "Small and medium enterprises",
      "Organizations going digital",
      "Investors and ecosystem partners",
    ],
    capabilities: [
      {
        title: "Start & plan",
        text: "Turning an idea into a business with a clear model, plan and next steps.",
        services: ["Startup support", "Business planning", "Business development consulting"],
      },
      {
        title: "Digitize & grow",
        text: "Using technology, marketing and strategy to reach more customers and run more efficiently.",
        services: [
          "Digital transformation for SMEs",
          "Business technology solutions",
          "Digital marketing and business strategy",
          "IT-based accounting and inventory management solutions",
        ],
      },
      {
        title: "Learn & innovate",
        text: "Building entrepreneurial skills and supporting promising ideas as they develop.",
        services: ["Entrepreneurship education", "Innovation and startup incubation"],
      },
      {
        title: "Partner & invest",
        text: "Connecting businesses with partners and opportunities for growth.",
        services: ["Partnerships and investment opportunities"],
      },
      {
        title: "Audit & compliance",
        text: "Independent reviews and advice that keep organizations accountable and on the right side of regulation.",
        services: [
          "Financial, personnel and process audits",
          "Financial management and tax planning",
          "Due diligence and regulatory compliance advice",
        ],
      },
    ],
    process: [
      { title: "Conversation", text: "We listen to where your business is and where you want it to go." },
      { title: "Assessment", text: "We identify the gaps and opportunities that matter most." },
      { title: "Plan", text: "We agree on practical priorities, milestones and support." },
      { title: "Follow-through", text: "We work alongside you as the plan is put into action." },
    ],
    primaryAction: { label: "Get business support", anchor: "inquiry" },
  },
  {
    id: "real-estate",
    slug: "real-estate",
    index: "05",
    name: "KAFT Real Estate",
    shortName: "Real Estate",
    summary: "Property sales, leasing, land opportunities and property management.",
    description:
      "Connecting people and organizations with residential, commercial and land opportunities, supported by property management and consulting.",
    accent: "var(--color-div-realestate)",
    audiences: [
      "Home buyers and renters",
      "Businesses seeking commercial space",
      "Landowners and investors",
      "Property owners needing management",
      "Buyers and investors living abroad",
    ],
    capabilities: [
      {
        title: "Buy, sell & rent",
        text: "Helping buyers, sellers, landlords and tenants find the right match.",
        services: [
          "Property sales",
          "Property rentals and leasing",
          "Commercial and residential property opportunities",
        ],
      },
      {
        title: "Land",
        text: "Identifying land opportunities for homes, businesses and development.",
        services: ["Land acquisition opportunities"],
      },
      {
        title: "Manage & advise",
        text: "Looking after property on behalf of owners and advising on real estate decisions.",
        services: ["Property management", "Real estate consulting"],
      },
      {
        title: "Develop",
        text: "Bringing new residential and commercial property to market.",
        services: ["Property development"],
      },
    ],
    process: [
      { title: "Inquire", text: "Tell us what you are looking for, or what you want to list." },
      { title: "Match", text: "We identify properties or buyers that fit your requirements." },
      { title: "Verify & view", text: "Documentation is reviewed and viewings are arranged." },
      { title: "Agree & complete", text: "We support you through to a clear, documented agreement." },
    ],
    primaryAction: { label: "Browse properties", anchor: "listings" },
  },
  {
    id: "construction",
    slug: "construction",
    index: "06",
    name: "KAFT Construction & Infrastructure",
    shortName: "Construction",
    summary: "Residential, commercial and civil works with disciplined project management.",
    description:
      "Construction, renovation and infrastructure development, delivered through careful project management and engineering partnerships.",
    accent: "var(--color-div-construction)",
    audiences: [
      "Homeowners and families",
      "Businesses and commercial owners",
      "Institutions and developers",
      "Public-sector and community projects",
      "Engineering and construction partners",
    ],
    capabilities: [
      {
        title: "Building",
        text: "New residential and commercial buildings, and renovation of existing ones.",
        services: ["Residential construction", "Commercial construction", "Building renovation"],
      },
      {
        title: "Civil & infrastructure",
        text: "The roads, drainage and structures that communities and businesses depend on.",
        services: ["Civil works", "Infrastructure development"],
      },
      {
        title: "Management & advisory",
        text: "Planning, coordinating and overseeing projects so they stay on track.",
        services: ["Project management", "Construction consulting"],
      },
      {
        title: "Maintenance & partnerships",
        text: "Keeping buildings in good condition and working with specialist partners.",
        services: ["Building maintenance", "Engineering and construction partnerships"],
      },
    ],
    process: [
      { title: "Brief", text: "We understand the site, the purpose of the project and your budget." },
      { title: "Plan & design", text: "Scope, drawings, approvals and schedule are agreed." },
      { title: "Build", text: "Work is managed on site with regular progress reporting." },
      { title: "Handover", text: "The project is completed, inspected and handed over, with maintenance available." },
    ],
    primaryAction: { label: "Discuss a project", anchor: "inquiry" },
  },
];

export const divisionPath = (d: {slug:string}) => `/divisions/${d.slug}`;
export const getDivision = (id: DivisionId) => divisions.find((d) => d.id === id)!;
export const getDivisionBySlug = (slug: string | undefined) => divisions.find((d) => d.slug === slug);
