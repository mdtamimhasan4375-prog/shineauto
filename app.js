"use strict";
/* ShineAuto Spa — car wash & detailing studio, Dhaka. All data lives in the browser. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("shine_"+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem("shine_"+k,JSON.stringify(v))}catch(e){}}};
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}
 t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
async function hashPw(pw,salt){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+"::"+pw));
 return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
const uid=p=>p+"-"+Math.random().toString(36).slice(2,8).toUpperCase();
const todayPlus=d=>{const t=new Date();t.setDate(t.getDate()+d);return t.toISOString().slice(0,10)};
const fmtDate=s=>new Date(s+"T00:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});

const SIZES=[{id:"sedan",name:"Sedan / Hatchback",ex:"Corolla, Premio, Axio, Civic",mult:1},
 {id:"suv",name:"SUV / Crossover",ex:"Harrier, RAV4, X-Trail, Outlander",mult:1.35},
 {id:"van",name:"7-Seater / Van",ex:"Noah, Voxy, Hiace, Pajero, Land Cruiser",mult:1.6}];
const SERVICES=[
 {id:"foam-wash",name:"Signature Foam Wash",cat:"Wash",price:650,dur:45,img:"svc-foam.jpg",rating:4.9,jobs:12480,desc:"pH-neutral snow foam pre-soak, two-bucket hand wash, wheel faces, glass and a plush-towel dry. The wash Dhaka regulars book every week.",inc:["Snow foam pre-soak","Two-bucket hand wash","Wheel faces & tyres dressed","Glass inside-out","Door jambs wiped"]},
 {id:"express-wash",name:"Express Exterior Wash",cat:"Wash",price:450,dur:30,img:"svc-express.jpg",rating:4.7,jobs:9320,desc:"In and out in half an hour: pressure rinse, foam bath, hand mitt wash and blow-dry. Perfect before a meeting or a family visit.",inc:["Pressure pre-rinse","Foam bath & mitt wash","Blow-dry finish","Tyre shine"]},
 {id:"pressure-rinse",name:"Underbody & Arch Pressure Clean",cat:"Wash",price:550,dur:35,img:"svc-pressure.jpg",rating:4.8,jobs:4110,desc:"High-pressure lance work on wheel arches, sills and underbody to blast out monsoon mud and road salt before it starts rust.",inc:["Wheel arches blasted","Underbody rinse","Sills & mudflaps","Rust-spot check report"]},
 {id:"full-detail",name:"Full Interior + Exterior Detail",cat:"Detailing",price:6500,dur:300,img:"svc-detail.jpg",rating:5.0,jobs:3860,desc:"Our flagship reset: deep exterior wash, clay treatment, one-step machine polish, full interior extraction and leather or fabric care.",inc:["Clay bar decontamination","One-step machine polish","Interior deep extraction","Leather/fabric care","Engine bay wipe-down"]},
 {id:"paint-polish",name:"Paint Enhancement Polish",cat:"Detailing",price:4500,dur:240,img:"svc-polish.jpg",rating:4.9,jobs:2940,desc:"Single-stage machine polish that removes light swirls and oxidation, bringing back depth and gloss to tired Dhaka paintwork.",inc:["Paint depth reading","Single-stage correction","Gloss sealant topper","Trim revival"]},
 {id:"ceramic",name:"Ceramic Coating (3-Year)",cat:"Protection",price:28000,dur:540,img:"svc-ceramic.jpg",rating:5.0,jobs:1180,desc:"Two layers of 9H ceramic over corrected paint, cured under infrared lamps. Water sheets off, dust rinses away, gloss stays for years.",inc:["Full paint correction first","2 layers 9H ceramic","IR lamp curing","3-year warranty card","First maintenance wash free"]},
 {id:"ppf",name:"Paint Protection Film — Front Kit",cat:"Protection",price:42000,dur:600,img:"svc-ppf.jpg",rating:4.9,jobs:640,desc:"Self-healing urethane film on bonnet, bumper, fenders and mirrors — the panels that take stone chips on the Dhaka–Chattogram highway.",inc:["Bonnet + bumper + fenders","Mirror caps included","Self-healing top coat","5-year film warranty"]},
 {id:"interior-deep",name:"Interior Deep Clean",cat:"Interior",price:2800,dur:150,img:"svc-interior.jpg",rating:4.8,jobs:5210,desc:"Seats, carpets, roof liner and every vent: vacuum, steam, extraction and anti-bacterial wipe-down for a cabin that smells new again.",inc:["Hot-water extraction","Steam sanitising","Roof liner care","Vent & crevice detailing"]},
 {id:"leather-care",name:"Leather Clean & Condition",cat:"Interior",price:2200,dur:90,img:"svc-leather.jpg",rating:4.8,jobs:1980,desc:"pH-balanced leather cleaner lifts body oils and dye transfer, then a matte conditioner feeds the hide without a greasy shine.",inc:["Gentle foam clean","Matte conditioner","Stitch-line brushing","UV protectant"]},
 {id:"wheel-detail",name:"Wheels, Tyres & Calipers Detail",cat:"Detailing",price:1200,dur:60,img:"svc-wheel.jpg",rating:4.7,jobs:3340,desc:"Iron-fallout remover melts brake dust, barrels are brushed by hand, tyres are degreased and dressed to a satin finish.",inc:["Iron fallout treatment","Barrel & spoke brushing","Tyre degrease + satin dress","Lug-nut detailing"]},
 {id:"headlight",name:"Headlight Restoration",cat:"Detailing",price:1800,dur:75,img:"svc-headlight.jpg",rating:4.8,jobs:2610,desc:"Wet-sanding and machine polishing clear yellowed, hazy lenses, sealed with UV coating so night driving on Airport Road feels safe again.",inc:["Multi-stage wet sand","Machine polish","UV sealant","Beam pattern check"]},
 {id:"engine-bay",name:"Engine Bay Detailing",cat:"Detailing",price:1500,dur:60,img:"svc-engine.jpg",rating:4.6,jobs:1720,desc:"Degreased, steam-rinsed and dressed engine bay with electronics masked — clean enough to spot a leak before it becomes a breakdown.",inc:["Electronics masked","Steam degrease","Plastic & rubber dressing","Fluid-level visual check"]},
 {id:"glass-care",name:"Glass Polish & Rain Repellent",cat:"Protection",price:1100,dur:50,img:"svc-glass.jpg",rating:4.7,jobs:2890,desc:"Mineral-spot removal and a hydrophobic glass coating that beads monsoon rain off the windscreen at city speed.",inc:["Water-spot removal","Hydrophobic coating","Wiper blade clean","All glass, inside-out"]},
 {id:"seat-extraction",name:"Seat & Carpet Extraction",cat:"Interior",price:2000,dur:105,img:"svc-extraction.jpg",rating:4.8,jobs:2430,desc:"Hot-water extraction pulls spilled tea, dust and allergens out of fabric seats and carpets; most cars are dry within two hours.",inc:["Pre-spray & agitation","Hot-water extraction","Odour neutraliser","Fast-dry fans"]},
 {id:"wax-sealant",name:"Carnauba Wax & Sealant",cat:"Protection",price:2600,dur:120,img:"svc-wax.jpg",rating:4.8,jobs:3680,desc:"Hand-applied Brazilian carnauba over a polymer sealant base — warm, deep gloss with three to four months of protection.",inc:["Clay mitt prep","Polymer sealant base","Carnauba top coat","Hand-buffed finish"]},
 {id:"underbody-coat",name:"Anti-Rust Underbody Coating",cat:"Protection",price:7500,dur:210,img:"svc-underbody.jpg",rating:4.9,jobs:940,desc:"Rubberised anti-rust coating sprayed on the underbody and wheel arches while the car is on our lift — essential before monsoon season.",inc:["Lift inspection & wash","Rust converter on spots","Rubberised coating","2-year touch-up promise"]}];
const PACKAGES=[
 {id:"refresh",name:"Refresh",tag:"Weekly maintenance",prices:{sedan:650,suv:850,van:1050},dur:45,feats:["Signature foam wash","Wheel faces & tyre dress","Glass inside-out","Interior vacuum (mats)","Dashboard wipe"]},
 {id:"shine",name:"Shine Plus",tag:"Most booked",prices:{sedan:1450,suv:1850,van:2250},dur:90,feats:["Everything in Refresh","Interior deep vacuum","Leather/fabric wipe-down","Spray wax topper","Door jambs & fuel flap","Air freshener"]},
 {id:"spa",name:"Spa Day",tag:"Full reset",prices:{sedan:3900,suv:4900,van:5900},dur:210,feats:["Everything in Shine Plus","Clay bar treatment","Carnauba wax","Seat extraction (front pair)","Engine bay wipe-down","Headlight polish"]},
 {id:"showroom",name:"Showroom Detail",tag:"Before selling / events",prices:{sedan:8500,suv:10500,van:12500},dur:360,feats:["Everything in Spa Day","One-step machine polish","Full seat & carpet extraction","Leather conditioning","Glass rain repellent","Photo set for your listing"]},
 {id:"ceramic-pkg",name:"Ceramic Shield",tag:"3-year protection",prices:{sedan:28000,suv:34000,van:40000},dur:540,feats:["Full paint correction","2 layers 9H ceramic","Wheel-face coating","Glass coating","3-year warranty","First maintenance wash free"]},
 {id:"monsoon",name:"Monsoon Guard",tag:"Seasonal",prices:{sedan:5200,suv:6400,van:7600},dur:180,feats:["Underbody pressure clean","Anti-rust spot treatment","Glass rain repellent","Wax sealant","Interior anti-bacterial steam","Wiper check & clean"]}];
const ADDONS=[
 {id:"pet",name:"Pet hair removal",price:600},{id:"odour",name:"Odour bomb treatment",price:900},
 {id:"ac",name:"AC vent sanitising",price:750},{id:"roof",name:"Roof liner deep clean",price:850},
 {id:"chrome",name:"Chrome & trim revival",price:700},{id:"scratch",name:"Scratch touch-up (per panel)",price:1200},
 {id:"pickup",name:"Pickup & drop within 5 km",price:500},{id:"express-slot",name:"Priority same-day slot",price:400},
 {id:"babyseat",name:"Child-seat deep clean",price:550},{id:"boot",name:"Boot / trunk extraction",price:650}];
const GALLERY=[
 {id:"g1",title:"Harrier — Spa Day reset",cat:"Detailing",img:"gal-1.jpg",car:"Toyota Harrier",area:"Gulshan",note:"Foam bath lifted a month of city dust; one-step polish brought the black pearl back."},
 {id:"g2",title:"Civic — foam & wax",cat:"Wash",img:"gal-2.jpg",car:"Honda Civic",area:"Uttara",note:"Signature foam wash finished with carnauba for a wedding weekend."},
 {id:"g3",title:"Premio — headlight revival",cat:"Detailing",img:"gal-3.jpg",car:"Toyota Premio",area:"Mirpur",note:"Hazy lenses wet-sanded, polished and UV-sealed in one visit."},
 {id:"g4",title:"Classic sedan — night detail",cat:"Detailing",img:"gal-4.jpg",car:"Classic sedan",area:"Dhanmondi",note:"Gentle hand wash and glaze for original paint that must not be machine-cut."},
 {id:"g5",title:"Vezel — paint enhancement",cat:"Polish",img:"gal-5.jpg",car:"Honda Vezel",area:"Banani",note:"Single-stage correction removed car-wash swirls from the red paint."},
 {id:"g6",title:"Axio — roof polish",cat:"Polish",img:"gal-6.jpg",car:"Toyota Axio",area:"Mohammadpur",note:"Oxidised roof cut back and sealed before ceramic."},
 {id:"g7",title:"Sports coupe — show prep",cat:"Wash",img:"gal-7.jpg",car:"Sports coupe",area:"Bashundhara",note:"Two-bucket wash and quick detailer ahead of a cars-and-coffee morning."},
 {id:"g8",title:"Noah — foam cannon bath",cat:"Wash",img:"gal-8.jpg",car:"Toyota Noah",area:"Badda",note:"Thick foam dwell loosened highway grime before a contact wash."},
 {id:"g9",title:"Land Cruiser — ceramic",cat:"Ceramic",img:"svc-foam.jpg",car:"Toyota Land Cruiser",area:"Gulshan",note:"Correction plus two ceramic layers; water now sheets off the bonnet."},
 {id:"g10",title:"Alloy rescue — brake dust",cat:"Detailing",img:"svc-wheel.jpg",car:"BMW 3 Series",area:"Baridhara",note:"Iron remover and barrel brushes saved wheels that looked permanently brown."},
 {id:"g11",title:"Family cabin — interior reset",cat:"Interior",img:"svc-interior.jpg",car:"Toyota Innova",area:"Uttara",note:"Extraction, steam and leather care after a Cox's Bazar road trip."},
 {id:"g12",title:"Black sedan — gloss check",cat:"Ceramic",img:"svc-ceramic.jpg",car:"Mercedes C-Class",area:"Banani",note:"Final wipe-down under inspection lights before handover."}];
const PRODUCTS=[
 {id:"p1",name:"Foam Cannon Shampoo 1L",cat:"Wash",price:850,old:1050,img:"prod-shampoo.jpg",rating:4.8,stock:42,desc:"pH-neutral, thick-foam shampoo safe on wax and ceramic."},
 {id:"p2",name:"Interior Detailer Spray 500ml",cat:"Interior",price:620,old:780,img:"prod-spray.jpg",rating:4.7,stock:35,desc:"Matte finish for dashboards, screens and door cards."},
 {id:"p3",name:"Weekend Wash Kit (6-piece)",cat:"Kits",price:2450,old:3200,img:"prod-kit.jpg",rating:4.9,stock:18,desc:"Shampoo, mitt, two microfibres, wheel brush, tyre gel, bucket."},
 {id:"p4",name:"Cedar Air Freshener (3-pack)",cat:"Interior",price:350,old:450,img:"prod-freshener.jpg",rating:4.5,stock:120,desc:"Subtle cedar scent that lasts four to six weeks."},
 {id:"p5",name:"Ceramic Spray Sealant 500ml",cat:"Protection",price:1450,old:1800,img:"prod-spray.jpg",rating:4.8,stock:26,desc:"Spray-on SiO2 topper; six months of beading in ten minutes."},
 {id:"p6",name:"Iron Fallout Remover 500ml",cat:"Wheels",price:980,old:1200,img:"svc-wheel.jpg",rating:4.7,stock:31,desc:"Colour-changing gel that melts brake dust off alloys."},
 {id:"p7",name:"Plush Microfiber Towels (5-pack)",cat:"Tools",price:750,old:950,img:"svc-interior.jpg",rating:4.9,stock:64,desc:"600 GSM edgeless towels for drying and buffing."},
 {id:"p8",name:"Leather Cleaner + Conditioner Duo",cat:"Interior",price:1350,old:1650,img:"svc-leather.jpg",rating:4.8,stock:22,desc:"The same pair our detailers use on light leather."},
 {id:"p9",name:"Glass Rain Repellent 250ml",cat:"Protection",price:680,old:850,img:"svc-glass.jpg",rating:4.6,stock:48,desc:"Hydrophobic windscreen coating for monsoon months."},
 {id:"p10",name:"Carnauba Paste Wax 200g",cat:"Protection",price:1650,old:2100,img:"svc-wax.jpg",rating:4.9,stock:15,desc:"Brazilian carnauba with applicator pad and buffing cloth."},
 {id:"p11",name:"Wheel & Tyre Brush Set",cat:"Wheels",price:560,old:720,img:"svc-wheel.jpg",rating:4.6,stock:57,desc:"Barrel brush, lug brush and stiff tyre brush."},
 {id:"p12",name:"Fabric Stain Extractor Spray",cat:"Interior",price:720,old:900,img:"svc-extraction.jpg",rating:4.7,stock:29,desc:"Lifts tea, coffee and food stains from cloth seats."},
 {id:"p13",name:"Headlight Restoration Kit",cat:"Kits",price:1150,old:1450,img:"svc-headlight.jpg",rating:4.7,stock:20,desc:"Sanding discs, polish and UV sealant for two lenses."},
 {id:"p14",name:"Engine Bay Dressing 500ml",cat:"Detailing",price:640,old:800,img:"svc-engine.jpg",rating:4.5,stock:33,desc:"Satin dressing for plastics and hoses under the bonnet."},
 {id:"p15",name:"Clay Bar + Lubricant Kit",cat:"Detailing",price:890,old:1100,img:"svc-polish.jpg",rating:4.8,stock:27,desc:"Fine-grade clay that pulls bonded contamination from paint."},
 {id:"p16",name:"Odour Eliminator Bomb",cat:"Interior",price:590,old:750,img:"prod-freshener.jpg",rating:4.6,stock:44,desc:"One-shot fogger that neutralises smoke and food odours."}];
const TEAM=[
 {name:"Ariful Islam",role:"Master Detailer & Founder",img:"team-1.jpg",years:11,rating:5.0,bio:"Trained in Kuala Lumpur; personally signs off every ceramic and PPF job."},
 {name:"Tanvir Ahmed",role:"Paint Correction Lead",img:"team-2.jpg",years:8,rating:4.9,bio:"Swirl-removal specialist — over 900 correction jobs on black paint alone."},
 {name:"Sharmin Akter",role:"Interior Specialist",img:"team-3.jpg",years:6,rating:4.9,bio:"Leather restoration and family-car resets; famous for crumb-free child seats."},
 {name:"Nusrat Jahan",role:"Studio Manager",img:"team-4.jpg",years:5,rating:4.8,bio:"Runs bookings, quality checks and the photo report you get after every job."}];
const REVIEWS=[
 {name:"Farhan Chowdhury",area:"Gulshan",stars:5,text:"Booked the Spa Day before selling my Premio. The buyer paid asking price after seeing the paint. Worth every taka.",svc:"Spa Day"},
 {name:"Priya Rahman",area:"Dhanmondi",stars:5,text:"They extracted two years of school-run stains from our Noah. It genuinely smells like a new car again.",svc:"Interior Deep Clean"},
 {name:"Mahmudul Hasan",area:"Uttara",stars:5,text:"Ceramic on my Harrier six months ago — rain still sheets off and washing takes half the time.",svc:"Ceramic Coating"},
 {name:"Sadia Afrin",area:"Banani",stars:4,text:"Pickup and drop made it effortless. Slot ran 20 minutes late once, but the finish was flawless.",svc:"Shine Plus"},
 {name:"Rakibul Islam",area:"Mirpur",stars:5,text:"Headlights were yellow and dull; now they look factory-fresh. Night drives feel safer.",svc:"Headlight Restoration"},
 {name:"Anika Tabassum",area:"Bashundhara",stars:5,text:"Membership pays for itself — weekly Refresh wash and my Axio always looks ready for clients.",svc:"Membership"}];
const AREAS=["Gulshan","Banani","Baridhara","Dhanmondi","Uttara","Mirpur","Mohammadpur","Bashundhara R/A","Badda","Rampura","Khilgaon","Motijheel","Wari","Old Dhaka","Tejgaon","Farmgate","Shyamoli","Pallabi","Aftabnagar","Keraniganj"];
const PLANS=[
 {id:"essential",name:"Essential",monthly:1990,desc:"For daily drivers who want a clean car every week.",feats:["4× Refresh washes / month","1× interior vacuum boost","Free tyre dressing","Priority booking"]},
 {id:"signature",name:"Signature",monthly:3490,desc:"Our most loved plan — wash, shine and interior care.",feats:["4× Shine Plus / month","1× spray wax topper","Free pickup within 5 km","Guest wash every quarter","Priority booking"]},
 {id:"collector",name:"Collector",monthly:5990,desc:"For prized cars that live under a cover.",feats:["Unlimited Refresh washes","Monthly Spa Day","Quarterly sealant topper","Ceramic maintenance included","Dedicated detailer"]}];
const POSTS=[
 {id:"monsoon-care",title:"Monsoon car care: the 6 things Dhaka rain does to your paint",cat:"Seasonal",img:"blog-1.jpg",date:"2026-12-18",read:6,body:["Dhaka monsoon rain is not clean water. It carries dust, diesel soot and acidic deposits that bake into clear coat the moment the sun returns. The water spots you see after a shower are mineral rings etching into the surface.","Start with protection before the clouds arrive: a wax or sealant layer gives contaminants something sacrificial to sit on. During the season, rinse the car after heavy rain rather than letting it dry in the sun, and never wipe a dusty panel with a dry cloth.","Underbody care matters just as much. Mud packed into wheel arches holds moisture against metal for weeks. A monthly arch and underbody pressure clean, plus anti-rust coating before June, is the cheapest rust insurance there is.","Finally, glass: a hydrophobic coating keeps the windscreen clearing itself at 40 km/h, which on Airport Road in July is a genuine safety feature, not a luxury."]},
 {id:"ceramic-truth",title:"Ceramic coating, honestly: what it does and what it doesn't",cat:"Protection",img:"blog-4.jpg",date:"2026-12-10",read:8,body:["Ceramic coating is a liquid polymer that cures into a hard, glossy layer bonded to your clear coat. It makes washing dramatically easier, deepens gloss, and resists UV and chemical staining far better than wax.","What it does not do: stop stone chips, prevent scratches from careless washing, or make the car self-cleaning. Anyone promising that is selling you a story. For chip protection you need paint protection film; for swirls you need careful washing.","The result depends almost entirely on preparation. Coating over swirled, contaminated paint locks in every defect. That is why our ceramic package starts with full correction and panel-wipe inspection under studio lights.","Maintained with pH-neutral washes and a yearly topper, a quality 3-year coating in Dhaka conditions will still bead strongly at the end of its warranty."]},
 {id:"interior-smell",title:"Why your car still smells after a wash — and how we fix it",cat:"Interior",img:"blog-3.jpg",date:"2026-11-28",read:5,body:["A surface vacuum removes what you can see. Odour lives deeper: in seat foam, carpet backing, the AC evaporator and the headliner. Spilled milk tea in June will still be announcing itself in December.","Real odour removal is extraction plus source treatment. Hot-water extraction pulls residue out of fibres, steam sanitises vents, and an odour neutraliser breaks down the compounds instead of masking them with perfume.","AC smell deserves its own mention. A musty blast when the fan starts usually means mould on the evaporator. Vent sanitising and a cabin-filter change solve most cases in under an hour.","If you carry kids, pets or office lunches, schedule an interior deep clean every quarter. Your passengers will notice before you do."]},
 {id:"wash-mistakes",title:"5 washing mistakes that swirl black paint",cat:"Guides",img:"blog-2.jpg",date:"2026-11-15",read:6,body:["Black paint shows everything, and most swirls are self-inflicted. Mistake one: one bucket. The grit you rinse off goes straight back onto the panel. Two buckets with grit guards cost almost nothing.","Mistake two: washing in direct noon sun. Shampoo dries into spots and you scrub harder to remove them. Early morning or shade, panel by panel.","Mistake three: the same mitt for wheels and paint. Brake dust is abrasive metal; keep a separate wheel mitt and brush set. Mistake four: bath towels and old t-shirts — proper microfiber only.","Mistake five: automatic brush washes with tired, gritty brushes. Touchless or careful hand washing is the only safe route for dark colours. Follow these and your polish will last years, not months."]}];
const FAQS=[
 {q:"Do I need to book, or can I just drive in?",a:"Walk-ins are welcome for Refresh and Express washes, but weekends fill by 11 am. Booking guarantees your bay and detailer, and members always jump the queue."},
 {q:"How long does each package take?",a:"Refresh about 45 minutes, Shine Plus 90 minutes, Spa Day around 3.5 hours, Showroom Detail a full day, and ceramic coating needs the car overnight for curing."},
 {q:"What if it rains on my booking day?",a:"Washes run as normal under our covered bays. If heavy rain makes travel difficult, reschedule free of charge up to 2 hours before your slot from your dashboard or by phone — no questions, no fee."},
 {q:"Can you pick up my car from home or office?",a:"Yes — pickup and drop within 5 km of the studio is ৳500, free on Signature and Collector memberships. Our drivers are verified and your car is photographed at handover."},
 {q:"Is ceramic coating worth it in Dhaka?",a:"If you keep the car 2+ years, yes. It cuts wash time, resists water-spot etching and keeps gloss through monsoon. It does not stop stone chips — ask us about PPF for that."},
 {q:"Which payment methods do you accept?",a:"Cash, bKash, Nagad and all major cards at the studio; bKash, Nagad, card or cash on delivery for shop orders."},
 {q:"Do you wash motorcycles and microbuses?",a:"Motorcycles get a dedicated two-wheel detail from ৳600. Microbuses and 7-seaters are priced in our Van size tier — book as 7-Seater / Van."},
 {q:"What if I'm not happy with the result?",a:"Tell us within 48 hours and we re-do the affected area free. Every job leaves with a photo report so you can check our work panel by panel."}];
const PROMOS={SHINE10:{off:.10,label:"10% off"},FIRSTWASH:{off:.15,label:"15% off first order"},MONSOON20:{off:.20,label:"20% off"}};
const SLOTS=["08:00","09:30","11:00","12:30","14:00","15:30","17:00","18:30","20:00"];

/* ---------- shared UI ---------- */
const user=()=>store.get("session",null);
const cart=()=>store.get("cart",[]);
const favs=()=>store.get("favs",[]);
function stars(n){return `<span class="stars">${"★".repeat(Math.round(n))}${"☆".repeat(5-Math.round(n))}</span>`}
function favBtn(type,id){const on=favs().includes(type+":"+id);
 return `<button class="fav ${on?"on":""}" data-fav="${type}:${id}" aria-label="Save to favourites">${on?"♥":"♡"}</button>`}
