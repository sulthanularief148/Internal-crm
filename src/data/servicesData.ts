export interface ServiceFeature {
  title: string;
  description: string;
  icon: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface ServiceData {
  slug: string;
  name: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
    primaryKeyword: string;
    secondaryKeywords: string[];
    longTailKeywords: string[];
    suggestedBlogs: string[];
  };
  hero: {
    headline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  problem: {
    headline: string;
    points: string[];
  };
  solution: {
    headline: string;
    points: string[];
  };
  features: ServiceFeature[];
  process: { title: string; description: string }[];
  pricing: {
    model: string;
    description: string;
    options: string[];
  };
  faqs: ServiceFAQ[];
}

export const services: ServiceData[] = [
  {
    slug: "website-development",
    name: "Website Development Services",
    seo: {
      title: "Website Development Services India | WebFarm Technology",
      description: "Get performance-optimized, responsive custom website development services in India. We design fast, secure web systems designed to convert visitors into clients.",
      keywords: ["website development services India", "custom web systems", "fast landing pages", "business web development"],
      primaryKeyword: "website development services India",
      secondaryKeywords: ["custom web systems", "business web development", "responsive site layouts"],
      longTailKeywords: ["lead generation website development India", "performance optimized corporate web systems"],
      suggestedBlogs: [
        "How fast load speeds boost web conversion rates by 50%",
        "Why clean static rendering beats heavy dynamic frameworks for corporate web presence"
      ]
    },
    hero: {
      headline: "Accelerate Customer Workflows with Fast Web Systems",
      description: "Convert visitors into qualified leads with responsive, secure, and search-optimized web applications designed for business outcomes.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "View Worksheets"
    },
    problem: {
      headline: "Common Client Web Challenges",
      points: [
        "High user bounce rates due to slow page loads and heavy scripts.",
        "Unresponsive layouts that render poorly on mobile screens.",
        "Poor search ranking from missing sitemaps and unoptimized code structures."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Optimizing scripts to render web elements in milliseconds.",
        "Mobile-first responsive design tested across dozens of devices.",
        "Fully pre-rendered static paths with clean metadata structures."
      ]
    },
    features: [
      { title: "Static Pre-Rendering", description: "Enables instant page loading and smooth site crawls.", icon: "Cpu" },
      { title: "SEO-Ready Layouts", description: "Metadata and structural schemas built directly into the templates.", icon: "Search" },
      { title: "Secure Form Routing", description: "Inputs are sanitized on submit to prevent unauthorized access.", icon: "Shield" },
      { title: "Modular Architecture", description: "Enables fast visual layout updates without code breaks.", icon: "Layers" }
    ],
    process: [
      { title: "Discovery", description: "Mapping site maps and content sections based on target search intents." },
      { title: "Wireframing", description: "Creating clickable layout mockups in Figma." },
      { title: "Development", description: "Writing clean, component-based code structures." },
      { title: "QA Testing", description: "Validating page speeds and responsive alignments." },
      { title: "Deployment", description: "Hosting on secure cloud servers with SSL verifications." }
    ],
    pricing: {
      model: "Milestone-Based Custom Quotation",
      description: "Every web layout is scoped to your exact business requirements.",
      options: ["MVP Landing Layouts", "Corporate Portals", "Custom Web Portfolios"]
    },
    faqs: [
      { question: "How long does a custom corporate website take to build?", answer: "Typically between 3 to 6 weeks depending on content structure and asset design." },
      { question: "Are your websites optimized for mobile screens?", answer: "Yes, every layout is built mobile-first and tested on all modern browsers." },
      { question: "Do you configure search console sitemaps?", answer: "Yes, sitemap.xml and robots.txt files are configured out of the box." },
      { question: "How do you ensure fast load speeds?", answer: "We use pre-rendered static components, image compression, and optimized script loading." },
      { question: "Is hosting setup included in your service?", answer: "We set up secure cloud hosting configurations during deployment." },
      { question: "Can we edit site text ourselves later?", answer: "Yes, we structure content keys to allow simple text modifications." },
      { question: "Do you sanitize lead forms against spam?", answer: "Yes, all forms include intake validation and sanitization filters." },
      { question: "How do you handle site maintenance?", answer: "We offer monthly maintenance retainers covering security audits and framework updates." },
      { question: "Will the site rank on Google search?", answer: "We build all structural elements for SEO, though search ranking depends on content strategy." },
      { question: "Do you provide custom design assets?", answer: "Yes, we design custom icons and visual schemas aligned with your brand." }
    ]
  },
  {
    slug: "mobile-app-development",
    name: "Mobile App Development",
    seo: {
      title: "Custom Mobile App Development | WebFarm Technology",
      description: "Partner with WebFarm for custom mobile app development. We build secure, offline-ready iOS and Android mobile solutions to streamline business operations.",
      keywords: ["custom mobile app development", "offline-ready mobile applications", "cross-platform app engineering"],
      primaryKeyword: "custom mobile app development",
      secondaryKeywords: ["offline-ready mobile applications", "cross-platform app engineering"],
      longTailKeywords: ["offline data sync mobile app development", "secure business mobile apps India"],
      suggestedBlogs: [
        "Why offline-first data caching is critical for field operation apps",
        "Choosing between hybrid cross-platform apps and native mobile systems"
      ]
    },
    hero: {
      headline: "Engage Mobile Teams and Customers Offline",
      description: "Keep operations moving with high-fidelity, offline-ready mobile applications built to optimize business performance.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Get Scoping Worksheet"
    },
    problem: {
      headline: "Common Client Mobile Bottlenecks",
      points: [
        "Applications freeze or fail to load when field agents lose network signal.",
        "Slow load times due to heavy data synchronization packets.",
        "Fragmented codebases that require separate, expensive iOS and Android updates."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Implementing offline local data stores that sync automatically when reconnected.",
        "Optimizing API calls to sync small, lightweight data packets.",
        "Leveraging cross-platform frameworks to build one codebase for both platforms."
      ]
    },
    features: [
      { title: "Offline Cache Sync", description: "Enables offline work, saving progress to local memory.", icon: "WifiOff" },
      { title: "Shared Codebases", description: "Updates target iOS and Android simultaneously.", icon: "Layers" },
      { title: "Secure Authentication", description: "Tokens are encrypted and stored inside secure device nodes.", icon: "Lock" },
      { title: "Optimized REST APIs", description: "Ensures minimal battery drain and light data payloads.", icon: "Activity" }
    ],
    process: [
      { title: "Discovery", description: "Mapping out user flows and offline requirements." },
      { title: "UI Mockups", description: "Creating clickable mobile prototypes in Figma." },
      { title: "Architecture", description: "Designing database tables and sync logic." },
      { title: "Development", description: "Writing modular, cross-platform mobile code." },
      { title: "Verification", description: "Testing offline states and API fail-safes." }
    ],
    pricing: {
      model: "Custom Scoped Milestone Invoicing",
      description: "Priced by feature complexity and synchronization requirements.",
      options: ["MVP Mobile Applications", "Field Service Apps", "Enterprise Custom Utilities"]
    },
    faqs: [
      { question: "Do you build for both iOS and Android?", answer: "Yes, we use cross-platform frameworks to deploy to both app stores simultaneously." },
      { question: "How does the offline mode work?", answer: "The app stores data in the device's secure local storage and syncs once a connection is detected." },
      { question: "Do you handle App Store submission?", answer: "Yes, we manage the complete submission process for Google Play and Apple App Store." },
      { question: "How do you secure user data?", answer: "We encrypt stored data and run API calls over secure, verified tokens." },
      { question: "Can the app send push notifications?", answer: "Yes, we integrate secure notification services for updates." },
      { question: "What is the average timeline for an MVP app?", answer: "A standard MVP app takes about 8 to 12 weeks of engineering." },
      { question: "Do you provide code updates after launch?", answer: "Yes, our retainers cover OS updates and minor feature refinements." },
      { question: "Can the app connect to our existing web database?", answer: "Yes, we build custom API integrations to connect to your existing systems." },
      { question: "How do you test app reliability?", answer: "We run automated scripts and test on real devices under low-network states." },
      { question: "What happens if a device is lost?", answer: "We can configure remote session invalidation to secure client data." }
    ]
  },
  {
    slug: "erp-software-development",
    name: "ERP Software Development",
    seo: {
      title: "Custom ERP Software Development | WebFarm Technology",
      description: "Centralize business workflows with custom ERP software development. We design secure, modular systems to automate accounting, POS, and HR operations.",
      keywords: ["custom ERP software development", "modular ERP systems", "operations automation software"],
      primaryKeyword: "custom ERP software development",
      secondaryKeywords: ["modular ERP systems", "operations automation software"],
      longTailKeywords: ["custom inventory and payroll ERP software", "secure ERP development for Indian startups"],
      suggestedBlogs: [
        "Why off-the-shelf ERPs fail growing startups and how custom modules solve it",
        "Streamlining payroll and billing operations with custom database workflows"
      ]
    },
    hero: {
      headline: "Centralize Operations and Reduce Manual Administration",
      description: "Connect your billing, inventory, and employee payroll into a single secure platform designed for your operational needs.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Get ERP Feature List"
    },
    problem: {
      headline: "Common Client ERP Bottlenecks",
      points: [
        "Data fragmentation across multiple spreadsheets causing manual entry errors.",
        "Lack of real-time visibility into inventory levels and payroll costs.",
        "Expensive per-user licensing fees for off-the-shelf software."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Consolidating all business data into a single, secure relational data model.",
        "Automating data aggregation to provide instant dashboards.",
        "Custom systems with zero recurring per-user licensing fees."
      ]
    },
    features: [
      { title: "Relational Modeling", description: "Maintains data integrity across payroll and invoicing tables.", icon: "Database" },
      { title: "Role-Based Access", description: "Restricts sensitive financial data to authorized users.", icon: "ShieldAlert" },
      { title: "Custom POS Modules", description: "Processes transactions directly into your inventory logs.", icon: "CreditCard" },
      { title: "Automated Reporting", description: "Aggregates monthly operational costs into clean charts.", icon: "PieChart" }
    ],
    process: [
      { title: "Workflow Analysis", description: "Interviewing team leads to map manual data touchpoints." },
      { title: "Schema Design", description: "Structuring normalized database tables for zero data conflicts." },
      { title: "Core Engineering", description: "Building administrative consoles and API structures." },
      { title: "Migration", description: "Transferring existing spreadsheets securely into the new system." },
      { title: "Staff Training", description: "Providing walkthrough documents to speed up staff adoption." }
    ],
    pricing: {
      model: "Modular Development Pricing",
      description: "We build your ERP in stages, starting with the most critical modules first.",
      options: ["Inventory & POS Module", "Full Operations Suite", "Custom Legacy Integrations"]
    },
    faqs: [
      { question: "Why should we choose custom ERP over ready-made software?", answer: "Custom ERPs match your business processes exactly, eliminating unnecessary clutter and user licenses." },
      { question: "Can you import data from our existing spreadsheets?", answer: "Yes, we write custom migration scripts to clean and import your legacy data." },
      { question: "How do you ensure financial data security?", answer: "We enforce strict role-based access limits and log all administrative actions." },
      { question: "Do you charge recurring monthly user fees?", answer: "No, you own the system with no monthly license fees." },
      { question: "Can the ERP integrate with local barcode scanners?", answer: "Yes, we integrate hardware scanners and printers directly into the web UI." },
      { question: "What is the typical timeline for an ERP system?", answer: "Initial modules are deployed in 6 weeks, with full suites taking 12 to 16 weeks." },
      { question: "How do you handle software updates?", answer: "Our SLAs cover periodic framework upgrades and database optimizations." },
      { question: "Is the system accessible remotely?", answer: "Yes, it is hosted on secure cloud servers, allowing access from authorized devices." },
      { question: "Can we add new modules later?", answer: "Yes, the modular architecture allows adding new features without rebuilding the system." },
      { question: "Do you provide user training manuals?", answer: "Yes, we provide document guides and training sessions for your staff." }
    ]
  },
  {
    slug: "crm-software-development",
    name: "CRM Software Development",
    seo: {
      title: "Custom CRM Software Development | WebFarm Technology",
      description: "Build custom CRM software development solutions to manage your sales pipeline. Automate lead tracking, secure customer files, and optimize sales workflows.",
      keywords: ["custom CRM software development", "sales pipeline automation", "customer relationship systems"],
      primaryKeyword: "custom CRM software development",
      secondaryKeywords: ["sales pipeline automation", "customer relationship systems"],
      longTailKeywords: ["lead tracking custom CRM development India", "secure customer pipeline dashboards"],
      suggestedBlogs: [
        "Why ready-made CRMs leave 40% of sales data unorganized",
        "How custom lead pipelines improve customer response times by 3x"
      ]
    },
    hero: {
      headline: "Organize Your Customer Pipeline & Automation",
      description: "Streamline sales pipelines and manage customer records securely in one custom platform built for your workflows.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "View Demo Console"
    },
    problem: {
      headline: "Common Client Sales Bottlenecks",
      points: [
        "Leads fall through the cracks due to disorganized tracking systems.",
        "Sales teams waste time on manual status updates instead of client outreach.",
        "Fragile integrations between separate marketing tools causing data mismatch."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Building a unified dashboard that tracks leads from intake to sign-off.",
        "Automating pipeline stage transitions and lead status alerts.",
        "Designing custom integrations that connect directly to your core databases."
      ]
    },
    features: [
      { title: "Pipeline Tracking", description: "Visual boards tracking lead statuses in real-time.", icon: "Kanban" },
      { title: "Secure Client Logs", description: "Encrypted storage for customer documents and interaction history.", icon: "UserCheck" },
      { title: "Task Reminders", description: "Automated alerts for follow-up emails and calls.", icon: "Clock" },
      { title: "Activity Dashboard", description: "High-level reports on team closure rates and performance.", icon: "BarChart" }
    ],
    process: [
      { title: "Workflow Mapping", description: "Reviewing your sales team's touchpoints and requirements." },
      { title: "Prototype Design", description: "Creating clickable dashboard mockups in Figma." },
      { title: "Database Architecture", description: "Structuring clean tables for client logs and records." },
      { title: "Development", description: "Writing modular components and secure lead forms." },
      { title: "Launch Support", description: "Deploying the portal and onboarding the sales team." }
    ],
    pricing: {
      model: "Custom Scoped Quotation",
      description: "Invoiced by feature complexity and pipeline depth.",
      options: ["Basic Lead Pipeline", "Advanced Automated CRM", "Legacy Data Sync CRM"]
    },
    faqs: [
      { question: "Can the CRM capture leads from our website?", answer: "Yes, we integrate web forms that input lead details directly into the CRM database." },
      { question: "How do you secure customer contact logs?", answer: "We restrict file access using role-based permissions and sanitize all inputs." },
      { question: "Do you charge per sales agent?", answer: "No, there are no per-agent fees for custom systems." },
      { question: "Can we export our customer list anytime?", answer: "Yes, we build simple data export tools (CSV/PDF) for authorized users." },
      { question: "Can the system send automated email alerts?", answer: "Yes, we configure automated transactional emails based on stage updates." },
      { question: "What is the typical timeline for an MVP CRM?", answer: "An operational lead pipeline is usually ready in 4 to 6 weeks." },
      { question: "Can it integrate with our existing ERP?", answer: "Yes, we construct shared API endpoints to link both platforms." },
      { question: "How do we prevent duplicate customer profiles?", answer: "The database uses unique email keys to flag duplicate entries." },
      { question: "Is training included for our sales team?", answer: "Yes, we provide document guides and team walkthrough sessions." },
      { question: "Do you host the CRM?", answer: "We deploy the CRM to your secure cloud servers, giving you complete data ownership." }
    ]
  },
  {
    slug: "ai-automation-solutions",
    name: "AI Automation Solutions",
    seo: {
      title: "AI Automation Consulting India | WebFarm Technology",
      description: "Automate administrative operations with AI automation consulting in India. Integrate conversational models and intelligent data extraction to reduce team workload.",
      keywords: ["AI automation consulting India", "conversational support models", "intelligent data extraction"],
      primaryKeyword: "AI automation consulting India",
      secondaryKeywords: ["conversational support models", "intelligent data extraction"],
      longTailKeywords: ["business process AI automation solutions India", "secure conversational assistant deployment"],
      suggestedBlogs: [
        "How conversational support modules reduce team ticket loads by 60%",
        "Why semantic data scrapers are key to fast corporate intelligence"
      ]
    },
    hero: {
      headline: "Automate Customer Service & Support Tasks",
      description: "Incorporate intelligent conversational models and secure automated workflows to handle administrative tasks and support tickets.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Explore AI Models"
    },
    problem: {
      headline: "Common Client Service Bottlenecks",
      points: [
        "Support teams are overwhelmed by simple, repetitive customer queries.",
        "Manual data extraction from invoices and documents causes delays.",
        "High support operating costs with slow response times during off-hours."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Deploying intelligent conversational models trained on your business docs.",
        "Building automated extraction workflows to parse document data in seconds.",
        "Configuring secure, round-the-clock assistants to route inquiries."
      ]
    },
    features: [
      { title: "Semantic Document Search", description: "Scrapes internal text databases to answer customer queries.", icon: "FileText" },
      { title: "Intelligent Extraction", description: "Parses PDF invoices and structures raw data automatically.", icon: "Table" },
      { title: "Automated Ticket Routing", description: "Categorizes and forwards support tickets to the right team.", icon: "GitBranch" },
      { title: "Secure Offline Caches", description: "Secures prompt histories and internal documentation.", icon: "Lock" }
    ],
    process: [
      { title: "Assessment", description: "Reviewing your business documentation and identifying automation tasks." },
      { title: "Model Tuning", description: "Structuring prompting rules and document indexes." },
      { title: "Integration", description: "Connecting the assistant to your existing web systems and channels." },
      { title: "Testing", description: "Running safety sweeps to verify answer accuracy and bounds." },
      { title: "Launch", description: "Deploying the automated routing workflows on cloud environments." }
    ],
    pricing: {
      model: "Custom Scope Invoicing",
      description: "Based on database index size and workflow depth.",
      options: ["Conversational Client Guide", "Document Extraction System", "Advanced Workflow Automation"]
    },
    faqs: [
      { question: "How does the AI assistant avoid providing incorrect info?", answer: "We restrict the model's data search scope exclusively to your verified business documents." },
      { question: "Can it extract text from physical invoices?", answer: "Yes, we integrate OCR tools that convert scanned invoice files into structured data." },
      { question: "Where is the business data stored?", answer: "All client documentation is stored inside your secure, private cloud environment." },
      { question: "Do you use third-party APIs?", answer: "Yes, we connect to verified AI models (e.g. Gemini, Claude) through secure endpoints." },
      { question: "How long does it take to deploy a custom bot?", answer: "A secure conversational bot takes about 4 to 8 weeks." },
      { question: "Can the bot assign tickets to human agents?", answer: "Yes, it routes complex queries directly to your support team dashboard." },
      { question: "Do we pay per conversation?", answer: "You only pay the standard cloud infrastructure costs with no per-conversation margins." },
      { question: "Can it integrate with our existing website?", answer: "Yes, we build a lightweight script embeddable on any webpage." },
      { question: "How do you update the bot's knowledge?", answer: "We set up simple folder systems where you can upload new files to update the bot's memory." },
      { question: "Is customer data secured?", answer: "Yes, all transaction inputs are sanitized and transmission routes are fully encrypted." }
    ]
  },
  {
    slug: "ui-ux-design-services",
    name: "UI/UX Design Services",
    seo: {
      title: "UI UX Design Partner Startup | WebFarm Technology",
      description: "Work with a dedicated UI UX design partner for startups. We create frictionless layouts and interactive Figma prototypes to maximize user conversion.",
      keywords: ["UI UX design partner startup", "interactive wireframe design", "frictionless user layouts"],
      primaryKeyword: "UI UX design partner startup",
      secondaryKeywords: ["interactive wireframe design", "frictionless user layouts"],
      longTailKeywords: ["custom Figma layout design startup India", "conversion optimized SaaS interface engineering"],
      suggestedBlogs: [
        "Why intuitive page design reduces customer signup friction by 40%",
        "The complete guide to wireframing and interactive design verification"
      ]
    },
    hero: {
      headline: "Design Frictionless Digital User Journeys",
      description: "Translate complex business logic into clean, intuitive interfaces that increase user engagement and conversion.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Get Figma Layout Template"
    },
    problem: {
      headline: "Common Client Layout Bottlenecks",
      points: [
        "Confusing page flows that cause high user abandonment.",
        "Inconsistent design elements that look unprofessional to enterprise clients.",
        "Vague mockups that lead to slow development cycles and code rewrites."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Mapping user journeys before wireframing to identify friction points.",
        "Developing structured Figma component libraries and guidelines.",
        "Providing developers with high-fidelity, handoff-ready design assets."
      ]
    },
    features: [
      { title: "User Journey Maps", description: "Detailed diagrams of user actions from entry to conversion.", icon: "Map" },
      { title: "Interactive Figma Models", description: "Clickable prototypes that mimic real app interactions.", icon: "MousePointer" },
      { title: "Consistent Brand Assets", description: "Design systems containing typography, spacing, and buttons.", icon: "Palette" },
      { title: "Handoff Optimization", description: "Direct layouts with CSS specs to speed up engineering.", icon: "Code" }
    ],
    process: [
      { title: "Discovery", description: "Analyzing target user personas and defining application goals." },
      { title: "User Flow Mapping", description: "Outlining the step-by-step paths users take." },
      { title: "Wireframing", description: "Constructing simple gray-box layouts to establish layout order." },
      { title: "Visual Styling", description: "Applying colors, assets, and typography guides." },
      { title: "Developer Handoff", description: "Delivering fully documented Figma links." }
    ],
    pricing: {
      model: "Deliverable-Based Scoped Design",
      description: "Based on screen count and component design complexity.",
      options: ["MVP Design Bundle", "SaaS Dashboard Package", "Corporate Rebranding System"]
    },
    faqs: [
      { question: "What software do you use for UI/UX design?", answer: "We design exclusively in Figma, providing interactive, collaborative links." },
      { question: "Do you write frontend code too?", answer: "Yes, we offer both design-only assets and full frontend engineering implementation." },
      { question: "How many revisions do we get?", answer: "We include 3 rounds of design reviews during the prototype phase." },
      { question: "How do you ensure consistent styling?", answer: "We build a dedicated Figma design token library for your brand." },
      { question: "What is a clickable prototype?", answer: "A mock app where buttons link screens, letting you test the user flow." },
      { question: "What is the typical design timeline?", answer: "A standard web interface design takes about 3 to 5 weeks." },
      { question: "Do you design mobile layouts?", answer: "Yes, we deliver responsive wireframes for desktop, tablet, and mobile screens." },
      { question: "How do you hand over assets?", answer: "We share Figma project files with exportable assets and code specifications." },
      { question: "Can we use our existing brand guide?", answer: "Yes, we import your brand files and adapt them to the new layout." },
      { question: "Do you design custom icons?", answer: "Yes, we design custom vector assets that match your interface design." }
    ]
  },
  {
    slug: "saas-product-development",
    name: "SaaS Product Development",
    seo: {
      title: "SaaS Product Engineering Studio | WebFarm Technology",
      description: "Scale your software venture with a dedicated SaaS product engineering studio. We build secure, modular multi-tenant applications designed for growth.",
      keywords: ["SaaS product engineering studio", "multi-tenant software", "scalable custom applications"],
      primaryKeyword: "SaaS product engineering studio",
      secondaryKeywords: ["multi-tenant software", "scalable custom applications"],
      longTailKeywords: ["secure multi tenant SaaS engineering India", "custom MVP SaaS development studio"],
      suggestedBlogs: [
        "Architecting secure multi-tenant databases for enterprise SaaS products",
        "Key security certifications required before launching your first B2B software"
      ]
    },
    hero: {
      headline: "Launch Secure, Scalable Software Products Faster",
      description: "Accelerate your market entry with multi-tenant architectures, secure user access controls, and flexible subscription integrations.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Get Tech Specification"
    },
    problem: {
      headline: "Common Client SaaS Challenges",
      points: [
        "Insecure multi-tenant setups that risk cross-customer data leaks.",
        "Rigid payment integrations that cannot handle flexible tier updates.",
        "Monolithic architectures that slow down team deployment cycles."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Enforcing strict database row-level security and access limits.",
        "Integrating verified subscription models for easy tier updates.",
        "Designing modular API structures that scale with client traffic."
      ]
    },
    features: [
      { title: "Multi-Tenant Isolation", description: "Secures customer data in separate, ring-fenced storage.", icon: "Users" },
      { title: "Subscription API Hooks", description: "Automated billing checks and portal updates.", icon: "CreditCard" },
      { title: "Developer SDK Integrations", description: "Allows corporate users to connect custom modules.", icon: "Sliders" },
      { title: "Automated Deployment", description: "Continuous integration pipelines for fast feature updates.", icon: "GitPullRequest" }
    ],
    process: [
      { title: "Architecture", description: "Defining tenant isolation schemas and database structures." },
      { title: "API Development", description: "Building core platform endpoints and security layers." },
      { title: "Frontend Construction", description: "Creating customer and administrator consoles." },
      { title: "Integration", description: "Connecting payment channels and analytics metrics." },
      { title: "Launch & Support", description: "Setting up server scaling policies on cloud platforms." }
    ],
    pricing: {
      model: "Feature-Based Scoped Invoicing",
      description: "Structured around modules, API complexity, and tenant architecture.",
      options: ["MVP SaaS Blueprint", "Enterprise SaaS Platform", "Custom API Integrations"]
    },
    faqs: [
      { question: "How do you prevent data leaks in B2B systems?", answer: "We enforce strict row-level security parameters and test table isolation." },
      { question: "Which billing systems can you integrate?", answer: "We integrate Stripe, Razorpay, and custom payment processors." },
      { question: "Can we migrate our legacy database to the SaaS model?", answer: "Yes, we construct custom migration scripts to format your tables." },
      { question: "Do you build the admin console?", answer: "Yes, every SaaS product includes an admin dashboard to manage users and billing." },
      { question: "What hosting platforms do you use?", answer: "We deploy to secure cloud servers (AWS, Google Cloud) with auto-scaling." },
      { question: "What is the average timeline to build a SaaS MVP?", answer: "An initial MVP version takes about 10 to 14 weeks of engineering." },
      { question: "Can we offer custom pricing tiers?", answer: "Yes, the billing integrations allow dynamic pricing tier updates." },
      { question: "How do you handle API documentation?", answer: "We deliver documented API specs for your developers." },
      { question: "Do we own the software code?", answer: "Yes, you own 100% of the code upon project completion." },
      { question: "What is your support SLA post-launch?", answer: "We provide monthly retainers for server maintenance and security audits." }
    ]
  },
  {
    slug: "inventory-management-software",
    name: "Inventory Management Software",
    seo: {
      title: "Custom Inventory Tracking Software | WebFarm Technology",
      description: "Optimize stock flow with custom inventory tracking software. We design secure stock portals with real-time level checks to prevent warehouse errors.",
      keywords: ["custom inventory tracking software", "real-time stock flow", "warehouse logistics solutions"],
      primaryKeyword: "custom inventory tracking software",
      secondaryKeywords: ["real-time stock flow", "warehouse logistics solutions"],
      longTailKeywords: ["barcode scan inventory software custom development", "secure multi warehouse stock tracker"],
      suggestedBlogs: [
        "Why manual stock logs lead to 15% write-off losses for warehouses",
        "How real-time barcode integrations speed up warehouse packaging"
      ]
    },
    hero: {
      headline: "Optimize Stock Flow & Prevent Warehouse Errors",
      description: "Track inventory, verify warehouse stock counts, and automate low-stock alerts with custom database management software.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Feature List"
    },
    problem: {
      headline: "Common Client Warehouse Bottlenecks",
      points: [
        "Inaccurate stock records leading to double-selling and shipment delays.",
        "Manual paperwork that slows down order packing and inventory checks.",
        "Lack of central tracking for stock across multiple warehouses."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Linking POS and inventory tables for instant stock deductions.",
        "Integrating barcode scanner tools directly into the application.",
        "Building a unified multi-warehouse dashboard to track stock locations."
      ]
    },
    features: [
      { title: "Real-Time Tracking", description: "Automated stock balance checks with every sale or return.", icon: "RefreshCw" },
      { title: "Scanner Integration", description: "Scans item barcodes directly from mobile browsers.", icon: "Scan" },
      { title: "Low-Stock Alerts", description: "Sends automated notifications when levels hit safety limits.", icon: "AlertTriangle" },
      { title: "Multi-Warehouse Sync", description: "Tracks stock movements across different locations.", icon: "Home" }
    ],
    process: [
      { title: "Scoping", description: "Reviewing warehouse layouts and catalog workflows." },
      { title: "Design", description: "Designing simplified user interfaces for field workers." },
      { title: "Engineering", description: "Building data tables and scanner integration modules." },
      { title: "Hardware Test", description: "Testing barcode scanners and receipt printers." },
      { title: "Launch", description: "Onboarding warehouse staff and deploying the app." }
    ],
    pricing: {
      model: "Modular Scope Pricing",
      description: "Priced by warehouse count and hardware integration complexity.",
      options: ["Single-Store Stock Tracker", "Multi-Warehouse Suite", "ERP Integrated Stock Manager"]
    },
    faqs: [
      { question: "Can the system scan barcodes using mobile cameras?", answer: "Yes, we build scanner tools compatible with mobile cameras and dedicated hardware scanners." },
      { question: "How does the system handle low-stock events?", answer: "It flags items and emails purchase orders to configured vendors." },
      { question: "Can you import our current product catalog?", answer: "Yes, we import product lists from CSV or Excel files." },
      { question: "Does it support serialized stock tracking?", answer: "Yes, it tracks individual items by serial number or batch code." },
      { question: "Can it integrate with Shopify or WooCommerce?", answer: "Yes, we write custom API integrations to sync stock levels with ecommerce platforms." },
      { question: "What is the typical build timeline?", answer: "A custom stock tracker takes about 6 to 8 weeks." },
      { question: "Do you support offline scans?", answer: "Yes, we store offline scans locally and upload them once reconnected." },
      { question: "Can we track stock damage and write-offs?", answer: "Yes, we build dedicated logging screens for damaged or missing stock." },
      { question: "Is there a limit on product entries?", answer: "No, the database handles millions of product rows." },
      { question: "Do you provide staff training?", answer: "Yes, we provide simple guides and training sessions for warehouse workers." }
    ]
  },
  {
    slug: "healthcare-software-development",
    name: "Healthcare Software Development",
    seo: {
      title: "Healthcare Clinic Software Development | WebFarm Technology",
      description: "Build secure, compliant patient management platforms. Our healthcare clinic software development secures patient files and clinic schedules.",
      keywords: ["healthcare clinic software development", "secure patient management", "clinical records platforms"],
      primaryKeyword: "healthcare clinic software development",
      secondaryKeywords: ["secure patient management", "clinical records platforms"],
      longTailKeywords: ["compliant patient portals custom development", "secure digital clinic records software"],
      suggestedBlogs: [
        "Understanding compliance rules for digital patient records",
        "How custom clinic schedulers reduce appointment cancellations by 30%"
      ]
    },
    hero: {
      headline: "Secure Patient Management & Clinic Dashboards",
      description: "Protect patient records, schedule clinic appointments, and manage billing within a secure, custom healthcare platform.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Security Specs"
    },
    problem: {
      headline: "Common Client Healthcare Bottlenecks",
      points: [
        "Insecure storage of patient records risking privacy leaks.",
        "Double-booked clinic schedules causing patient wait times.",
        "Manual billing processes that slow down insurance claims."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Enforcing strict database encryption standards to secure records.",
        "Building a unified booking portal with real-time slot checks.",
        "Developing automated invoicing modules to streamline billing."
      ]
    },
    features: [
      { title: "Encrypted Records", description: "Secures patient data with standard encryption algorithms.", icon: "Lock" },
      { title: "Clinic Scheduler", description: "Interactive calendars with automated appointment checks.", icon: "Calendar" },
      { title: "Administrative Logs", description: "Tracks all patient record edits and database updates.", icon: "FileText" },
      { title: "Role-Based Access", description: "Restricts clinical records to authorized medical staff.", icon: "Shield" }
    ],
    process: [
      { title: "Compliance Review", description: "Mapping out data privacy and encryption requirements." },
      { title: "Interface Design", description: "Designing clear, readable patient chart layouts." },
      { title: "Database Construction", description: "Configuring encrypted fields for patient profiles." },
      { title: "Integration", description: "Connecting calendar schedulers and notification gateways." },
      { title: "Validation", description: "Running security penetration tests before launch." }
    ],
    pricing: {
      model: "Custom Compliance Pricing",
      description: "Priced by module count and regulatory compliance requirements.",
      options: ["Clinic Booking Portal", "Full Clinic ERP", "Legacy Record Migration"]
    },
    faqs: [
      { question: "How do you encrypt patient records?", answer: "We use standard encryption protocols to secure patient data in the database." },
      { question: "Is the software secure and compliant?", answer: "Yes, we implement the required security controls (encryption, audit logs, access limits)." },
      { question: "Can patients book appointments online?", answer: "Yes, we build patient booking portals that sync with clinical calendars." },
      { question: "Do you track doctor edits?", answer: "Yes, our system records an audit trail of all record modifications." },
      { question: "Can the system send SMS reminders?", answer: "Yes, we integrate notification gateways for booking updates." },
      { question: "What is the typical build timeline?", answer: "A custom clinic portal takes about 8 to 12 weeks." },
      { question: "Can we import historic patient records?", answer: "Yes, we write migration scripts to safely clean and import old files." },
      { question: "Is there a limit on record entries?", answer: "No, the database scales to support high record counts." },
      { question: "Do you sign a Business Associate Agreement (BAA)?", answer: "Yes, we sign BAAs for compliance." },
      { question: "How do you handle backups?", answer: "We schedule automated, encrypted daily backups to secure cloud storage." }
    ]
  },
  {
    slug: "logistics-supply-chain-software",
    name: "Logistics & Supply Chain Software",
    seo: {
      title: "Fleet Dispatch Logistics Software | WebFarm Technology",
      description: "Streamline transit operations with custom fleet dispatch logistics software. Optimize driver routes, track fuel logs, and monitor dispatch times.",
      keywords: ["fleet dispatch logistics software", "driver route optimization", "supply chain transit tracking"],
      primaryKeyword: "fleet dispatch logistics software",
      secondaryKeywords: ["driver route optimization", "supply chain transit tracking"],
      longTailKeywords: ["custom driver dispatch software India", "real-time route tracking logistics system"],
      suggestedBlogs: [
        "How real-time route optimization reduces fuel costs by 20%",
        "The complete guide to secure API tracking for logistics fleets"
      ]
    },
    hero: {
      headline: "Streamline Routing & Driver Dispatch Workflows",
      description: "Manage driver routes, monitor cargo updates, and coordinate fleet dispatches in a custom logistics dashboard.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Scoping Guide"
    },
    problem: {
      headline: "Common Client Logistics Bottlenecks",
      points: [
        "Inefficient dispatch routing leading to late deliveries and high fuel costs.",
        "Lack of real-time communication between dispatchers and drivers.",
        "Manual paperwork for transit logs and fuel receipts causing billing errors."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Integrating mapping APIs to calculate optimal delivery routes.",
        "Building mobile-responsive portals for driver updates.",
        "Automating transit and fuel log generation for instant billing."
      ]
    },
    features: [
      { title: "Route Optimization", description: "Calculates the fastest delivery paths based on mapping data.", icon: "MapPin" },
      { title: "Driver Portal", description: "Mobile layout for drivers to update job statuses.", icon: "Smartphone" },
      { title: "Transit Logs", description: "Automated logs tracking delivery times and mileage.", icon: "ClipboardList" },
      { title: "Alerts Gateway", description: "Real-time dispatch updates for customers and dispatchers.", icon: "Bell" }
    ],
    process: [
      { title: "Operations Analysis", description: "Reviewing delivery zones and dispatcher workflows." },
      { title: "Portal Design", description: "Designing clean layouts for desktop dispatchers and mobile drivers." },
      { title: "Routing Integration", description: "Connecting mapping APIs and geolocation endpoints." },
      { title: "Development", description: "Building data tables for fleet assets and driver logs." },
      { title: "Launch & Test", description: "Deploying the dashboard and testing dispatch flows." }
    ],
    pricing: {
      model: "Custom Scoped Project Quotation",
      description: "Based on fleet size, mapping requirements, and third-party integrations.",
      options: ["Local Dispatch Portal", "Multi-Zone Fleet Manager", "Enterprise Supply Chain Suite"]
    },
    faqs: [
      { question: "How do you optimize delivery routes?", answer: "We connect mapping APIs to calculate optimal delivery sequences." },
      { question: "Can drivers upload receipt images?", answer: "Yes, drivers can take and upload photos of receipts from mobile browsers." },
      { question: "Do you track driver locations?", answer: "Yes, we integrate geolocation tracking to monitor delivery paths." },
      { question: "What is the typical timeline to build a custom dispatch portal?", answer: "A custom logistics dashboard takes about 8 to 12 weeks." },
      { question: "Can the system send client tracking alerts?", answer: "Yes, we configure automated email updates for delivery statuses." },
      { question: "How do you handle offline route logs?", answer: "We save driver updates locally on the device and sync them upon signal recovery." },
      { question: "Can it integrate with our inventory manager?", answer: "Yes, we connect fleet dispatch tools to inventory systems." },
      { question: "Do we pay per vehicle?", answer: "No, there are no per-vehicle tracking fees for our custom platforms." },
      { question: "Is the portal secure?", answer: "Yes, all data routes are encrypted with role-based dashboard access." },
      { question: "How do we get started?", answer: "We start with a free scoping call to map out your fleet workflows." }
    ]
  },
  
  // Market Research Targeted Audience Additions (7 New Services)
  {
    slug: "custom-workflow-automation",
    name: "Custom Workflow Automation Services",
    seo: {
      title: "Workflow Automation Consultants India | WebFarm Technology",
      description: "Reduce team workload and manual errors with custom workflow automation services in India. We design secure pipelines to connect your administrative tasks.",
      keywords: ["workflow automation consultants India", "process automation pipelines", "business task automation"],
      primaryKeyword: "workflow automation consultants India",
      secondaryKeywords: ["process automation pipelines", "business task automation"],
      longTailKeywords: ["secure corporate workflow automation systems India", "custom dashboard process integration consultants"],
      suggestedBlogs: [
        "How administrative automation saves growing MSMEs 20 hours per week",
        "Streamlining invoice and customer workflows without expensive licensing"
      ]
    },
    hero: {
      headline: "Eliminate Repetitive Tasks with Secure Process Pipelines",
      description: "Link your emails, documents, and databases into automated workflows that eliminate manual transcription errors.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Automation Guide"
    },
    problem: {
      headline: "Common Operational Friction",
      points: [
        "Wasting hours copying data manually between different web systems.",
        "Communication gaps that delay customer invoice approvals and updates.",
        "Missing tasks due to lack of centralized process logging."
      ]
    },
    solution: {
      headline: "How WebFarm Automates It",
      points: [
        "Building custom API triggers that move data automatically between systems.",
        "Configuring real-time alerts for staff approvals and notifications.",
        "Creating simple workflow dashboards to track execution histories."
      ]
    },
    features: [
      { title: "API Integrations", description: "Links third-party apps and internal databases.", icon: "Link" },
      { title: "Approval Triggers", description: "Sends prompt notifications for manager approvals.", icon: "UserCheck" },
      { title: "Data Parsing", description: "Extracts fields from emails and uploads them to databases.", icon: "Filter" },
      { title: "Audit Trail Logging", description: "Keeps a detailed log of all automated actions.", icon: "FileSpreadsheet" }
    ],
    process: [
      { title: "Audit", description: "Mapping out your manual workflows and finding bottlenecks." },
      { title: "Flow Design", description: "Designing step-by-step layout paths for automated data." },
      { title: "Integration", description: "Connecting APIs and setting up system triggers." },
      { title: "Security Check", description: "Verifying input parameters and data validation." },
      { title: "Handoff", description: "Deploying automated pipelines with complete documentation." }
    ],
    pricing: {
      model: "Custom Scoped Project Quotation",
      description: "Based on database connection count and script complexity.",
      options: ["Single Pipeline Automation", "Departmental Workflow Suite", "Enterprise Integration Pack"]
    },
    faqs: [
      { question: "What workflows can we automate?", answer: "We automate data syncing, invoice creation, lead routing, and customer alerts." },
      { question: "Do you use third-party tools like Zapier?", answer: "We build custom, direct server integrations to eliminate monthly subscription fees." },
      { question: "How do you ensure data security during transfer?", answer: "All connections run over encrypted endpoints with strictly validated inputs." },
      { question: "Can it extract text from attachments?", answer: "Yes, we integrate tools to parse incoming files and structure the data." },
      { question: "What is the typical setup timeline?", answer: "A custom automated pipeline takes about 3 to 5 weeks." },
      { question: "Do we get alert logs if a pipeline fails?", answer: "Yes, we set up real-time error notification integrations." },
      { question: "Can we pause the automated pipelines?", answer: "Yes, your admin dashboard will include simple toggle controls." },
      { question: "Is there a limit on transactions?", answer: "No, custom code interfaces run on your server without per-run billing." },
      { question: "Can it integrate with our local CRM?", answer: "Yes, we write custom integrations for local database systems." },
      { question: "How do we get started?", answer: "We start with a free workflow audit call to map your team's needs." }
    ]
  },
  {
    slug: "database-migration-modernization",
    name: "Database Migration & Modernization",
    seo: {
      title: "Database Migration Services India | WebFarm Technology",
      description: "Securely move your legacy systems. Our database migration services in India clean, organize, and transfer tables into high-performance models.",
      keywords: ["database migration services India", "legacy database modernizations", "secure schema migration"],
      primaryKeyword: "database migration services India",
      secondaryKeywords: ["legacy database modernizations", "secure schema migration"],
      longTailKeywords: ["zero data loss database migration India", "secure PostgreSQL database modernization services"],
      suggestedBlogs: [
        "Preventing data loss: A checklist for corporate database migrations",
        "Why relational normalization reduces long-term server query costs"
      ]
    },
    hero: {
      headline: "Clean, Normalize, and Secure Your Data Assets",
      description: "Move your legacy files and unstructured tables into high-performance, secure relational data models with zero operational downtime.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Security Checklist"
    },
    problem: {
      headline: "Common Migration Concerns",
      points: [
        "Risk of data loss or record corruption during legacy system transfers.",
        "Slow query speeds due to unoptimized, duplicate data tables.",
        "System downtime that halts daily business operations."
      ]
    },
    solution: {
      headline: "How WebFarm Migrates Securely",
      points: [
        "Running complete data dry-runs to verify record integrity.",
        "Designing clean, normalized relational tables to speed up query execution.",
        "Performing final cutovers during off-peak hours to minimize downtime."
      ]
    },
    features: [
      { title: "Schema Normalization", description: "Eliminates duplicate columns and speeds up database queries.", icon: "Layers" },
      { title: "Dry-Run Cutovers", description: "Verifies migration script accuracy before live execution.", icon: "Play" },
      { title: "Encrypted Storage", description: "Enforces encryption standards for database columns.", icon: "Lock" },
      { title: "Real-Time Sync", description: "Keeps legacy and new systems aligned during transition.", icon: "RefreshCw" }
    ],
    process: [
      { title: "Analysis", description: "Mapping out legacy table structures and identifying conflicts." },
      { title: "Design", description: "Designing the new, normalized database layout." },
      { title: "Scripting", description: "Writing secure migration and validation scripts." },
      { title: "Dry Run", description: "Running test migrations on staging servers." },
      { title: "Cutover", description: "Deploying the live database and verifying data counts." }
    ],
    pricing: {
      model: "Custom Scoped Database Scopes",
      description: "Priced by data volume, table complexity, and legacy system age.",
      options: ["Spreadsheet to SQL Migration", "Database Modernization Pack", "Cloud Database Integration"]
    },
    faqs: [
      { question: "How do you guarantee zero data loss?", answer: "We run step-by-step validation checks on data rows before and after the transfer." },
      { question: "Will our website be down during the migration?", answer: "We perform live data replication and execute final cutovers during off-hours." },
      { question: "Can you clean up duplicate data entries?", answer: "Yes, we write custom cleaning scripts to deduplicate customer profiles." },
      { question: "Which databases do you support?", answer: "We migrate systems to MySQL, PostgreSQL, and secure cloud databases." },
      { question: "What is the typical migration timeline?", answer: "A standard database migration takes about 4 to 8 weeks." },
      { question: "How do you handle encrypted passwords?", answer: "We migrate password hashes securely without decrypting them." },
      { question: "Do you document the new database structure?", answer: "Yes, we deliver detailed database schema layouts and relationships." },
      { question: "Can the database handle future scaling?", answer: "We structure tables and indexes to keep query speeds fast as data grows." },
      { question: "Do you offer post-migration support?", answer: "Yes, our retainers cover database monitoring and index optimization." },
      { question: "How do we get started?", answer: "We start with a secure scoping call to analyze your current tables." }
    ]
  },
  {
    slug: "legacy-software-integration",
    name: "Legacy Software Integration",
    seo: {
      title: "Legacy Software Integration Company | WebFarm Technology",
      description: "Connect old systems to modern portals. WebFarm is a legacy software integration company designing secure APIs to link legacy databases.",
      keywords: ["legacy software integration company", "modern API wrappers", "system integration services"],
      primaryKeyword: "legacy software integration company",
      secondaryKeywords: ["modern API wrappers", "system integration services"],
      longTailKeywords: ["custom legacy software API wrapper development", "secure business system integration India"],
      suggestedBlogs: [
        "How API wrappers connect decades-old systems to modern web dashboards",
        "Reducing manual double-entry by integrating legacy software"
      ]
    },
    hero: {
      headline: "Link Legacy Platforms to Modern Web Consoles",
      description: "Construct secure API wrappers and custom connectors to bridge the gap between your legacy software and modern web dashboards.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Integration Guide"
    },
    problem: {
      headline: "Common Integration Obstacles",
      points: [
        "Legacy software lacks standard web APIs, causing data isolation.",
        "Manual double-entry between old local programs and new web portals.",
        "High cost of replacing functional legacy systems that run core tasks."
      ]
    },
    solution: {
      headline: "How WebFarm Integrates",
      points: [
        "Building custom API wrappers that connect directly to legacy databases.",
        "Developing background sync scripts to automate data transfers.",
        "Extending the lifespan of legacy software, saving replacement costs."
      ]
    },
    features: [
      { title: "Custom API Wrappers", description: "Creates secure endpoints for old, legacy platforms.", icon: "Code" },
      { title: "Background Sync", description: "Automates data syncing between local and web systems.", icon: "Clock" },
      { title: "Input Validation", description: "Sanitizes data packets to prevent database conflicts.", icon: "Shield" },
      { title: "Legacy DB Access", description: "Reads and writes records directly to legacy formats.", icon: "Database" }
    ],
    process: [
      { title: "Audit", description: "Analyzing your legacy codebase and database access protocols." },
      { title: "Design", description: "Mapping out API wrapper endpoints and sync paths." },
      { title: "Development", description: "Writing the connector code and data validations." },
      { title: "Testing", description: "Verifying connection stability and data counts." },
      { title: "Launch", description: "Deploying API wrappers on secure cloud networks." }
    ],
    pricing: {
      model: "Custom Scoped API Invoicing",
      description: "Based on legacy system age, API endpoint count, and database complexity.",
      options: ["Basic API Connector", "Full Legacy Wrapper Suite", "Legacy Database Sync System"]
    },
    faqs: [
      { question: "Can you connect software with no built-in web API?", answer: "Yes, we write custom wrappers that read and write data directly at the database level." },
      { question: "Is it safe to connect old software to the web?", answer: "We secure legacy systems by routing all traffic through encrypted proxy servers." },
      { question: "Will integration slow down our old software?", answer: "No, we optimize database queries to avoid affecting system performance." },
      { question: "Can we avoid replacing our old systems?", answer: "Yes, our integrations extend the lifespan of your functional legacy platforms." },
      { question: "What is the typical integration timeline?", answer: "A custom API wrapper takes about 6 to 10 weeks." },
      { question: "Do you support custom database engines?", answer: "Yes, we integrate with most legacy database engines." },
      { question: "Can the integration handle real-time sync?", answer: "Yes, we configure background scripts to sync data continuously." },
      { question: "Do you provide API documentation?", answer: "Yes, we deliver documented API specs for your team." },
      { question: "How do you handle connection drops?", answer: "We implement queue systems to retry data transfers if a connection drops." },
      { question: "How do we get started?", answer: "We start with a technical review call to assess your legacy systems." }
    ]
  },
  {
    slug: "clinic-booking-portal-development",
    name: "Clinic Booking Portal Development",
    seo: {
      title: "Clinic Appointment Software India | WebFarm Technology",
      description: "Streamline patient scheduling. We engineer custom clinic appointment software in India to manage doctor slots and secure bookings.",
      keywords: ["clinic appointment software India", "custom clinic booking portals", "patient scheduling systems"],
      primaryKeyword: "clinic appointment software India",
      secondaryKeywords: ["custom clinic booking portals", "patient scheduling systems"],
      longTailKeywords: ["secure clinic appointment software development India", "custom patient slot booking portals"],
      suggestedBlogs: [
        "Why automated booking portals reduce patient appointment no-shows by 40%",
        "Designing patient-first appointment schedulers with clear layouts"
      ]
    },
    hero: {
      headline: "Streamline Schedulers & Automate Patient Bookings",
      description: "Provide patients with clear slot selection, manage doctor availability, and automate booking alerts in a secure portal.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Scoping File"
    },
    problem: {
      headline: "Common Clinic Bottlenecks",
      points: [
        "Double-booked slots causing patient frustration and wait times.",
        "Wasting staff hours managing appointments over the phone.",
        "High patient no-show rates due to lack of automated alerts."
      ]
    },
    solution: {
      headline: "How WebFarm Solves Them",
      points: [
        "Building calendars with automated checks to prevent double-booking.",
        "Providing patients with simple, self-service appointment scheduling.",
        "Integrating notifications to send automated booking alerts."
      ]
    },
    features: [
      { title: "Real-Time Slots", description: "Displays real-time doctor availability to prevent booking conflicts.", icon: "Calendar" },
      { title: "Self-Service Portal", description: "Mobile-optimized booking screen for patients.", icon: "Smartphone" },
      { title: "Automated Alerts", description: "Sends booking confirmations via SMS and email.", icon: "Bell" },
      { title: "Doctor Dashboard", description: "Enables clinical staff to manage calendars and daily schedules.", icon: "Layout" }
    ],
    process: [
      { title: "Scoping", description: "Mapping out clinic hours, doctor slots, and requirements." },
      { title: "Design", description: "Designing a clean, simple booking interface for patients." },
      { title: "Engineering", description: "Building data tables for calendars and doctor schedules." },
      { title: "Integration", description: "Connecting notification gateways and calendar systems." },
      { title: "Launch", description: "Deploying the booking portal and training clinic staff." }
    ],
    pricing: {
      model: "Custom Scoped Project Pricing",
      description: "Based on doctor count, booking modules, and notification gateways.",
      options: ["Single-Doctor Booking Portal", "Multi-Specialty Clinic Suite", "ERP Integrated Booking Manager"]
    },
    faqs: [
      { question: "How do you prevent double-booking?", answer: "The calendar database checks slot availability in real-time before confirming." },
      { question: "Can patients reschedule online?", answer: "Yes, we build patient dashboards to manage and reschedule appointments." },
      { question: "Does the system support multiple doctors?", answer: "Yes, it manages separate calendars and profiles for multiple doctors." },
      { question: "Can the system send booking reminders?", answer: "Yes, we integrate notification gateways for booking updates." },
      { question: "What is the typical build timeline?", answer: "A custom clinic booking portal takes about 4 to 6 weeks." },
      { question: "Can patients upload medical files?", answer: "Yes, we build secure upload forms with file access limits." },
      { question: "Is the portal mobile-friendly?", answer: "Yes, the patient interface is fully optimized for mobile browsers." },
      { question: "Can we customize booking hours?", answer: "Yes, clinic admins can easily adjust doctor schedules." },
      { question: "Do you charge recurring monthly booking fees?", answer: "No, you own the system with no monthly license fees." },
      { question: "How do we get started?", answer: "We start with a free scoping call to map out your clinic workflows." }
    ]
  },
  {
    slug: "msme-erp-integration",
    name: "MSME ERP Integration",
    seo: {
      title: "Custom ERP for Small Business India | WebFarm Technology",
      description: "Automate manufacturing and stock logs. We deploy custom ERP solutions for small businesses in India to connect inventory and sales.",
      keywords: ["custom ERP for small business India", "MSME inventory ERP systems", "small business automation"],
      primaryKeyword: "custom ERP for small business India",
      secondaryKeywords: ["MSME inventory ERP systems", "small business automation"],
      longTailKeywords: ["affordable custom ERP software Indian MSMEs", "secure MSME stock and billing management ERP"],
      suggestedBlogs: [
        "Why generic ERP software fails MSMEs and how custom modules fit",
        "Streamlining MSME invoicing and billing with custom databases"
      ]
    },
    hero: {
      headline: "Link Stock, Invoices, and Billing in One Platform",
      description: "Connect your inventory, invoices, and sales logs in an affordable, custom ERP designed for growing small businesses.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download ERP Module Guide"
    },
    problem: {
      headline: "Common MSME Bottlenecks",
      points: [
        "Fragmented records across spreadsheets causing billing errors.",
        "Lack of real-time stock levels leading to supply chain delays.",
        "High cost of enterprise ERP systems with unused features."
      ]
    },
    solution: {
      headline: "How WebFarm Automates",
      points: [
        "Consolidating operations data into a single relational database.",
        "Automating invoice and stock level checks in real-time.",
        "Building modular ERP systems with zero recurring licensing fees."
      ]
    },
    features: [
      { title: "Inventory Modules", description: "Tracks stock levels and movements across warehouses.", icon: "Home" },
      { title: "Invoice Automation", description: "Generates professional invoices automatically upon sales.", icon: "ClipboardList" },
      { title: "Billing Relational sync", description: "Matches transactions directly with client ledger records.", icon: "Database" },
      { title: "Admin Console", description: "Dashboard for business owners to manage operations.", icon: "BarChart" }
    ],
    process: [
      { title: "Workflow Audit", description: "Analyzing your current business processes and bottlenecks." },
      { title: "Design", description: "Designing simple user interfaces for administrative staff." },
      { title: "Database Setup", description: "Configuring relational tables for inventory and billing." },
      { title: "Development", description: "Building core modules and automated workflows." },
      { title: "Deployment", description: "Deploying the ERP to your secure cloud servers." }
    ],
    pricing: {
      model: "Modular Scoped Invoicing",
      description: "Based on module count and custom database requirements.",
      options: ["Inventory & Invoicing Starter", "Full Operations Suite", "Custom legacy systems integrations"]
    },
    faqs: [
      { question: "How does custom ERP save us money?", answer: "By automating manual data entry, preventing double-selling, and eliminating license fees." },
      { question: "Can we import our current product list?", answer: "Yes, we import product lists from CSV or Excel files." },
      { question: "Is the system easy for staff to use?", answer: "We design simple, clear interfaces tailored to your staff's daily tasks." },
      { question: "Can it run on mobile tablets?", answer: "Yes, the interface is fully responsive on mobile, tablet, and desktop screens." },
      { question: "What is the typical timeline for an MSME ERP?", answer: "Initial modules are deployed in 6 weeks, with full suites taking 10 to 12 weeks." },
      { question: "How do you secure business records?", answer: "We enforce strict role-based access limits and log all administrative actions." },
      { question: "Can we add more modules later?", answer: "Yes, the modular architecture allows adding new features without rebuilding the system." },
      { question: "Do you charge per user license?", answer: "No, you own the system with no monthly user license fees." },
      { question: "Do you provide user training manuals?", answer: "Yes, we provide document guides and training sessions for your staff." },
      { question: "How do we get started?", answer: "We start with a free scoping call to map out your operations." }
    ]
  },
  {
    slug: "api-integration-development",
    name: "API Integration & Development",
    seo: {
      title: "API Development Partner India | WebFarm Technology",
      description: "Connect your business systems. WebFarm is an API development partner in India, engineering secure REST APIs and custom database connections.",
      keywords: ["API development partner India", "secure REST API development", "custom database connectors"],
      primaryKeyword: "API development partner India",
      secondaryKeywords: ["secure REST API development", "custom database connectors"],
      longTailKeywords: ["secure corporate API integration partner India", "custom REST API wrappers developers"],
      suggestedBlogs: [
        "Why secure REST API endpoints are key to business scaling",
        "Best practices for secure database connections in corporate portals"
      ]
    },
    hero: {
      headline: "Connect Your Core Databases to Web Apps",
      description: "Engineer secure, high-performance REST APIs and custom connectors to link your core systems with modern web applications.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Integration Specs"
    },
    problem: {
      headline: "Common Integration Pain Points",
      points: [
        "Insecure API endpoints that risk data leaks and unauthorized access.",
        "Slow data sync times due to unoptimized API queries.",
        "Fragile integrations that break during minor software updates."
      ]
    },
    solution: {
      headline: "How WebFarm Integrates Securely",
      points: [
        "Enforcing strict input validation and token encryption.",
        "Optimizing API structures to deliver clean, fast data payloads.",
        "Building modular connections that scale without breaking."
      ]
    },
    features: [
      { title: "REST APIs", description: "Builds secure, structured endpoints for your systems.", icon: "Code" },
      { title: "Token Encryption", description: "Secures API access with encrypted verification tokens.", icon: "Lock" },
      { title: "Query Optimization", description: "Delivers data packets in milliseconds to prevent timeouts.", icon: "Activity" },
      { title: "Error Gateways", description: "Automated alerts for failed API connections.", icon: "Bell" }
    ],
    process: [
      { title: "Discovery", description: "Mapping out data endpoints and requirements." },
      { title: "Architecture", description: "Designing secure API structures and payload models." },
      { title: "Engineering", description: "Writing the connector code and data validations." },
      { title: "Security Tests", description: "Running penetration sweeps to verify access controls." },
      { title: "Launch", description: "Deploying API endpoints to secure cloud environments." }
    ],
    pricing: {
      model: "Custom Scoped Project Pricing",
      description: "Based on endpoint count, database complexity, and integration requirements.",
      options: ["Single API Connector", "Full Connector Suite", "Custom legacy systems wrappers"]
    },
    faqs: [
      { question: "How do you secure API endpoints?", answer: "We enforce strict token authentication, input sanitization, and IP restrictions." },
      { question: "Can you connect our ERP with our web app?", answer: "Yes, we write custom APIs to sync data between both platforms." },
      { question: "What is the typical build timeline?", answer: "A custom API connector takes about 4 to 6 weeks." },
      { question: "Do you document the API endpoints?", answer: "Yes, we deliver detailed API documentation for your developers." },
      { question: "How do you handle high traffic?", answer: "We optimize database queries and implement caching to ensure fast response times." },
      { question: "Do you support third-party integrations?", answer: "Yes, we integrate platforms like Stripe, Google Maps, and SendGrid." },
      { question: "Can we track API logs?", answer: "Yes, we configure administrative panels to track API performance." },
      { question: "How do you handle connection drops?", answer: "We implement queue systems to retry data transfers if a connection drops." },
      { question: "Do you charge recurring API fees?", answer: "No, you own the connector code with no monthly license fees." },
      { question: "How do we get started?", answer: "We start with a free scoping call to map out your data endpoints." }
    ]
  },
  {
    slug: "figma-to-code-engineering",
    name: "Figma to Code Engineering",
    seo: {
      title: "Figma to Nextjs Developers India | WebFarm Technology",
      description: "Convert layouts to clean code. We are Figma to Nextjs developers in India, translating visual prototypes into responsive interfaces.",
      keywords: ["Figma to Nextjs developers India", "Figma to React conversion", "clean UI code translation"],
      primaryKeyword: "Figma to Nextjs developers India",
      secondaryKeywords: ["Figma to React conversion", "clean UI code translation"],
      longTailKeywords: ["Figma to Nextjs code conversion partner India", "secure clean code Figma translation services"],
      suggestedBlogs: [
        "Why hand-coded UI components outperform automated code exports",
        "Streamlining Figma layouts for fast developer code translation"
      ]
    },
    hero: {
      headline: "Convert Visual Designs into Performance Web Apps",
      description: "Translate your high-fidelity Figma mockups into clean, responsive, and search-optimized Next.js and React codebases.",
      ctaPrimary: "Request a Free Consultation",
      ctaSecondary: "Download Handoff Guide"
    },
    problem: {
      headline: "Common Handoff Obstacles",
      points: [
        "Automated code exports that produce bloated, slow-loading websites.",
        "Layout distortions where the coded site mismatches the original design.",
        "Missing interactive states and slow page transitions."
      ]
    },
    solution: {
      headline: "How WebFarm Translates",
      points: [
        "Hand-coding every component for optimized loading speeds.",
        "Ensuring pixel-perfect design alignment across all device screens.",
        "Adding smooth CSS animations and interactive user triggers."
      ]
    },
    features: [
      { title: "Clean Next.js Code", description: "Hand-coded components optimized for search indexing.", icon: "Code" },
      { title: "Pixel-Perfect Layouts", description: "Guarantees coded UI matches your design guidelines.", icon: "Layout" },
      { title: "Smooth Transitions", description: "Integrated animations for interactive buttons and panels.", icon: "Play" },
      { title: "Mobile-First styling", description: "Fully responsive layouts tested on multiple devices.", icon: "Smartphone" }
    ],
    process: [
      { title: "Review", description: "Analyzing your Figma design layers and typography guides." },
      { title: "Component Scopes", description: "Structuring reusable layouts and code blocks." },
      { title: "Engineering", description: "Writing the clean CSS styles and interactive code." },
      { title: "Verification", description: "Testing alignments and loading speeds on staging links." },
      { title: "Handoff", description: "Delivering the clean repository with complete documentation." }
    ],
    pricing: {
      model: "Custom Scope Project Pricing",
      description: "Based on screen count, layout complexity, and interactive modules.",
      options: ["Single Landing Page Code", "SaaS Dashboard Code", "Full Corporate Portal Code"]
    },
    faqs: [
      { question: "Do you hand-code the components?", answer: "Yes, we hand-code all UI blocks to ensure fast load times and clean structure." },
      { question: "Is the site responsive on mobile?", answer: "Yes, every layout is built mobile-first and tested on all modern browsers." },
      { question: "What is the typical conversion timeline?", answer: "A standard web page conversion takes about 2 to 4 weeks." },
      { question: "Can you add custom interactions?", answer: "Yes, we integrate smooth CSS transitions and interactive buttons." },
      { question: "Do you write the backend logic?", answer: "We offer both frontend-only conversion and full-stack backend integrations." },
      { question: "How do you handle asset exports?", answer: "We extract optimized SVGs and compressed images directly from Figma." },
      { question: "Will the page load fast?", answer: "Yes, hand-coding ensures clean, minimal code structures for maximum speed." },
      { question: "Do you support Tailwind CSS?", answer: "Yes, we write custom styled layouts using standard, modern CSS configurations." },
      { question: "Do we own the codebase?", answer: "Yes, you own 100% of the repository code upon project completion." },
      { question: "How do we get started?", answer: "We start with a design review call to analyze your Figma project links." }
    ]
  }
];
