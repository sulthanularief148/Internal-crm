const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType } = require("docx");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "deliverables");
const blue = "2563EB", violet = "8B5CF6", dark = "050816", panel = "111827", white = "F1F5F9", muted = "A8B5CA";

const sections = [
  ["Company Overview", "WebFarm Technology designs, deploys, and maintains custom digital systems that simplify business operations and create a secure, scalable foundation for growth."],
  ["Outcome Pillars", "Custom digital solutions • Business-first development • Modern technology stack • Serving clients worldwide • Agile delivery"],
  ["Core Capabilities", "Customer portals and web applications • Mobile and field applications • ERP, CRM, and workflow systems • Fleet dispatch platforms • AI assistants and automation • Technical SEO and performance"],
  ["Business Outcomes", "Reduce repetitive administration • Improve information flow • Strengthen operational visibility • Create safer access to business data • Support better customer experiences"],
  ["Industries", "Manufacturing • Logistics and supply chain • Retail and e-commerce • Healthcare • Education and LMS • Startups"],
  ["Delivery Process", "Discover → Design → Develop → Test → Deploy → Support"],
  ["Quality & Security", "Code review, automated checks, manual QA, secure transport, modern server-side password hashing, input validation, parameterized queries, role-based access, and backup planning."],
  ["Technology Ecosystem", "React • Next.js • TypeScript • Node.js • Express.js • Python • PostgreSQL • MySQL • MongoDB • Redis • Docker • Nginx • AWS • Azure • DigitalOcean"],
  ["Products in Development", "FusionERP — private beta planned Q4 2026. DropTaxi Dispatch — private beta planned Q4 2026."],
  ["Case Study: Operations CRM", "Problem: fragmented administrative workflows. Solution: modular portal architecture and a unified data model. Outcome: clearer ownership and a more efficient daily operating experience."],
  ["Case Study: Fleet Dispatch", "Problem: delayed coordinate retrieval. Solution: in-memory caching and event-driven updates. Outcome: a more responsive dispatch workflow."],
  ["Why Clients Choose WebFarm Technology", "Business-first consulting • Transparent communication • Maintainable engineering standards • Security by design • Long-term partnership and support"],
  ["Engagement Models", "Dedicated engineering capacity • Fixed-scope milestone projects • Discovery and architecture engagements • Maintenance and support retainers"],
];

async function makeDocx() {
  const children = [
    new Paragraph({ text: "WebFarm Technology", heading: HeadingLevel.TITLE }),
    new Paragraph({ children: [new TextRun({ text: "Digital Transformation & Product Engineering Partner", bold: true, color: blue, size: 28 })], spacing: { after: 260 } }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [new TableRow({ children: [
        new TableCell({ children: [new Paragraph("www.webfarmtech.com")] }),
        new TableCell({ children: [new Paragraph("hello@webfarmtech.com")] }),
        new TableCell({ children: [new Paragraph("Tamil Nadu, India · Serving clients worldwide")] }),
      ]})]
    }),
  ];
  for (const [title, body] of sections) {
    children.push(new Paragraph({ text: title, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 100 } }));
    children.push(new Paragraph({ text: body, spacing: { after: 120 }, style: "Normal" }));
  }
  children.push(new Paragraph({ text: "Internal social-proof template", heading: HeadingLevel.HEADING_1, spacing: { before: 300 } }));
  children.push(new Paragraph("Reserve approved client logos, consented testimonials, and verified metrics here. Remove this section from client-facing exports until evidence is available."));
  const doc = new Document({ styles: { default: { document: { run: { font: "Inter", size: 22, color: "25324A" }, paragraph: { spacing: { line: 300 } } } } }, sections: [{ properties: {}, children }] });
  fs.writeFileSync(path.join(out, "WebFarm-Technology-Company-Profile.docx"), await Packer.toBuffer(doc));
}