function header(active){const u=user(),c=cart().reduce((a,i)=>a+i.qty,0);
 const links=[["services.html","Services"],["packages.html","Packages"],["gallery.html","Gallery"],["coating.html","Ceramic & PPF"],["plans.html","Membership"],["shop.html","Shop"],["blog.html","Journal"],["about.html","About"]];
 return `<div class="topbar"><div class="wrap"><span class="hide">📍 House 12, Road 5, Gulshan-1, Dhaka · Open daily 8 am – 10 pm</span>
 <span>Call / WhatsApp <a href="tel:+8801712345678">+880 1712-345678</a> · Code <b>SHINE10</b> = 10% off shop orders</span></div></div>
 <header class="site"><div class="wrap nav">
 <a class="logo" href="index.html"><span class="drop">✦</span>Shine<em>Auto</em>&nbsp;Spa</a>
 <nav class="navlinks" id="navlinks">${links.map(l=>`<a href="${l[0]}" class="${active===l[0]?"on":""}">${l[1]}</a>`).join("")}</nav>
 <div class="navact">
 <button class="iconbtn" id="themeBtn" aria-label="Toggle theme">${store.get("theme","dark")==="dark"?"☀":"☾"}</button>
 <button class="iconbtn" id="cartBtn" aria-label="Open cart">🛒${c?`<span class="n">${c}</span>`:""}</button>
 ${u?`<a class="btn sm" href="dashboard.html">${esc(u.name.split(" ")[0])}'s Garage</a>`:`<a class="btn sm ghost" href="login.html">Log in</a><a class="btn sm" href="booking.html">Book a wash</a>`}
 <button class="iconbtn burger" id="burger" aria-label="Menu">☰</button></div></div></header>`;
}
function footer(){return `<footer><div class="wrap"><div class="footgrid">
 <div><a class="logo" href="index.html" style="color:#fff"><span class="drop">✦</span>Shine<em>Auto</em>&nbsp;Spa</a>
 <p style="color:#9db8c6">Dhaka's premium car wash &amp; detailing studio. Foam, polish, ceramic and interior care under one glossy roof since 2018.</p>
 <p style="color:#9db8c6">House 12, Road 5, Gulshan-1, Dhaka 1212<br><a href="tel:+8801712345678" style="display:inline;color:#5ff2d0">+880 1712-345678</a> · hello@shineauto.example</p></div>
 <div><h4>Services</h4><a href="services.html">All services</a><a href="packages.html">Packages &amp; pricing</a><a href="coating.html">Ceramic &amp; PPF</a><a href="booking.html">Book a slot</a><a href="plans.html">Membership plans</a></div>
 <div><h4>Studio</h4><a href="about.html">About us</a><a href="gallery.html">Before / after gallery</a><a href="areas.html">Service areas</a><a href="blog.html">Journal</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a></div>
 <div><h4>Shine letter</h4><p style="color:#9db8c6">Monsoon tips, member offers and detailing guides — twice a month, no spam.</p>
 <form id="newsForm"><div class="row"><input type="email" id="newsEmail" placeholder="Your email" style="flex:1;min-width:150px"><button class="btn sm">Join</button></div><div class="err" id="newsErr"></div></form></div>
 </div><div class="spread" style="border-top:1px solid #1d2f3c;margin-top:36px;padding-top:18px">
 <span class="small">© 2026 ShineAuto Spa, Dhaka. All prices include VAT.</span>
 <span class="small"><a href="faq.html" style="display:inline">Terms &amp; refunds</a> · <a href="contact.html" style="display:inline">Privacy</a></span></div></div></footer>
 <a class="callfab" href="tel:+8801712345678" aria-label="Call ShineAuto Spa">📞</a>
 <div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="Cart drawer"></aside>`}
function pageHead(title,sub){return `<div class="pagehead"><div class="wrap"><div class="eyebrow">ShineAuto Spa · Dhaka</div><h1>${title}</h1><p>${sub}</p></div></div>`}
function svcCard(s){return `<article class="card">${favBtn("svc",s.id)}<img class="th" src="images/${s.img}" alt="${esc(s.name)}"><div class="shinebar"></div><div class="pad">
 <span class="chip">${s.cat}</span> <span class="small mut">⏱ ${s.dur>=60?(s.dur/60)+" hrs":s.dur+" min"} · ${s.jobs.toLocaleString()} jobs</span>
 <h3 style="margin-top:10px"><a href="service.html?id=${s.id}">${s.name}</a></h3><p class="small">${s.desc}</p>
 <div>${stars(s.rating)} <span class="small mut">${s.rating.toFixed(1)}</span></div>
 <div class="spread" style="margin-top:12px"><span class="price">${tk(s.price)}<small> from (sedan)</small></span>
 <a class="btn sm" href="booking.html?service=${s.id}">Book</a></div></div></article>`}
function prodCard(p){return `<article class="card">${favBtn("prod",p.id)}<img class="th" src="images/${p.img}" alt="${esc(p.name)}"><div class="shinebar"></div><div class="pad">
 <span class="chip">${p.cat}</span> ${p.stock<=20?`<span class="badge amber">Only ${p.stock} left</span>`:`<span class="badge">In stock</span>`}
 <h3 style="margin-top:10px">${p.name}</h3><p class="small">${p.desc}</p><div>${stars(p.rating)} <span class="small mut">${p.rating}</span></div>
 <div class="spread" style="margin-top:12px"><span><span class="price">${tk(p.price)}</span><span class="old">${tk(p.old)}</span></span>
 <button class="btn sm" data-add="${p.id}">Add to cart</button></div></div></article>`}
function bindCommon(){
 document.body.classList.toggle("light",store.get("theme","dark")==="light");
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{const t=store.get("theme","dark")==="dark"?"light":"dark";store.set("theme",t);location.reload()};
 const bg=$("#burger");if(bg)bg.onclick=()=>$("#navlinks").classList.toggle("open");
 const cb=$("#cartBtn");if(cb)cb.onclick=openCart;
 const sc=$("#scrim");if(sc)sc.onclick=closeCart;
 $$("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav);b.classList.toggle("on");
   b.textContent=b.classList.contains("on")?"♥":"♡";toast(b.classList.contains("on")?"Saved to favourites":"Removed from favourites")});
 $$("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
 const nf=$("#newsForm");if(nf)nf.onsubmit=e=>{e.preventDefault();const v=$("#newsEmail").value.trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){$("#newsErr").textContent="Please enter a valid email address.";return}
   const list=store.get("newsletter",[]);if(!list.includes(v))list.push(v);store.set("newsletter",list);
   $("#newsErr").textContent="";toast("You're on the shine letter list. Welcome!");nf.reset()};
}
function toggleFav(key){let f=favs();f=f.includes(key)?f.filter(x=>x!==key):[...f,key];store.set("favs",f)}
function addToCart(id,qty=1){const c=cart();const it=c.find(i=>i.id===id);
 if(it)it.qty+=qty;else c.push({id,qty});store.set("cart",c);
 const p=PRODUCTS.find(x=>x.id===id);toast(`${p?p.name:"Item"} added to cart`);
 const cb=$("#cartBtn");if(cb)cb.innerHTML=`🛒<span class="n">${c.reduce((a,i)=>a+i.qty,0)}</span>`}
function cartTotals(promo){const items=cart().map(i=>({...PRODUCTS.find(p=>p.id===i.id),qty:i.qty})).filter(i=>i.id);
 const sub=items.reduce((a,i)=>a+i.price*i.qty,0);
 const disc=promo&&PROMOS[promo]?Math.round(sub*PROMOS[promo].off):0;
 const delivery=sub===0?0:(sub-disc>=1500?0:80);
 return {items,sub,disc,delivery,total:sub-disc+delivery}}
function openCart(){const d=$("#drawer"),s=$("#scrim");if(!d)return;const t=cartTotals();
 d.innerHTML=`<div class="spread"><h3>Your cart</h3><button class="iconbtn" id="closeCart">✕</button></div>
 ${t.items.length?t.items.map(i=>`<div class="row" style="margin:14px 0"><img src="images/${i.img}" alt="" style="width:64px;height:52px;object-fit:cover;border-radius:10px">
  <div style="flex:1"><b>${i.name}</b><div class="small mut">${tk(i.price)} each</div>
  <span class="qty"><button data-dec="${i.id}">−</button>${i.qty}<button data-inc="${i.id}">+</button></span></div>
  <b>${tk(i.price*i.qty)}</b></div>`).join("")+
 `<div class="line spread" style="border-top:1px dashed var(--line);padding-top:12px"><span>Subtotal</span><b>${tk(t.sub)}</b></div>
  <p class="small mut">Free delivery over ৳1,500 · otherwise ৳80 inside Dhaka.</p>
  <a class="btn" href="checkout.html" style="width:100%;justify-content:center">Go to checkout</a>
  <a class="btn ghost" href="shop.html" style="width:100%;justify-content:center;margin-top:10px">Continue shopping</a>`
 :`<div class="empty">🛒<p>Your cart is empty.</p><a class="btn" href="shop.html">Browse car-care shop</a></div>`}`;
 d.classList.add("open");s.classList.add("open");
 $("#closeCart").onclick=closeCart;
 $$("#drawer [data-inc]").forEach(b=>b.onclick=()=>{addToCart(b.dataset.inc);openCart()});
 $$("#drawer [data-dec]").forEach(b=>b.onclick=()=>{let c=cart();const it=c.find(i=>i.id===b.dataset.dec);
   if(it){it.qty--;if(it.qty<1)c=c.filter(i=>i.id!==it.id)}store.set("cart",c);openCart()});
}
function closeCart(){$("#drawer")?.classList.remove("open");$("#scrim")?.classList.remove("open")}
const qparam=k=>new URLSearchParams(location.search).get(k);

/* ---------- pages ---------- */
const Pages={};
Pages.index=()=>`${header("index.html")}
<section class="hero" style="padding:0"><img class="bg" src="images/hero.jpg" alt="Luxury car covered in wash foam"><div class="shine"></div>
<div class="wrap"><div class="eyebrow">Premium car wash &amp; detailing · Gulshan, Dhaka</div>
<h1>Your car, reborn<br>in foam &amp; gloss.</h1>
<p>Signature foam washes, paint correction, ceramic coating and interior resets — priced by vehicle size, booked in two minutes, finished with a photo report.</p>
<div class="row"><a class="btn" href="booking.html">Book your slot →</a><a class="btn ghost" href="packages.html" style="color:#fff;border-color:#3d5a6b">See packages &amp; prices</a></div>
<div class="stats"><div><b>38,400+</b><span>cars detailed since 2018</span></div><div><b>4.9 ★</b><span>from 6,200+ reviews</span></div>
<div><b>45 min</b><span>express wash turnaround</span></div><div><b>3-year</b><span>ceramic warranty</span></div></div></div></section>
<section><div class="wrap"><div class="spread"><div><div class="eyebrow">Most loved</div><h2>Signature services</h2></div>
<a class="btn ghost" href="services.html">All 16 services →</a></div>
<div class="grid g4">${SERVICES.slice(0,4).map(svcCard).join("")}</div></div></section>
<section class="alt"><div class="wrap"><div class="grid g2" style="align-items:center">
<div><div class="eyebrow">Why ShineAuto</div><h2>A spa day for your car, not a rushed rinse</h2>
<p>Covered bays, pH-neutral chemistry, two-bucket hand washing and inspection lighting on every job. You get before/after photos, honest advice, and a car that turns heads on Gulshan Avenue.</p>
<div class="grid g2" style="gap:14px">
<div class="card"><div class="pad"><h3>🧽 Two-bucket method</h3><p class="small">Grit guards and separate wheel mitts — swirl-free washing, even on black paint.</p></div></div>
<div class="card"><div class="pad"><h3>📸 Photo report</h3><p class="small">Before/after photos of every panel sent to your phone at handover.</p></div></div>
<div class="card"><div class="pad"><h3>🚗 Pickup &amp; drop</h3><p class="small">Verified drivers within 5 km, free for Signature members.</p></div></div>
<div class="card"><div class="pad"><h3>🛡 Warranty-backed</h3><p class="small">3-year ceramic and 5-year PPF warranties, in writing.</p></div></div></div></div>
<img src="images/studio.jpg" alt="Detailing studio bay" style="border-radius:20px;height:100%;object-fit:cover;min-height:380px">
</div></div></section>
<section><div class="wrap"><div class="eyebrow">Packages</div><h2>Priced by your vehicle size</h2>
<p>Sedan, SUV or 7-seater — transparent pricing before you book. <a href="packages.html" style="color:var(--cy);font-weight:700">Compare all packages →</a></p>
<div class="grid g3">${PACKAGES.slice(0,3).map(p=>`<article class="card"><div class="shinebar"></div><div class="pad">
<span class="chip">${p.tag}</span><h3 style="margin-top:10px">${p.name}</h3>
<div class="price">${tk(p.prices.sedan)}<small> sedan · ${tk(p.prices.suv)} SUV · ${tk(p.prices.van)} van</small></div>
<ul>${p.feats.slice(0,4).map(f=>`<li>${f}</li>`).join("")}</ul>
<a class="btn" href="booking.html?package=${p.id}">Book ${p.name}</a></div></article>`).join("")}</div></div></section>
<section class="alt"><div class="wrap"><div class="spread"><div><div class="eyebrow">Recent work</div><h2>Fresh from the bay</h2></div>
<a class="btn ghost" href="gallery.html">Full gallery →</a></div>
<div class="grid g4">${GALLERY.slice(0,4).map(g=>`<article class="card"><div class="ba" data-ba><img src="images/${g.img}" alt="${esc(g.title)}"><span class="tag">AFTER</span></div>
<div class="pad"><h3>${g.title}</h3><p class="small">${g.note}</p>
<button class="btn sm ghost" data-batoggle>See before</button></div></article>`).join("")}</div></div></section>
<section><div class="wrap"><div class="eyebrow">Reviews</div><h2>Dhaka drivers rate us 4.9 / 5</h2>
<div class="grid g3">${REVIEWS.slice(0,3).map(r=>`<article class="card"><div class="pad">${stars(r.stars)}
<p>“${r.text}”</p><b>${r.name}</b> <span class="small mut">· ${r.area} · ${r.svc}</span></div></article>`).join("")}</div>
<div class="card" style="margin-top:26px"><div class="pad spread"><div><h3>First visit? Get 15% off shop orders</h3>
<p class="small">Use code <b>FIRSTWASH</b> at checkout, or join membership and save on every wash.</p></div>
<div class="row"><a class="btn" href="plans.html">Membership plans</a><a class="btn ghost" href="shop.html">Car-care shop</a></div></div></div>
</div></section>${footer()}`;

Pages.services=()=>`${header("services.html")}${pageHead("Services","Sixteen ways we bring a car back to life — from a 30-minute express wash to a full ceramic shield. Prices shown for sedan; SUV and van pricing is calculated at booking.")}
<section><div class="wrap">
<div class="toolbar"><input id="q" type="search" placeholder="Search services… e.g. ceramic, leather, headlight">
<select id="cat"><option value="">All categories</option>${[...new Set(SERVICES.map(s=>s.cat))].map(c=>`<option>${c}</option>`).join("")}</select>
<select id="sort"><option value="pop">Most booked</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rate">Top rated</option><option value="fast">Fastest first</option></select></div>
<div class="tabs" id="catTabs">${["All",...new Set(SERVICES.map(s=>s.cat))].map((c,i)=>`<button class="tab ${i===0?"on":""}" data-cat="${c==="All"?"":c}">${c}</button>`).join("")}</div>
<div class="grid g4" id="svcGrid"></div><div class="empty" id="svcEmpty" style="display:none">No service matches that search. <a href="contact.html" style="color:var(--cy)">Ask us</a> — we probably do it.</div>
</div></section>${footer()}`;
Pages._services=()=>{const render=()=>{const q=$("#q").value.toLowerCase(),cat=$("#cat").value,sort=$("#sort").value;
 let list=SERVICES.filter(s=>(!cat||s.cat===cat)&&(s.name+" "+s.desc+" "+s.cat).toLowerCase().includes(q));
 list.sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="rate"?b.rating-a.rating:sort==="fast"?a.dur-b.dur:b.jobs-a.jobs);
 $("#svcGrid").innerHTML=list.map(svcCard).join("");$("#svcEmpty").style.display=list.length?"none":"block";bindCommon()};
 ["q","cat","sort"].forEach(id=>$("#"+id).addEventListener("input",render));
 $$("#catTabs .tab").forEach(t=>t.onclick=()=>{$$("#catTabs .tab").forEach(x=>x.classList.remove("on"));t.classList.add("on");$("#cat").value=t.dataset.cat;render()});
 render()};

Pages.service=()=>{const s=SERVICES.find(x=>x.id===qparam("id"))||SERVICES[0];
 const rel=SERVICES.filter(x=>x.cat===s.cat&&x.id!==s.id).slice(0,4);
 return `${header("services.html")}${pageHead(s.name,s.desc)}
<section><div class="wrap"><div class="grid" style="grid-template-columns:1.5fr 1fr;align-items:start" id="svcLayout">
<div><img src="images/${s.img}" alt="${esc(s.name)}" style="border-radius:20px;height:420px;width:100%;object-fit:cover">
<h2 style="margin-top:28px">What's included</h2><div class="grid g2">${s.inc.map(i=>`<div class="card"><div class="pad"><span class="tick">✓</span> ${i}</div></div>`).join("")}</div>
<h2 style="margin-top:28px">How it works</h2><p>Book a slot online or by phone, drop the car (or use pickup within 5 km), and follow the photo report we send at handover. Most ${s.cat.toLowerCase()} jobs finish the same day; ceramic and PPF stay overnight for curing.</p>
<p>${stars(s.rating)} <b>${s.rating.toFixed(1)}</b> average across ${s.jobs.toLocaleString()} completed jobs.</p></div>
<aside class="summary"><span class="chip">${s.cat}</span><h3 style="margin-top:10px">${s.name}</h3>
${SIZES.map(z=>`<div class="line"><span>${z.name}</span><b>${tk(Math.round(s.price*z.mult/50)*50)}</b></div>`).join("")}
<div class="line"><span>Duration</span><b>${s.dur>=60?(s.dur/60)+" hours":s.dur+" minutes"}</b></div>
<a class="btn" href="booking.html?service=${s.id}" style="width:100%;justify-content:center;margin-top:16px">Book this service</a>
<a class="btn ghost" href="tel:+8801712345678" style="width:100%;justify-content:center;margin-top:10px">📞 Ask about this service</a></aside>
</div>
<h2 style="margin-top:44px">Pairs well with</h2><div class="grid g4">${rel.map(svcCard).join("")}</div>
</div></section>${footer()}`};

Pages.packages=()=>`${header("packages.html")}${pageHead("Packages & pricing","Six packages, three vehicle sizes, zero surprises. Pick your size to see exact prices, then book with add-ons and a live total.")}
<section><div class="wrap">
<div class="tabs" id="sizeTabs">${SIZES.map((z,i)=>`<button class="tab ${i===0?"on":""}" data-size="${z.id}">${z.name}</button>`).join("")}</div>
<p class="small mut" id="sizeEx"></p>
<div class="grid g3" id="pkgGrid"></div>
<h2 style="margin-top:48px">Compare packages</h2><div style="overflow-x:auto"><table><tr><th>Feature</th>${PACKAGES.map(p=>`<th>${p.name}</th>`).join("")}</tr>
${["Foam wash & dry","Interior vacuum","Spray wax / sealant","Clay bar","Machine polish","Seat extraction","Ceramic coating","Pickup & drop"].map((f,i)=>{
 const has=[["✓","✓","✓","✓","✓","✓"],["—","✓","✓","✓","✓","✓"],["—","✓","✓","✓","—","✓"],["—","—","✓","✓","✓","—"],
 ["—","—","—","✓","✓","—"],["—","—","Front pair","✓","—","—"],["—","—","—","—","✓","—"],["Add-on","Add-on","Add-on","Add-on","Add-on","Add-on"]][i];
 return `<tr><td>${f}</td>${has.map(h=>`<td class="${h==="✓"?"tick":"dash"}">${h}</td>`).join("")}</tr>`}).join("")}
</table></div>
<h2 style="margin-top:44px">Popular add-ons</h2><div class="grid g4">${ADDONS.map(a=>`<div class="card"><div class="pad spread"><span>${a.name}</span><b>${tk(a.price)}</b></div></div>`).join("")}</div>
</div></section>${footer()}`;
Pages._packages=()=>{let size="sedan";const render=()=>{const z=SIZES.find(x=>x.id===size);
 $("#sizeEx").textContent="Examples: "+z.ex;
 $("#pkgGrid").innerHTML=PACKAGES.map(p=>`<article class="card"><div class="shinebar"></div><div class="pad">
 <span class="chip">${p.tag}</span><span class="small mut"> ⏱ ${p.dur>=60?(p.dur/60)+" hrs":p.dur+" min"}</span>
 <h3 style="margin-top:10px">${p.name}</h3><div class="price">${tk(p.prices[size])}<small> / ${z.name}</small></div>
 <ul>${p.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
 <a class="btn" href="booking.html?package=${p.id}&size=${size}">Book ${p.name}</a></div></article>`).join("")};
 $$("#sizeTabs .tab").forEach(t=>t.onclick=()=>{$$("#sizeTabs .tab").forEach(x=>x.classList.remove("on"));t.classList.add("on");size=t.dataset.size;render()});
 render()};

Pages.gallery=()=>`${header("gallery.html")}${pageHead("Before / after gallery","Real jobs from our Gulshan bay. Toggle any photo to see the before, filter by service, and tap to enlarge.")}
<section><div class="wrap">
<div class="toolbar"><input id="gq" type="search" placeholder="Search by car or area… e.g. Harrier, Uttara">
<select id="gsort"><option value="new">Latest first</option><option value="az">Title A–Z</option></select></div>
<div class="tabs" id="gTabs">${["All",...new Set(GALLERY.map(g=>g.cat))].map((c,i)=>`<button class="tab ${i===0?"on":""}" data-cat="${c==="All"?"":c}">${c}</button>`).join("")}</div>
<div class="grid g3" id="galGrid"></div><div class="empty" id="galEmpty" style="display:none">No jobs match that filter yet.</div>
</div></section>
<div class="modal" id="lightbox"><div class="box"><img id="lbImg" alt=""><div class="pad" style="padding:20px">
<div class="spread"><h3 id="lbTitle"></h3><button class="iconbtn" id="lbClose">✕</button></div>
<p id="lbNote"></p><a class="btn" href="booking.html">Book a similar job</a></div></div></div>${footer()}`;
Pages._gallery=()=>{let cat="";const render=()=>{const q=$("#gq").value.toLowerCase();
 let list=GALLERY.filter(g=>(!cat||g.cat===cat)&&(g.title+" "+g.car+" "+g.area).toLowerCase().includes(q));
 if($("#gsort").value==="az")list=[...list].sort((a,b)=>a.title.localeCompare(b.title));
 $("#galGrid").innerHTML=list.map(g=>`<article class="card"><div class="ba" data-ba><img src="images/${g.img}" alt="${esc(g.title)}" data-lb="${g.id}" style="cursor:zoom-in"><span class="tag">AFTER</span></div>
 <div class="pad"><span class="chip">${g.cat}</span> <span class="small mut">${g.car} · ${g.area}</span>
 <h3 style="margin-top:8px">${g.title}</h3><p class="small">${g.note}</p>
 <button class="btn sm ghost" data-batoggle>See before</button></div></article>`).join("");
 $("#galEmpty").style.display=list.length?"none":"block";bindBA();
 $$("[data-lb]").forEach(im=>im.onclick=()=>{const g=GALLERY.find(x=>x.id===im.dataset.lb);
   $("#lbImg").src="images/"+g.img;$("#lbTitle").textContent=g.title;$("#lbNote").textContent=g.note+" ("+g.car+", "+g.area+")";
   $("#lightbox").classList.add("open")})};
 ["gq","gsort"].forEach(id=>$("#"+id).addEventListener("input",render));
 $$("#gTabs .tab").forEach(t=>t.onclick=()=>{$$("#gTabs .tab").forEach(x=>x.classList.remove("on"));t.classList.add("on");cat=t.dataset.cat;render()});
 $("#lbClose").onclick=()=>$("#lightbox").classList.remove("open");
 $("#lightbox").addEventListener("click",e=>{if(e.target.id==="lightbox")e.target.classList.remove("open")});
 render()};
function bindBA(){$$("[data-batoggle]").forEach(b=>b.onclick=()=>{const ba=b.closest(".card").querySelector("[data-ba]");
 const before=ba.classList.toggle("before");ba.querySelector(".tag").textContent=before?"BEFORE":"AFTER";
 b.textContent=before?"See after":"See before"})}

Pages.coating=()=>`${header("coating.html")}${pageHead("Ceramic coating & PPF","Long-term paint protection, done properly: correction first, coating second, warranty in writing.")}
<section><div class="wrap"><div class="grid g2" style="align-items:center">
<img src="images/coating.jpg" alt="Glossy coated car paint" style="border-radius:20px;height:420px;width:100%;object-fit:cover">
<div><div class="eyebrow">Ceramic Shield</div><h2>Three years of gloss, one overnight stay</h2>
<p>We correct the paint under inspection lights, panel-wipe, then lay two 9H ceramic layers cured with infrared lamps. Dust rinses off, rain sheets away, and washing takes half the time.</p>
<div class="grid g3" style="gap:12px">${SIZES.map(z=>`<div class="card"><div class="pad"><span class="small mut">${z.name}</span><div class="price">${tk(PACKAGES[4].prices[z.id])}</div></div></div>`).join("")}</div>
<div class="row" style="margin-top:18px"><a class="btn" href="booking.html?package=ceramic-pkg">Book ceramic</a>
<a class="btn ghost" href="service.html?id=ceramic">Full details</a></div></div></div>
<h2 style="margin-top:52px">The process</h2><div class="grid g4">
${[["1 · Wash & decontaminate","Foam bath, iron remover and clay pull every bonded contaminant from the paint."],
["2 · Paint correction","Machine polishing removes swirls and oxidation; paint depth is measured panel by panel."],
["3 · Coat & cure","Two ceramic layers applied in a dust-controlled bay and cured under IR lamps overnight."],
["4 · Maintain","First maintenance wash free at 30 days; yearly topper keeps the warranty and the beading."]]
.map(s=>`<article class="card"><div class="shinebar"></div><div class="pad"><h3>${s[0]}</h3><p class="small">${s[1]}</p></div></article>`).join("")}</div>
<div class="grid g2" style="margin-top:44px;align-items:center">
<div><div class="eyebrow">Paint Protection Film</div><h2>PPF: armour for stone-chip zones</h2>
<p>Self-healing urethane film on bonnet, bumper, fenders and mirrors. Scratches vanish with warm water; chips never reach paint. Front kit from ${tk(42000)} with a 5-year film warranty — full-body wraps quoted after inspection.</p>
<a class="btn" href="booking.html?service=ppf">Book PPF inspection</a></div>
<img src="images/svc-ppf.jpg" alt="Polishing a glossy panel before film" style="border-radius:20px;height:340px;width:100%;object-fit:cover"></div>
<h2 style="margin-top:48px">Ceramic care, answered</h2>
<div class="grid g2">${[["How do I wash a coated car?","pH-neutral shampoo, two buckets, microfiber mitt. Avoid automatic brush washes and harsh detergents; a spray topper every few months refreshes the slickness."],
["When can I drive after coating?","Next morning. Keep it dry for 24 hours and avoid washing for 7 days while the coating fully hardens."],
["Does ceramic stop scratches?","It resists light wash marring and chemical etching, but not keys, stones or careless parking. PPF is the answer for physical impact."],
["What does the warranty cover?","Loss of hydrophobic performance and gloss within 3 years, provided yearly maintenance is done with us — first check is free."]]
.map(f=>`<article class="card"><div class="pad"><h3>${f[0]}</h3><p class="small">${f[1]}</p></div></article>`).join("")}</div>
</div></section>${footer()}`;

Pages.booking=()=>`${header("booking.html")}${pageHead("Book your slot","Vehicle, package, time — with a live price as you go. Pay at the studio by cash, bKash, Nagad or card.")}
<section><div class="wrap"><div class="steps" id="bkSteps"></div>
<div class="grid" style="grid-template-columns:1.6fr 1fr;align-items:start" id="bkLayout">
<div id="bkBody"></div><aside class="summary" id="bkSummary"></aside></div></div></section>${footer()}`;
Pages._booking=()=>{
 const bk={step:1,size:qparam("size")||"sedan",type:qparam("service")?"service":"package",
  pkg:qparam("package")||"shine",svc:qparam("service")||"foam-wash",addons:new Set(),
  condition:"Regular city dust",date:todayPlus(1),slot:"",name:user()?.name||"",phone:"",plate:"",area:"Gulshan",notes:""};
 const price=()=>{let base=bk.type==="package"?PACKAGES.find(p=>p.id===bk.pkg).prices[bk.size]
   :Math.round(SERVICES.find(s=>s.id===bk.svc).price*SIZES.find(z=>z.id===bk.size).mult/50)*50;
  let add=[...bk.addons].reduce((a,id)=>a+ADDONS.find(x=>x.id===id).price,0);return{base,add,total:base+add}};
 const itemName=()=>bk.type==="package"?PACKAGES.find(p=>p.id===bk.pkg).name+" package":SERVICES.find(s=>s.id===bk.svc).name;
 function summary(){const p=price();$("#bkSummary").innerHTML=`<h3>Your booking</h3>
  <div class="line"><span>Vehicle</span><b>${SIZES.find(z=>z.id===bk.size).name}</b></div>
  <div class="line"><span>${itemName()}</span><b>${tk(p.base)}</b></div>
  ${[...bk.addons].map(id=>{const a=ADDONS.find(x=>x.id===id);return `<div class="line"><span>+ ${a.name}</span><b>${tk(a.price)}</b></div>`}).join("")}
  <div class="line"><span>Date</span><b>${fmtDate(bk.date)}${bk.slot?" · "+bk.slot:""}</b></div>
  <div class="line" style="font-size:1.15rem"><span>Total (pay at studio)</span><b style="color:var(--cy)">${tk(p.total)}</b></div>
  <p class="small mut">Free reschedule up to 2 hours before your slot. Rain? Covered bays, we run as normal.</p>`}
 function steps(){$("#bkSteps").innerHTML=["Vehicle","Package & add-ons","Date & time","Your details","Confirmed"]
  .map((s,i)=>`<div class="step ${bk.step===i+1?"on":bk.step>i+1?"done":""}">${i+1}. ${s}</div>`).join("")}
 function render(){steps();summary();const b=$("#bkBody");
  if(bk.step===1){b.innerHTML=`<h2>What are we washing?</h2><div class="grid g3">
   ${SIZES.map(z=>`<button class="opt ${bk.size===z.id?"on":""}" data-size="${z.id}"><h3>${z.name}</h3><p class="small">${z.ex}</p></button>`).join("")}</div>
   <label>Vehicle condition</label><div class="tabs" id="condTabs">
   ${["Regular city dust","Monsoon mud","Long-trip grime","Show / event prep"].map(c=>`<button class="tab ${bk.condition===c?"on":""}" data-cond="${c}">${c}</button>`).join("")}</div>
   <label>Number plate (optional)</label><input id="plate" value="${esc(bk.plate)}" placeholder="e.g. Dhaka Metro-GA 12-3456">
   <div class="row" style="margin-top:22px"><button class="btn" id="next">Choose package →</button></div>`;
   $$("[data-size]").forEach(x=>x.onclick=()=>{bk.size=x.dataset.size;render()});
   $$("#condTabs .tab").forEach(x=>x.onclick=()=>{bk.condition=x.dataset.cond;render()});
   $("#next").onclick=()=>{bk.plate=$("#plate").value.trim();bk.step=2;render()}}
  else if(bk.step===2){b.innerHTML=`<h2>Package or single service?</h2>
   <div class="tabs"><button class="tab ${bk.type==="package"?"on":""}" data-type="package">Packages</button>
   <button class="tab ${bk.type==="service"?"on":""}" data-type="service">Single services</button></div>
   <div class="grid g2">${bk.type==="package"
     ?PACKAGES.map(p=>`<button class="opt ${bk.pkg===p.id?"on":""}" data-pkg="${p.id}"><span class="chip">${p.tag}</span>
       <h3 style="margin-top:8px">${p.name}</h3><div class="price">${tk(p.prices[bk.size])}</div>
       <p class="small">${p.feats.slice(0,3).join(" · ")}</p></button>`).join("")
     :SERVICES.map(s=>`<button class="opt ${bk.svc===s.id?"on":""}" data-svc="${s.id}"><span class="chip">${s.cat}</span>
       <h3 style="margin-top:8px">${s.name}</h3><div class="price">${tk(Math.round(s.price*SIZES.find(z=>z.id===bk.size).mult/50)*50)}</div>
       <p class="small">⏱ ${s.dur>=60?(s.dur/60)+" hrs":s.dur+" min"}</p></button>`).join("")}</div>
   <h3 style="margin-top:26px">Add-ons</h3><div class="grid g2">
   ${ADDONS.map(a=>`<button class="opt ${bk.addons.has(a.id)?"on":""}" data-addon="${a.id}">
     <span class="spread"><span>${bk.addons.has(a.id)?"✓ ":""}${a.name}</span><b>${tk(a.price)}</b></span></button>`).join("")}</div>
   <div class="row" style="margin-top:22px"><button class="btn ghost" id="back">← Vehicle</button>
   <button class="btn" id="next">Pick date &amp; time →</button></div>`;
   $$("[data-type]").forEach(x=>x.onclick=()=>{bk.type=x.dataset.type;render()});
   $$("[data-pkg]").forEach(x=>x.onclick=()=>{bk.pkg=x.dataset.pkg;render()});
   $$("[data-svc]").forEach(x=>x.onclick=()=>{bk.svc=x.dataset.svc;render()});
   $$("[data-addon]").forEach(x=>x.onclick=()=>{bk.addons.has(x.dataset.addon)?bk.addons.delete(x.dataset.addon):bk.addons.add(x.dataset.addon);render()});
   $("#back").onclick=()=>{bk.step=1;render()};$("#next").onclick=()=>{bk.step=3;render()}}
  else if(bk.step===3){const taken=store.get("bookings",[]).filter(x=>x.date===bk.date&&x.status!=="Cancelled").map(x=>x.slot);
   b.innerHTML=`<h2>Pick a date &amp; time</h2><label>Date</label>
   <input type="date" id="bkDate" value="${bk.date}" min="${todayPlus(0)}" max="${todayPlus(30)}">
   <label>Available slots ${bk.date===todayPlus(0)?"(today)":""}</label><div class="slotgrid">
   ${SLOTS.map(s=>{const past=bk.date===todayPlus(0)&&s<=new Date().toTimeString().slice(0,5);
     const full=taken.includes(s);return `<button class="slot ${bk.slot===s?"on":""}" data-slot="${s}" ${past||full?"disabled":""}>${s}${full?" · full":""}</button>`}).join("")}</div>
   <div class="err" id="slotErr"></div>
   <div class="row" style="margin-top:16px"><button class="btn ghost" id="back">← Package</button>
   <button class="btn" id="next">Your details →</button></div>`;
   $("#bkDate").onchange=e=>{bk.date=e.target.value;bk.slot="";render()};
   $$("[data-slot]").forEach(x=>x.onclick=()=>{bk.slot=x.dataset.slot;render()});
   $("#back").onclick=()=>{bk.step=2;render()};
   $("#next").onclick=()=>{if(!bk.slot){$("#slotErr").textContent="Please choose a time slot to continue.";return}bk.step=4;render()}}
  else if(bk.step===4){b.innerHTML=`<h2>Almost there</h2>
   <label>Your name *</label><input id="bkName" value="${esc(bk.name)}" placeholder="Full name">
   <label>Mobile number *</label><input id="bkPhone" value="${esc(bk.phone)}" placeholder="01XXXXXXXXX">
   <label>Your area</label><select id="bkArea">${AREAS.map(a=>`<option ${a===bk.area?"selected":""}>${a}</option>`).join("")}</select>
   <label>Notes for the detailer</label><textarea id="bkNotes" rows="3" placeholder="Scratches, stains, child seat, anything we should know…">${esc(bk.notes)}</textarea>
   <div class="err" id="bkErr"></div>
   <div class="row" style="margin-top:14px"><button class="btn ghost" id="back">← Date &amp; time</button>
   <button class="btn" id="confirm">Confirm booking · ${tk(price().total)}</button></div>`;
   $("#back").onclick=()=>{bk.step=3;render()};
   $("#confirm").onclick=()=>{bk.name=$("#bkName").value.trim();bk.phone=$("#bkPhone").value.trim();
    bk.area=$("#bkArea").value;bk.notes=$("#bkNotes").value.trim();
    if(bk.name.length<3){$("#bkErr").textContent="Please enter your name.";return}
    if(!/^01[3-9]\d{8}$/.test(bk.phone.replace(/[\s-]/g,""))){$("#bkErr").textContent="Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).";return}
    const ref=uid("SA");const bookings=store.get("bookings",[]);
    bookings.push({ref,item:itemName(),size:bk.size,addons:[...bk.addons],condition:bk.condition,
     date:bk.date,slot:bk.slot,name:bk.name,phone:bk.phone,plate:bk.plate,area:bk.area,notes:bk.notes,
     total:price().total,status:"Confirmed",email:user()?.email||"",created:new Date().toISOString()});
    store.set("bookings",bookings);bk.ref=ref;bk.step=5;render();toast("Booking confirmed — see you soon!")}}
  else{b.innerHTML=`<div class="card"><div class="pad" style="text-align:center;padding:38px">
   <div style="font-size:3rem">✦</div><h2>Booking confirmed!</h2>
   <p>Reference <b style="color:var(--cy)">${bk.ref}</b><br>${itemName()} · ${SIZES.find(z=>z.id===bk.size).name}<br>
   ${fmtDate(bk.date)} at ${bk.slot} · ${tk(price().total)} payable at the studio</p>
   <p class="small">We've noted your number ${esc(bk.phone)} — a reminder SMS arrives the evening before.
   ${user()?"Manage or reschedule anytime from your garage.":"Create an account to manage this booking online."}</p>
   <div class="row" style="justify-content:center"><a class="btn" href="dashboard.html">Go to my garage</a>
   <a class="btn ghost" href="index.html">Back home</a></div></div></div>`}
 }
 render()};

Pages.shop=()=>`${header("shop.html")}${pageHead("Car-care shop","The same chemistry our detailers use, bottled for your driveway. Free Dhaka delivery over ৳1,500.")}
<section><div class="wrap">
<div class="toolbar"><input id="pq" type="search" placeholder="Search products… e.g. wax, microfiber, leather">
<select id="pcat"><option value="">All categories</option>${[...new Set(PRODUCTS.map(p=>p.cat))].map(c=>`<option>${c}</option>`).join("")}</select>
<select id="psort"><option value="pop">Best rated</option><option value="low">Price: low to high</option>
<option value="high">Price: high to low</option><option value="save">Biggest saving</option></select></div>
<div class="grid g4" id="prodGrid"></div><div class="empty" id="prodEmpty" style="display:none">Nothing matches — try a shorter search.</div>
<div class="card" style="margin-top:28px"><div class="pad spread"><div><h3>Codes that work right now</h3>
<p class="small"><b>SHINE10</b> 10% off · <b>FIRSTWASH</b> 15% off · <b>MONSOON20</b> 20% off — apply at checkout.</p></div>
<button class="btn" id="openCartBtn">View cart</button></div></div>
</div></section>${footer()}`;
Pages._shop=()=>{const render=()=>{const q=$("#pq").value.toLowerCase(),cat=$("#pcat").value,sort=$("#psort").value;
 let list=PRODUCTS.filter(p=>(!cat||p.cat===cat)&&(p.name+" "+p.desc+" "+p.cat).toLowerCase().includes(q));
 list.sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="save"?(b.old-b.price)-(a.old-a.price):b.rating-a.rating);
 $("#prodGrid").innerHTML=list.map(prodCard).join("");$("#prodEmpty").style.display=list.length?"none":"block";bindCommon()};
 ["pq","pcat","psort"].forEach(id=>$("#"+id).addEventListener("input",render));
 $("#openCartBtn").onclick=openCart;render()};

Pages.checkout=()=>`${header("shop.html")}${pageHead("Checkout","Delivery inside Dhaka in 24–48 hours. Pay by bKash, Nagad, card or cash on delivery.")}
<section><div class="wrap"><div class="grid" style="grid-template-columns:1.5fr 1fr;align-items:start" id="coLayout">
<div id="coBody"></div><aside class="summary" id="coSummary"></aside></div></div></section>${footer()}`;
Pages._checkout=()=>{let promo=store.get("promo","");
 const render=()=>{const t=cartTotals(promo);
  if(!t.items.length){$("#coBody").innerHTML=`<div class="empty">🛒<h2>Your cart is empty</h2>
   <p>Add some shine from the shop first.</p><a class="btn" href="shop.html">Browse shop</a></div>`;
   $("#coSummary").innerHTML="";return}
  $("#coBody").innerHTML=`<h2>Delivery details</h2>
  <label>Full name *</label><input id="coName" value="${esc(user()?.name||"")}" placeholder="Your name">
  <label>Mobile *</label><input id="coPhone" placeholder="01XXXXXXXXX">
  <label>Address *</label><textarea id="coAddr" rows="2" placeholder="House, road, area, Dhaka"></textarea>
  <label>Area</label><select id="coArea">${AREAS.map(a=>`<option>${a}</option>`).join("")}</select>
  <h3 style="margin-top:24px">Payment method</h3><div class="grid g2" id="payGrid">
  ${[["bkash","bKash","Send money, then enter TrxID"],["nagad","Nagad","Send money, then enter TrxID"],
     ["card","Card","Visa / Mastercard / Amex"],["cod","Cash on delivery","Pay the rider"]]
    .map((m,i)=>`<button class="opt ${i===0?"on":""}" data-pay="${m[0]}"><h3>${m[1]}</h3><p class="small">${m[2]}</p></button>`).join("")}</div>
  <div id="payExtra" style="margin-top:14px"></div><div class="err" id="coErr"></div>
  <button class="btn" id="placeOrder" style="margin-top:16px">Place order · ${tk(t.total)}</button>`;
  $("#coSummary").innerHTML=`<h3>Order summary</h3>
  ${t.items.map(i=>`<div class="line"><span>${i.name} × ${i.qty}</span><b>${tk(i.price*i.qty)}</b></div>`).join("")}
  <div class="line"><span>Subtotal</span><b>${tk(t.sub)}</b></div>
  ${t.disc?`<div class="line"><span>Promo ${promo}</span><b style="color:var(--good)">−${tk(t.disc)}</b></div>`:""}
  <div class="line"><span>Delivery</span><b>${t.delivery?tk(t.delivery):"FREE"}</b></div>
  <div class="line" style="font-size:1.15rem"><span>Total</span><b style="color:var(--cy)">${tk(t.total)}</b></div>
  <label>Promo code</label><div class="row"><input id="promoIn" value="${esc(promo)}" placeholder="SHINE10" style="flex:1">
  <button class="btn sm" id="applyPromo">Apply</button></div><div class="err" id="promoErr"></div>`;
  let pay="bkash";const payExtra=()=>{$("#payExtra").innerHTML=
    pay==="bkash"||pay==="nagad"?`<div class="card"><div class="pad"><p class="small">Send <b>${tk(t.total)}</b> to our ${pay==="bkash"?"bKash":"Nagad"} merchant number <b>01712-345678</b>, then enter the transaction ID:</p>
     <input id="trx" placeholder="TrxID e.g. 9HX7K2LMNP"></div></div>`
    :pay==="card"?`<div class="card"><div class="pad"><label>Card number</label><input id="ccNum" inputmode="numeric" placeholder="4242 4242 4242 4242">
     <div class="grid g2"><div><label>Expiry</label><input id="ccExp" placeholder="MM/YY"></div>
     <div><label>CVC</label><input id="ccCvc" inputmode="numeric" placeholder="123"></div></div></div></div>`
    :`<p class="small mut">Keep ${tk(t.total)} ready — our rider carries change for ৳1,000 notes.</p>`};
  payExtra();
  $$("#payGrid .opt").forEach(x=>x.onclick=()=>{$$("#payGrid .opt").forEach(y=>y.classList.remove("on"));x.classList.add("on");pay=x.dataset.pay;payExtra()});
  $("#applyPromo").onclick=()=>{const code=$("#promoIn").value.trim().toUpperCase();
   if(PROMOS[code]){promo=code;store.set("promo",code);toast(`Promo applied: ${PROMOS[code].label}`);render()}
   else $("#promoErr").textContent="That code isn't valid. Try SHINE10."};
  $("#placeOrder").onclick=()=>{const name=$("#coName").value.trim(),phone=$("#coPhone").value.trim(),addr=$("#coAddr").value.trim();
   const err=m=>$("#coErr").textContent=m;
   if(name.length<3)return err("Please enter your full name.");
   if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err("Please enter a valid mobile number (01XXXXXXXXX).");
   if(addr.length<10)return err("Please enter a fuller delivery address.");
   if((pay==="bkash"||pay==="nagad")&&($("#trx").value.trim().length<6))return err("Please enter the transaction ID from your payment.");
   if(pay==="card"){const num=$("#ccNum").value.replace(/\s/g,"");
     if(!/^\d{15,16}$/.test(num))return err("Please enter a valid 15–16 digit card number.");
     if(!/^\d{2}\/\d{2}$/.test($("#ccExp").value.trim()))return err("Expiry must look like MM/YY.");
     if(!/^\d{3,4}$/.test($("#ccCvc").value.trim()))return err("CVC must be 3–4 digits.")}
   const ref=uid("ORD");const orders=store.get("orders",[]);
   orders.push({ref,items:t.items.map(i=>({name:i.name,qty:i.qty,price:i.price})),sub:t.sub,disc:t.disc,
    delivery:t.delivery,total:t.total,promo,pay,name,phone,addr,area:$("#coArea").value,
    status:pay==="cod"?"Placed — pay on delivery":"Paid — preparing",email:user()?.email||"",created:new Date().toISOString()});
   store.set("orders",orders);store.set("cart",[]);store.set("promo","");
   $("#coBody").innerHTML=`<div class="card"><div class="pad" style="text-align:center;padding:38px">
    <div style="font-size:3rem">✦</div><h2>Order placed!</h2>
    <p>Order reference <b style="color:var(--cy)">${ref}</b> · ${tk(t.total)} via ${pay.toUpperCase()}<br>
    Delivery to ${esc(addr)} within 24–48 hours. We'll SMS ${esc(phone)} when the rider leaves.</p>
    <div class="row" style="justify-content:center"><a class="btn" href="dashboard.html">Track in my garage</a>
    <a class="btn ghost" href="shop.html">Keep shopping</a></div></div></div>`;
   $("#coSummary").innerHTML="";toast("Order confirmed. Thank you!")}};
 render()};

Pages.plans=()=>`${header("plans.html")}${pageHead("Membership plans","A clean car every week without thinking about it. Pause or cancel anytime from your garage.")}
<section><div class="wrap"><div style="text-align:center"><div class="switch" id="billSwitch">
<button class="on" data-bill="monthly">Monthly</button><button data-bill="yearly">Yearly · save 17%</button></div></div>
<div class="grid g3" id="planGrid" style="margin-top:26px"></div>
<div class="card" style="margin-top:36px"><div class="pad"><h2>Savings calculator</h2>
<p>How many washes a month does your car really need?</p>
<label>Washes per month: <b id="washN">4</b></label>
<input type="range" id="washRange" min="1" max="12" value="4">
<label>Usual package</label><select id="calcPkg">${PACKAGES.slice(0,3).map(p=>`<option value="${p.id}">${p.name} — ${tk(p.prices.sedan)} (sedan)</option>`).join("")}</select>
<div id="calcOut" style="margin-top:16px"></div></div></div>
</div></section>${footer()}`;
Pages._plans=()=>{let bill="monthly";
 const render=()=>{$("#planGrid").innerHTML=PLANS.map((p,i)=>{const price=bill==="monthly"?p.monthly:p.monthly*10;
  return `<article class="card">${i===1?`<div class="shinebar"></div>`:""}<div class="pad">
  ${i===1?`<span class="chip">Most popular</span>`:""}<h3 style="margin-top:8px">${p.name}</h3><p class="small">${p.desc}</p>
  <div class="price">${tk(price)}<small> / ${bill==="monthly"?"month":"year"}</small></div>
  ${bill==="yearly"?`<p class="small" style="color:var(--good)">You save ${tk(p.monthly*2)} a year</p>`:""}
  <ul>${p.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
  <button class="btn" data-plan="${p.id}">Join ${p.name}</button></div></article>`}).join("");
  $$("[data-plan]").forEach(b=>b.onclick=()=>{const p=PLANS.find(x=>x.id===b.dataset.plan);
   if(!user()){toast("Log in or create an account to join a plan");setTimeout(()=>location.href="signup.html",700);return}
   store.set("plan",{id:p.id,name:p.name,bill,price:bill==="monthly"?p.monthly:p.monthly*10,
    since:new Date().toISOString(),renews:todayPlus(bill==="monthly"?30:365),email:user().email});
   toast(`${p.name} membership active — welcome to the club!`);setTimeout(()=>location.href="dashboard.html",800)})};
 $$("#billSwitch button").forEach(b=>b.onclick=()=>{$$("#billSwitch button").forEach(x=>x.classList.remove("on"));
  b.classList.add("on");bill=b.dataset.bill;render()});
 const calc=()=>{const n=+$("#washRange").value;$("#washN").textContent=n;
  const pkg=PACKAGES.find(p=>p.id===$("#calcPkg").value);const payg=n*pkg.prices.sedan;
  const best=PLANS.map(p=>({...p,save:payg-p.monthly})).sort((a,b)=>b.save-a.save)[0];
  $("#calcOut").innerHTML=`<p>Pay-as-you-go: <b>${tk(payg)}/month</b>. `+
   (best.save>0?`On <b>${best.name}</b> (${tk(best.monthly)}/month) you save about <b style="color:var(--good)">${tk(best.save)}/month</b> — ${tk(best.save*12)} a year.`
   :`At ${n} wash${n>1?"es":""} a month, pay-as-you-go is still cheaper. Membership starts winning around 3 washes a month.`)+`</p>`};
 $("#washRange").addEventListener("input",calc);$("#calcPkg").addEventListener("change",calc);
 render();calc()};

Pages.areas=()=>`${header("areas.html")}${pageHead("Service areas","Studio in Gulshan-1, pickup & drop across Dhaka, and mobile detailing in selected zones.")}
<section><div class="wrap"><div class="grid g2" style="align-items:start">
<div><img src="images/area.jpg" alt="Dhaka traffic in the rain" style="border-radius:20px;height:300px;width:100%;object-fit:cover">
<h2 style="margin-top:24px">Check your area</h2>
<div class="toolbar"><input id="areaQ" type="search" placeholder="Type your area… e.g. Mirpur, Wari">
<button class="btn" id="areaBtn">Check</button></div><div id="areaOut"></div>
<h3 style="margin-top:26px">Not covered yet?</h3><p class="small">Join the waitlist — we open new mobile-detailing zones by demand.</p>
<form id="waitForm"><label>Area</label><input id="waitArea" placeholder="Your area in Dhaka">
<label>Mobile</label><input id="waitPhone" placeholder="01XXXXXXXXX"><div class="err" id="waitErr"></div>
<button class="btn" style="margin-top:10px">Join waitlist</button></form></div>
<div><h2>Covered areas</h2><div class="grid g2" style="gap:12px">
${AREAS.map((a,i)=>`<div class="card"><div class="pad"><b>${a}</b><div class="small mut">${i<4?"Studio zone · pickup free for members":i<12?"Pickup & drop · ৳500":"Mobile detailing · by appointment"}</div></div></div>`).join("")}
</div></div></div></div></section>${footer()}`;
Pages._areas=()=>{const check=()=>{const q=$("#areaQ").value.trim().toLowerCase();if(!q)return;
  const hit=AREAS.find(a=>a.toLowerCase().includes(q));
  $("#areaOut").innerHTML=hit?`<div class="card"><div class="pad"><span class="badge">Covered</span>
   <h3 style="margin-top:8px">${hit} — yes, we come to you</h3>
   <p class="small">Pickup &amp; drop ${AREAS.indexOf(hit)<4?"free for members, ৳500 otherwise":"৳500"}, or drive to the Gulshan studio.</p>
   <a class="btn sm" href="booking.html">Book a slot</a></div></div>`
  :`<div class="card"><div class="pad"><span class="badge amber">Not yet</span>
   <h3 style="margin-top:8px">We don't cover “${esc($("#areaQ").value.trim())}” yet</h3>
   <p class="small">Join the waitlist below and we'll SMS you when mobile detailing opens there. The Gulshan studio is open to everyone, of course.</p></div></div>`};
 $("#areaBtn").onclick=check;$("#areaQ").addEventListener("keydown",e=>{if(e.key==="Enter")check()});
 $("#waitForm").onsubmit=e=>{e.preventDefault();const area=$("#waitArea").value.trim(),phone=$("#waitPhone").value.trim();
  if(area.length<3){$("#waitErr").textContent="Please enter your area.";return}
  if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""))){$("#waitErr").textContent="Please enter a valid mobile number.";return}
  const w=store.get("waitlist",[]);w.push({area,phone,at:new Date().toISOString()});store.set("waitlist",w);
  $("#waitErr").textContent="";toast(`You're on the ${area} waitlist — we'll be in touch.`);e.target.reset()}};

Pages.blog=()=>`${header("blog.html")}${pageHead("The Shine Journal","Detailing guides, monsoon survival tips and honest product advice from our bay.")}
<section><div class="wrap"><div class="grid g2">${POSTS.map(p=>`<article class="card">
<img class="th" src="images/${p.img}" alt="${esc(p.title)}" style="height:240px"><div class="shinebar"></div><div class="pad">
<span class="chip">${p.cat}</span> <span class="small mut">${fmtDate(p.date)} · ${p.read} min read</span>
<h3 style="margin-top:10px"><a href="article.html?id=${p.id}">${p.title}</a></h3>
<p class="small">${p.body[0].slice(0,150)}…</p><a class="btn sm ghost" href="article.html?id=${p.id}">Read article</a>
</div></article>`).join("")}</div></div></section>${footer()}`;
Pages.article=()=>{const p=POSTS.find(x=>x.id===qparam("id"))||POSTS[0];
 const others=POSTS.filter(x=>x.id!==p.id);
 return `${header("blog.html")}${pageHead(p.title,`${p.cat} · ${fmtDate(p.date)} · ${p.read} minute read · by the ShineAuto team`)}
<section><div class="wrap" style="max-width:820px">
<img src="images/${p.img}" alt="${esc(p.title)}" style="border-radius:20px;height:400px;width:100%;object-fit:cover">
${p.body.map(par=>`<p style="font-size:1.06rem;color:var(--ink)">${par}</p>`).join("")}
<div class="card"><div class="pad spread"><div><h3>Want it done for you?</h3>
<p class="small">Book the studio and skip the driveway struggle.</p></div>
<a class="btn" href="booking.html">Book a slot</a></div></div>
<h2 style="margin-top:40px">More from the journal</h2><div class="grid g3">
${others.map(o=>`<article class="card"><img class="th" src="images/${o.img}" alt=""><div class="pad">
<span class="chip">${o.cat}</span><h3 style="margin-top:8px"><a href="article.html?id=${o.id}">${o.title}</a></h3></div></article>`).join("")}
</div></div></section>${footer()}`};