function addText(slide, text, x, y, w, h, opts={}) {
  slide.addText(text, { x,y,w,h, fontFace:"Inter", color:opts.color||white, fontSize:opts.fontSize||18, bold:opts.bold||false, margin:0, breakLine:false, valign:opts.valign||"mid", ...opts });
}
function makePptx() {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE"; pptx.author = "WebFarm Technology"; pptx.subject = "Corporate Pitch Deck"; pptx.title = "WebFarm Technology — Corporate Pitch Deck"; pptx.company = "WebFarm Technology"; pptx.lang = "en-IN";
  pptx.theme = { headFontFace:"Inter", bodyFontFace:"Inter", lang:"en-IN" };
  const banner = path.join(out, "assets", "webfarm-enterprise-banner.png");
  let s = pptx.addSlide(); s.background={color:dark}; if(fs.existsSync(banner)) s.addImage({path:banner,x:0,y:0,w:13.333,h:7.5,transparency:18});
  s.addShape(pptx.ShapeType.rect,{x:0,y:0,w:7.4,h:7.5,fill:{color:dark,transparency:6},line:{transparency:100}});
  addText(s,"WF",.75,.62,.62,.62,{fontSize:20,bold:true,align:"center",fill:{color:blue},radius:.12});
  addText(s,"WebFarm Technology",.75,2.05,7.5,.8,{fontSize:42,bold:true});
  addText(s,"Digital Transformation & Product Engineering Partner",.75,3.0,6.8,.45,{fontSize:20,color:"D9E4F7"});
  addText(s,"Building future-ready software for businesses worldwide",.75,3.55,6.7,.35,{fontSize:12,color:muted});
  const deck = [
    ["Who We Are","We design, deploy, and maintain custom systems that simplify operations and support growth.",["Custom software","Web and mobile products","Enterprise systems","AI automation"]],
    ["From Friction to Growth","Digital transformation connects everyday work to better business outcomes.",["Manual work → automation","Disconnected data → visibility","Operational delays → faster flow","Rising complexity → scalable systems"]],
    ["Technology Connected to Value","Every capability is designed around a practical operating outcome.",["Customer portals|Reduce repetitive service work","Mobile operations|Help field teams act faster","ERP & CRM|Create shared visibility","AI automation|Accelerate routine support"]],
    ["Industries We Serve","We adapt the product approach to each operating context.",["Manufacturing","Logistics & supply chain","Retail & e-commerce","Healthcare","Education & LMS","Startups"]],
    ["How We Deliver","Transparent milestones from idea to operation.",["Discover","Design","Develop","Test","Deploy","Support"]],
    ["Technology Ecosystem","Modern foundations selected for suitability and lifecycle.",["React · Next.js · TypeScript","Node.js · Express.js · Python","PostgreSQL · MySQL · Redis","Docker · AWS · Azure · DigitalOcean"]],
    ["Products in Development","Internal innovation complements custom client delivery.",["FusionERP|Private beta planned Q4 2026","DropTaxi Dispatch|Private beta planned Q4 2026"]],
    ["Case Study: Operations CRM","An anonymized example focused on operational value.",["Problem|Fragmented administrative workflows","Solution|Modular portal and unified data model","Outcome|Clearer ownership and a more efficient daily workflow"]],
    ["Case Study: Fleet Dispatch","An anonymized example focused on operational responsiveness.",["Problem|Delayed coordinate retrieval","Solution|In-memory caching and event-driven updates","Outcome|A more responsive dispatch workflow"]],
    ["Why WebFarm Technology","A business-first engineering partner.",["Business-first consulting","Transparent communication","Maintainable engineering","Security by design","Long-term support"]],
    ["Our Vision","We engineer business systems that help companies grow with confidence.",[]],
    ["Let’s Map Your Next System","Start with a focused discovery conversation.",["www.webfarmtech.com","hello@webfarmtech.com","Parangipettai, Tamil Nadu, India","Serving clients worldwide"]],
  ];
  deck.forEach((d,idx)=>{
    const slide=pptx.addSlide(); slide.background={color:dark};
    slide.addShape(pptx.ShapeType.rect,{x:9.9,y:-.7,w:4.2,h:4.2,rotate:25,fill:{color:violet,transparency:82},line:{transparency:100}});
    addText(slide,String(idx+2).padStart(2,"0")+" / 13",.72,.38,1.2,.25,{fontSize:9,color:"7992BA"});
    addText(slide,d[0],.72,.92,11.2,.65,{fontSize:31,bold:true});
    slide.addShape(pptx.ShapeType.rect,{x:.72,y:1.72,w:.72,h:.055,fill:{color:blue},line:{transparency:100}});
    addText(slide,d[1],.72,1.98,10.9,.55,{fontSize:16,color:"CBD7EA"});
    const items=d[2], cols=items.length>4?3:items.length===4?4:Math.max(2,items.length), cw=11.85/cols;
    items.forEach((item,i)=>{const [a,b]=item.split("|"); const x=.72+(i%cols)*cw, y=2.85+Math.floor(i/cols)*1.55;
      slide.addShape(pptx.ShapeType.roundRect,{x,y,w:cw-.18,h:1.25,rectRadius:.08,fill:{color:panel,transparency:4},line:{color:"33466F",transparency:20}});
      addText(slide,a,x+.16,y+.13,cw-.5,.35,{fontSize:14,bold:true}); if(b)addText(slide,b,x+.16,y+.52,cw-.5,.52,{fontSize:10,color:muted,valign:"top"});
    });
    addText(slide,"WEBFARM TECHNOLOGY",.72,7.15,2.2,.16,{fontSize:7,color:"7082A3"});
  });
  return pptx.writeFile({ fileName:path.join(out,"WebFarm-Technology-Corporate-Pitch-Deck.pptx") });
}

Promise.all([makeDocx(),makePptx()]).catch(e=>{console.error(e);process.exit(1)});