Pages.about=()=>`${header("about.html")}${pageHead("About ShineAuto Spa","Started in 2018 with two bays and a stubborn belief: Dhaka cars deserve better than a bucket and a rag.")}
<section><div class="wrap"><div class="grid g2" style="align-items:center">
<img src="images/about.jpg" alt="Detailer at work in the studio" style="border-radius:20px;height:420px;width:100%;object-fit:cover">
<div><div class="eyebrow">Our story</div><h2>From roadside wash to detailing studio</h2>
<p>Founder Ariful Islam trained in Kuala Lumpur, came home, and watched premium cars get swirled by careless washing across Dhaka. ShineAuto Spa opened in Gulshan-1 with covered bays, inspection lighting and one rule: treat every car like a collector's piece.</p>
<p>Eight years on we've detailed 38,400+ cars — daily-driver Axio taxis to weekend supercars — with the same two-bucket discipline, pH-neutral chemistry and photo report on every job.</p>
<div class="stats" style="margin-top:22px"><div><b style="color:var(--cy)">38,400+</b><span style="color:var(--mut)">cars detailed</span></div>
<div><b style="color:var(--cy)">14</b><span style="color:var(--mut)">trained detailers</span></div>
<div><b style="color:var(--cy)">6,200+</b><span style="color:var(--mut)">five-star reviews</span></div></div></div></div>
<h2 style="margin-top:52px">Meet the team</h2><div class="grid g4">
${TEAM.map(t=>`<article class="card"><img class="th" src="images/${t.img}" alt="${esc(t.name)}" style="height:230px">
<div class="pad"><h3>${t.name}</h3><span class="chip">${t.role}</span>
<p class="small" style="margin-top:10px">${t.bio}</p>
<div class="small mut">${t.years} years · ${stars(t.rating)} ${t.rating.toFixed(1)}</div></div></article>`).join("")}</div>
<h2 style="margin-top:48px">What drivers say</h2><div class="grid g3">
${REVIEWS.map(r=>`<article class="card"><div class="pad">${stars(r.stars)}<p>“${r.text}”</p>
<b>${r.name}</b> <span class="small mut">· ${r.area} · ${r.svc}</span></div></article>`).join("")}</div>
</div></section>${footer()}`;

Pages.contact=()=>`${header("contact.html")}${pageHead("Contact us","Call, WhatsApp, or drop by the studio — coffee is on us while your car shines.")}
<section><div class="wrap"><div class="grid g2" style="align-items:start">
<div class="grid" style="gap:16px">
<div class="card"><div class="pad"><h3>📍 Studio</h3><p>House 12, Road 5, Gulshan-1, Dhaka 1212<br>Open daily 8:00 am – 10:00 pm, including Fridays</p></div></div>
<div class="card"><div class="pad"><h3>📞 Call / WhatsApp</h3><p><a href="tel:+8801712345678" style="color:var(--cy);font-weight:800;font-size:1.2rem">+880 1712-345678</a><br>
<span class="small mut">Tap to call. WhatsApp replies within the hour, 8 am – 10 pm.</span></p></div></div>
<div class="card"><div class="pad"><h3>✉ Email</h3><p>hello@shineauto.example<br><span class="small mut">Fleet &amp; corporate accounts: fleet@shineauto.example</span></p></div></div>
</div>
<form class="card" id="contactForm"><div class="pad"><h2>Send a message</h2>
<label>Your name *</label><input id="ctName" placeholder="Full name">
<label>Mobile or email *</label><input id="ctReach" placeholder="01XXXXXXXXX or you@email.com">
<label>Topic</label><select id="ctTopic"><option>Booking help</option><option>Ceramic / PPF quote</option>
<option>Membership</option><option>Shop order</option><option>Fleet account</option><option>Other</option></select>
<label>Message *</label><textarea id="ctMsg" rows="4" placeholder="How can we help?"></textarea>
<div class="err" id="ctErr"></div><button class="btn" style="margin-top:10px">Send message</button></div></form>
</div></div></section>${footer()}`;
Pages._contact=()=>{$("#contactForm").onsubmit=e=>{e.preventDefault();
 const name=$("#ctName").value.trim(),reach=$("#ctReach").value.trim(),msg=$("#ctMsg").value.trim();
 if(name.length<3){$("#ctErr").textContent="Please enter your name.";return}
 if(!(/^01[3-9]\d{8}$/.test(reach.replace(/[\s-]/g,""))||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach))){
  $("#ctErr").textContent="Please enter a valid mobile number or email.";return}
 if(msg.length<10){$("#ctErr").textContent="Please write a little more so we can help properly.";return}
 const msgs=store.get("messages",[]);msgs.push({name,reach,topic:$("#ctTopic").value,msg,at:new Date().toISOString()});
 store.set("messages",msgs);$("#ctErr").textContent="";e.target.reset();
 toast("Message sent — we reply within one working hour.")}};

Pages.faq=()=>`${header("faq.html")}${pageHead("Frequently asked questions","Booking, rain, ceramic, pickup — everything Dhaka drivers ask us.")}
<section><div class="wrap" style="max-width:860px">
<div class="toolbar"><input id="faqQ" type="search" placeholder="Search questions… e.g. rain, ceramic, pickup"></div>
<div id="faqList"></div>
<div class="card" style="margin-top:22px"><div class="pad spread"><div><h3>Still curious?</h3>
<p class="small">Call us or send a message — a human answers.</p></div>
<div class="row"><a class="btn" href="tel:+8801712345678">📞 +880 1712-345678</a>
<a class="btn ghost" href="contact.html">Message us</a></div></div></div>
</div></section>${footer()}`;
Pages._faq=()=>{const render=()=>{const q=$("#faqQ").value.toLowerCase();
  const list=FAQS.filter(f=>(f.q+" "+f.a).toLowerCase().includes(q));
  $("#faqList").innerHTML=list.length?list.map(f=>`<div class="acc"><button class="q">${f.q}<span>＋</span></button>
   <div class="a">${f.a}</div></div>`).join(""):`<div class="empty">No matching question — try “rain” or “ceramic”.</div>`;
  $$("#faqList .acc .q").forEach(b=>b.onclick=()=>{const acc=b.parentElement;const open=acc.classList.toggle("open");
   b.querySelector("span").textContent=open?"−":"＋"})};
 $("#faqQ").addEventListener("input",render);render()};

Pages.login=()=>`${header("login.html")}<section><div class="wrap"><div class="formcard">
<div class="eyebrow">Welcome back</div><h1 style="font-size:2rem">Log in to your garage</h1>
<p class="small">Bookings, orders, membership and your vehicles — all in one place.</p>
<form id="loginForm"><label>Email</label><input id="liEmail" type="email" placeholder="you@email.com" autocomplete="email">
<label>Password</label><input id="liPw" type="password" placeholder="Your password" autocomplete="current-password">
<div class="err" id="liErr"></div><button class="btn" style="width:100%;justify-content:center;margin-top:8px">Log in</button></form>
<p class="small" style="text-align:center;margin-top:16px"><a href="forgot.html" style="color:var(--cy)">Forgot password?</a>
· New here? <a href="signup.html" style="color:var(--cy);font-weight:700">Create an account</a></p>
</div></div></section>${footer()}`;
Pages._login=()=>{$("#loginForm").onsubmit=async e=>{e.preventDefault();
 const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
 const acc=store.get("accounts",[]).find(a=>a.email===email);
 if(!acc){$("#liErr").textContent="No account with that email. Create one in a minute.";return}
 if(await hashPw(pw,acc.salt)!==acc.hash){$("#liErr").textContent="That password doesn't match. Try again or reset it.";return}
 store.set("session",{name:acc.name,email:acc.email});
 toast(`Welcome back, ${acc.name.split(" ")[0]}!`);setTimeout(()=>location.href="dashboard.html",600)}};

Pages.signup=()=>`${header("signup.html")}<section><div class="wrap"><div class="formcard">
<div class="eyebrow">Join ShineAuto</div><h1 style="font-size:2rem">Create your account</h1>
<p class="small">Faster booking, order tracking, membership savings and a garage for your cars.</p>
<form id="suForm"><label>Full name *</label><input id="suName" placeholder="Your name" autocomplete="name">
<label>Email *</label><input id="suEmail" type="email" placeholder="you@email.com" autocomplete="email">
<label>Mobile *</label><input id="suPhone" placeholder="01XXXXXXXXX" autocomplete="tel">
<label>Password *</label><input id="suPw" type="password" placeholder="At least 8 characters" autocomplete="new-password">
<label>Confirm password *</label><input id="suPw2" type="password" placeholder="Repeat password" autocomplete="new-password">
<div class="err" id="suErr"></div><button class="btn" style="width:100%;justify-content:center;margin-top:8px">Create account</button></form>
<p class="small" style="text-align:center;margin-top:16px">Already a member? <a href="login.html" style="color:var(--cy);font-weight:700">Log in</a></p>
</div></div></section>${footer()}`;
Pages._signup=()=>{$("#suForm").onsubmit=async e=>{e.preventDefault();
 const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
 phone=$("#suPhone").value.trim(),pw=$("#suPw").value,pw2=$("#suPw2").value;
 const err=m=>$("#suErr").textContent=m;
 if(name.length<3)return err("Please enter your full name.");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return err("Please enter a valid email address.");
 if(!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")))return err("Please enter a valid mobile number (01XXXXXXXXX).");
 if(pw.length<8)return err("Password needs at least 8 characters.");
 if(pw!==pw2)return err("Passwords don't match.");
 const accounts=store.get("accounts",[]);
 if(accounts.some(a=>a.email===email))return err("An account with this email already exists — log in instead.");
 const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);
 accounts.push({name,email,phone,salt,hash:await hashPw(pw,salt),created:new Date().toISOString()});
 store.set("accounts",accounts);store.set("session",{name,email});
 toast("Account created — welcome to ShineAuto Spa!");setTimeout(()=>location.href="dashboard.html",600)}};

Pages.forgot=()=>`${header("forgot.html")}<section><div class="wrap"><div class="formcard">
<div class="eyebrow">Password help</div><h1 style="font-size:2rem">Reset your password</h1>
<p class="small">Enter your account email and choose a new password. For your security we verify the account on this device.</p>
<form id="fpForm"><label>Email</label><input id="fpEmail" type="email" placeholder="you@email.com">
<label>Mobile on the account</label><input id="fpPhone" placeholder="01XXXXXXXXX">
<label>New password</label><input id="fpPw" type="password" placeholder="At least 8 characters">
<div class="err" id="fpErr"></div><button class="btn" style="width:100%;justify-content:center;margin-top:8px">Set new password</button></form>
<p class="small" style="text-align:center;margin-top:16px">Remembered it? <a href="login.html" style="color:var(--cy);font-weight:700">Log in</a></p>
</div></div></section>${footer()}`;
Pages._forgot=()=>{$("#fpForm").onsubmit=async e=>{e.preventDefault();
 const email=$("#fpEmail").value.trim().toLowerCase(),phone=$("#fpPhone").value.trim().replace(/[\s-]/g,""),pw=$("#fpPw").value;
 const accounts=store.get("accounts",[]);const acc=accounts.find(a=>a.email===email);
 if(!acc){$("#fpErr").textContent="No account with that email on this device.";return}
 if(acc.phone.replace(/[\s-]/g,"")!==phone){$("#fpErr").textContent="That mobile doesn't match the account.";return}
 if(pw.length<8){$("#fpErr").textContent="Password needs at least 8 characters.";return}
 acc.salt=Math.random().toString(36).slice(2)+Date.now().toString(36);
 acc.hash=await hashPw(pw,acc.salt);store.set("accounts",accounts);
 toast("Password updated — log in with your new password.");setTimeout(()=>location.href="login.html",700)}};

Pages.dashboard=()=>`${header("dashboard.html")}${pageHead("My Garage","Bookings, orders, membership, vehicles and favourites — everything ShineAuto, in one place.")}
<section><div class="wrap" id="dashBody"></div></section>${footer()}`;
Pages._dashboard=()=>{const u=user();const body=$("#dashBody");
 if(!u){body.innerHTML=`<div class="empty"><h2>Log in to see your garage</h2>
  <p>Your bookings and orders live here once you're signed in.</p>
  <div class="row" style="justify-content:center"><a class="btn" href="login.html">Log in</a>
  <a class="btn ghost" href="signup.html">Create account</a></div></div>`;return}
 const render=()=>{const bookings=store.get("bookings",[]),orders=store.get("orders",[]),
  vehicles=store.get("vehicles",[]),plan=store.get("plan",null),f=favs();
  const spent=bookings.filter(b=>b.status!=="Cancelled").reduce((a,b)=>a+b.total,0)+orders.reduce((a,o)=>a+o.total,0);
  body.innerHTML=`
  <div class="spread"><h2>Assalamu alaikum, ${esc(u.name.split(" ")[0])} 👋</h2>
  <div class="row"><button class="btn ghost sm" id="exportCsv">⬇ Export history (CSV)</button>
  <button class="btn dark sm" id="logout">Log out</button></div></div>
  <div class="grid g4" style="margin:18px 0">
   <div class="card"><div class="pad"><span class="small mut">Bookings</span><div class="price">${bookings.length}</div></div></div>
   <div class="card"><div class="pad"><span class="small mut">Shop orders</span><div class="price">${orders.length}</div></div></div>
   <div class="card"><div class="pad"><span class="small mut">Total with ShineAuto</span><div class="price">${tk(spent)}</div></div></div>
   <div class="card"><div class="pad"><span class="small mut">Membership</span><div class="price" style="font-size:1.05rem">${plan?esc(plan.name)+" · "+plan.bill:"None yet"}</div>
   ${plan?`<span class="small mut">Renews ${fmtDate(plan.renews)}</span>`:`<a href="plans.html" style="color:var(--cy);font-weight:700">Join &amp; save →</a>`}</div></div></div>
  ${plan?`<div class="card" style="margin-bottom:20px"><div class="pad spread"><div><h3>${esc(plan.name)} membership</h3>
   <p class="small">${tk(plan.price)} / ${plan.bill==="monthly"?"month":"year"} · member since ${fmtDate(plan.since.slice(0,10))} · renews ${fmtDate(plan.renews)}</p></div>
   <button class="btn ghost sm" id="cancelPlan">Cancel membership</button></div></div>`:""}
  <h2>My bookings</h2>
  ${bookings.length?`<div class="grid g2">${bookings.map((b,i)=>`<article class="card"><div class="pad">
   <div class="spread"><b>${esc(b.item)}</b><span class="badge ${b.status==="Cancelled"?"red":b.status==="Completed"?"":"amber"}">${b.status}</span></div>
   <p class="small">${b.ref} · ${SIZES.find(z=>z.id===b.size)?.name||b.size}${b.plate?" · "+esc(b.plate):""}<br>
   ${fmtDate(b.date)} at ${b.slot} · ${esc(b.area)} · <b>${tk(b.total)}</b>
   ${b.addons?.length?"<br>Add-ons: "+b.addons.map(id=>ADDONS.find(a=>a.id===id)?.name).filter(Boolean).join(", "):""}
   ${b.rating?"<br>Your rating: "+"★".repeat(b.rating):""}</p>
   ${b.status==="Confirmed"?`<div class="row"><button class="btn sm ghost" data-resched="${i}">Reschedule +1 day</button>
    <button class="btn sm dark" data-cancel="${i}">Cancel</button>
    <button class="btn sm" data-complete="${i}">Mark completed</button></div>`:""}
   ${b.status==="Completed"&&!b.rating?`<div class="row"><span class="small">Rate this job:</span>
    ${[1,2,3,4,5].map(n=>`<button class="iconbtn" data-rate="${i}:${n}" aria-label="${n} stars">★</button>`).join("")}</div>`:""}
   </div></article>`).join("")}</div>`
  :`<div class="empty">No bookings yet. <a href="booking.html" style="color:var(--cy);font-weight:700">Book your first wash →</a></div>`}
  <h2 style="margin-top:36px">Shop orders</h2>
  ${orders.length?`<div style="overflow-x:auto"><table><tr><th>Reference</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
   ${orders.map(o=>`<tr><td><b>${o.ref}</b><div class="small mut">${fmtDate(o.created.slice(0,10))}</div></td>
   <td>${o.items.map(i=>esc(i.name)+" × "+i.qty).join("<br>")}</td><td><b>${tk(o.total)}</b></td>
   <td>${o.pay.toUpperCase()}</td><td><span class="badge amber">${o.status}</span></td></tr>`).join("")}</table></div>`
  :`<div class="empty">No orders yet. <a href="shop.html" style="color:var(--cy);font-weight:700">Browse the shop →</a></div>`}
  <h2 style="margin-top:36px">My vehicles</h2>
  <div class="grid g3">${vehicles.map((v,i)=>`<article class="card"><div class="pad spread">
   <div><b>${esc(v.model)}</b><div class="small mut">${esc(v.plate)} · ${SIZES.find(z=>z.id===v.size)?.name||v.size}</div></div>
   <button class="btn sm dark" data-delveh="${i}">Remove</button></div></article>`).join("")}
   <form class="card" id="vehForm"><div class="pad"><h3>Add a vehicle</h3>
   <label>Model</label><input id="vehModel" placeholder="e.g. Toyota Harrier 2021">
   <label>Plate</label><input id="vehPlate" placeholder="Dhaka Metro-GA 12-3456">
   <label>Size</label><select id="vehSize">${SIZES.map(z=>`<option value="${z.id}">${z.name}</option>`).join("")}</select>
   <div class="err" id="vehErr"></div><button class="btn sm" style="margin-top:8px">Add vehicle</button></div></form></div>
  <h2 style="margin-top:36px">Favourites</h2>
  ${f.length?`<div class="grid g4">${f.map(key=>{const[type,id]=key.split(":");
    return type==="svc"?svcCard(SERVICES.find(s=>s.id===id)):prodCard(PRODUCTS.find(p=>p.id===id))}).join("")}</div>`
  :`<div class="empty">Tap ♡ on any service or product to keep it here.</div>`}`;
  bindCommon();
  $("#logout").onclick=()=>{store.set("session",null);toast("Logged out. See you soon!");setTimeout(()=>location.href="index.html",500)};
  const cp=$("#cancelPlan");if(cp)cp.onclick=()=>{store.set("plan",null);toast("Membership cancelled — no further charges.");render()};
  $$("[data-cancel]").forEach(b=>b.onclick=()=>{const bs=store.get("bookings",[]);bs[+b.dataset.cancel].status="Cancelled";
   store.set("bookings",bs);toast("Booking cancelled. Hope to see you another day.");render()});
  $$("[data-resched]").forEach(b=>b.onclick=()=>{const bs=store.get("bookings",[]);const bk=bs[+b.dataset.resched];
   const d=new Date(bk.date+"T00:00:00");d.setDate(d.getDate()+1);bk.date=d.toISOString().slice(0,10);
   store.set("bookings",bs);toast(`Moved to ${fmtDate(bk.date)} at ${bk.slot}`);render()});
  $$("[data-complete]").forEach(b=>b.onclick=()=>{const bs=store.get("bookings",[]);bs[+b.dataset.complete].status="Completed";
   store.set("bookings",bs);toast("Marked completed — how did we do?");render()});
  $$("[data-rate]").forEach(b=>b.onclick=()=>{const[i,n]=b.dataset.rate.split(":").map(Number);
   const bs=store.get("bookings",[]);bs[i].rating=n;store.set("bookings",bs);
   toast(`Thanks for the ${n}-star rating!`);render()});
  $$("[data-delveh]").forEach(b=>b.onclick=()=>{const vs=store.get("vehicles",[]);vs.splice(+b.dataset.delveh,1);
   store.set("vehicles",vs);toast("Vehicle removed");render()});
  $("#vehForm").onsubmit=e=>{e.preventDefault();const model=$("#vehModel").value.trim(),plate=$("#vehPlate").value.trim();
   if(model.length<3||plate.length<4){$("#vehErr").textContent="Please enter the model and plate.";return}
   const vs=store.get("vehicles",[]);vs.push({model,plate,size:$("#vehSize").value});
   store.set("vehicles",vs);toast(`${model} added to your garage`);render()};
  $("#exportCsv").onclick=()=>{const rows=[["type","reference","item","date","amount_bdt","status"]];
   bookings.forEach(b=>rows.push(["booking",b.ref,b.item,b.date,b.total,b.status]));
   orders.forEach(o=>rows.push(["order",o.ref,o.items.map(i=>i.name+" x"+i.qty).join("; "),o.created.slice(0,10),o.total,o.status]));
   const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
   const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
   a.download="shineauto-history.csv";a.click();toast("History downloaded as CSV")}};
 render()};

Pages["404"]=()=>`${header("")}<section><div class="wrap" style="text-align:center;padding:40px 20px">
<div style="font-size:4rem">🫧</div><h1>This page slipped away</h1>
<p>The page you're looking for isn't in our bay. It may have been polished out of existence.</p>
<div class="row" style="justify-content:center"><a class="btn" href="index.html">Back home</a>
<a class="btn ghost" href="services.html">Browse services</a><a class="btn ghost" href="booking.html">Book a wash</a></div>
</div></section>${footer()}`;

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded",()=>{
 const page=document.body.dataset.page||"index";
 const app=$("#app");
 app.innerHTML=(Pages[page]||Pages["404"])();
 bindCommon();bindBA();
 if(Pages["_"+page])Pages["_"+page]();
});
