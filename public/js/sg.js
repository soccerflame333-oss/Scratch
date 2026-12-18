/* ScratchGift shared engine: themes, art, scratch foil, snow, confetti, sound. */
(()=>{
const SG=window.SG={};
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
Object.assign(SG,{$,esc,RM,wait});

/* ---------- themes ---------- */
SG.THEMES={
  santa:{name:"Santa's Nice List",blurb:'Red suit, white fur, ho ho ho',color:'#a50f1d',head:'Nice List Scratcher',win:'Ho ho ho! You won!',sfx:'/audio/dad-hohoho.mp3'},
  reindeer:{name:'Reindeer & Elves',blurb:'Starry night and jingle bells',color:'#123049',head:'Reindeer Express',win:'Jingle jingle! You won!',loop:'/audio/mom-turn.mp3',vol:.7},
  cheetah:{name:'Pink Cheetah',blurb:'Pink, sparkly, cheetah print',color:'#ff6fae',head:'Winter Scratcher',win:'Yesss! You won!',loop:'/audio/maya-turn.mp3',vol:.4},
  vintage:{name:'Silver Screen',blurb:'Black-and-white movie classic',color:'#111113',head:'Admit One',win:'Bravo! You won.'},
  pine:{name:'Classic Christmas',blurb:'Pine green, red and gold',color:'#0c3326',head:'Holiday Scratcher',win:'You won!'}
};
SG.THEME_IDS=['santa','reindeer','cheetah','vintage','pine'];
SG.TYPES={gift:'Gift',coupon:'Coupon',shipping:'On its way',grand:'Grand prize'};

/* ---------- art ---------- */
const sv=(d,f,cls)=>`<svg ${cls?`class="${cls}" `:''}viewBox="0 0 48 48" aria-hidden="true" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const ICONS=SG.ICONS={
  gift:sv('<rect x="8" y="21" width="32" height="20" rx="2"/><rect x="6" y="14" width="36" height="8" rx="2"/><path d="M24 14v27M24 14c-3-6-11-7-11-2 0 3 6 2 11 2zm0 0c3-6 11-7 11-2 0 3-6 2-11 2z"/>'),
  truck:sv('<path d="M4 13h24v19H4zM28 19h8l7 7v6H28z"/><circle cx="12" cy="35" r="4"/><circle cx="35" cy="35" r="4"/>'),
  wings:sv('<path d="M31 7c6 0 10 4 10 10 0 7-7 12-13 12l-8 8a4 4 0 1 1-6-1 4 4 0 1 1-1-6l8-8c0-8 4-15 10-15z"/>'),
  plate:sv('<circle cx="25" cy="25" r="11"/><circle cx="25" cy="25" r="6"/><path d="M5 9v8a3 3 0 0 0 6 0V9M8 20v20M43 9c-3 2-4 7-4 13h4v18"/>'),
  heart:sv('<path d="M24 41S6 30 6 17.5a9 9 0 0 1 18-2.5 9 9 0 0 1 18 2.5C42 30 24 41 24 41z"/>'),
  film:sv('<rect x="6" y="20" width="36" height="21" rx="2"/><path d="M6 20 38 10l2 7M14 17.5l3-6.5M23 15l3-6.5M32 12l3-6"/>'),
  car:sv('<path d="M5 31v-7l6-9h26l6 9v7zM5 31v5h7v-5M36 31v5h7v-5M9 24h30"/><circle cx="13" cy="28" r="1.5"/><circle cx="35" cy="28" r="1.5"/>'),
  broom:sv('<path d="M37 4 27 23M17 23h16l4 18H11zM17 41l2-10M24 41V31M31 41l-1-10"/>'),
  mug:sv('<path d="M8 18h26v14a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8zM34 22h3a5 5 0 0 1 0 10h-3M16 5c-2 3 2 5 0 8M24 5c-2 3 2 5 0 8"/>'),
  star:sv('<path d="M24 5l5.6 12 13 1.4-9.7 8.8 2.7 12.8L24 33.5 12.4 40l2.7-12.8-9.7-8.8 13-1.4z"/>'),
  roller:sv('<rect x="7" y="6" width="28" height="11" rx="3"/><path d="M35 11h5v10H23v6"/><rect x="20" y="27" width="6" height="15" rx="1.5"/>'),
  remote:sv('<rect x="16" y="4" width="16" height="40" rx="4"/><circle cx="24" cy="12" r="3"/><path d="M20.5 22h1M26.5 22h1M20.5 28h1M26.5 28h1M20.5 34h1M26.5 34h1"/>'),
  cart:sv('<path d="M4 8h6l5 22h22l4-15H11.5"/><circle cx="17" cy="38" r="3"/><circle cx="34" cy="38" r="3"/>'),
  flower:sv('<circle cx="24" cy="12" r="5"/><circle cx="14" cy="17" r="5"/><circle cx="34" cy="17" r="5"/><path d="M13 24h22L24 44z"/>'),
  crown:sv('<path d="M7 36 4 14l11 9 9-15 9 15 11-9-3 22zM7 42h34"/>'),
  sparkle:sv('<path d="M20 5c1 10 4 13 14 14-10 1-13 4-14 14-1-10-4-13-14-14 10-1 13-4 14-14zM36 29c.5 4 2 5.5 6 6-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2 6-6z"/>'),
  sun:sv('<path d="M10 30a14 14 0 0 1 28 0M4 30h40M10 36h28M17 42h14M24 5v6M8 13l4 4M40 13l-4 4"/>'),
  phone:sv('<rect x="14" y="4" width="20" height="40" rx="4"/><path d="M21 38h6"/>'),
  basket:sv('<path d="M5 21h38l-4 20H9z"/><path d="M15 21l7-13M33 21l-7-13M7 28h34M16 28l2 13M24 28v13M32 28l-2 13"/>'),
  camera:sv('<rect x="5" y="14" width="38" height="26" rx="4"/><path d="M16 14l3-5h10l3 5"/><circle cx="24" cy="27" r="7"/><path d="M36 19h1"/>'),
  moon:sv('<path d="M33 6a17 17 0 1 0 9 26A15 15 0 0 1 33 6z"/><path d="M38 9l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z"/>'),
  shirt:sv('<path d="M17 6 6 12l4 9 5-2v23h18V19l5 2 4-9-11-6c-1 4-4 6-7 6s-6-2-7-6z"/>'),
  necklace:sv('<path d="M8 5c0 14 7 23 16 23S40 19 40 5"/><path d="M24 28v3M24 31l-5.5 6 5.5 7 5.5-7z"/>'),
  paddle:sv('<rect x="15" y="4" width="20" height="25" rx="10" transform="rotate(40 25 16.5)"/><path d="M17 29l-9 10"/><circle cx="38" cy="39" r="4"/>'),
  cards:sv('<rect x="7" y="13" width="20" height="28" rx="3" transform="rotate(-12 17 27)"/><rect x="21" y="8" width="20" height="28" rx="3" transform="rotate(10 31 22)"/><path d="M31 16l3.5 5.5-3.5 5.5-3.5-5.5z"/>'),
  bag:sv('<path d="M10 17h28l-2.5 25h-23zM17 17v-4a7 7 0 0 1 14 0v4M17 25h14"/>'),
  ticket:sv('<path d="M5 14h38v7a4 4 0 0 0 0 8v7H5v-7a4 4 0 0 0 0-8z"/><path d="M17 14v3M17 22v4M17 31v5"/>'),
  plane:sv('<path d="M24 4c1.6 0 3 1.6 3 4v12l17 10v4l-17-5v9l5 4v3l-8-2-8 2v-3l5-4v-9L4 34v-4l17-10V8c0-2.4 1.4-4 3-4z"/>',1),
  cash:sv('<rect x="4" y="13" width="40" height="22" rx="3"/><circle cx="24" cy="24" r="5"/><path d="M10 19v10M38 19v10"/>'),
  game:sv('<path d="M14 16h20a9 9 0 0 1 8.5 11.8l-2 6a4.5 4.5 0 0 1-7.6 1.6L29 31H19l-3.9 4.4a4.5 4.5 0 0 1-7.6-1.6l-2-6A9 9 0 0 1 14 16z"/><path d="M15 21v6M12 24h6"/><circle cx="32" cy="22" r="1.2"/><circle cx="35" cy="26" r="1.2"/>'),
  ball:sv('<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c-6 5-6 31 0 36M24 6c6 5 6 31 0 36"/>'),
  book:sv('<path d="M8 8h13a4 4 0 0 1 4 4v28a3 3 0 0 0-3-3H8zM40 8H28a4 4 0 0 0-3 4v28a3 3 0 0 1 3-3h12z"/>'),
  music:sv('<path d="M18 36V10l22-4v26"/><circle cx="13" cy="36" r="5"/><circle cx="35" cy="32" r="5"/>'),
  paw:sv('<circle cx="14" cy="20" r="4"/><circle cx="22" cy="12" r="4"/><circle cx="32" cy="13" r="4"/><circle cx="38" cy="22" r="4"/><path d="M26 24c6 0 11 7 11 12 0 4-4 5-7 4s-5-2-8 0-7 1-7-3c0-5 5-13 11-13z"/>'),
  check:sv('<path d="M10 25l9 9 19-20"/>')
};
/* pick an icon from what the ticket says */
const KEYS=[
  [/\b(trip|flights?|fly|vacation|travel|getaway|cruise|airport|hotel)\b/,'plane'],
  [/\b(dinner|restaurant|steak|pizza|sushi|italian|tacos?|burgers?|date night|brunch|meal|cook)\b/,'plate'],
  [/\b(lunch|takeout|doordash|ubereats|food|snacks?)\b/,'bag'],
  [/\b(breakfast|coffee|latte|starbucks|tea|cocoa|donuts?|pancakes?)\b/,'mug'],
  [/\b(wings)\b/,'wings'],
  [/\b(movies?|films?|cinema|netflix|theater|theatre)\b/,'film'],
  [/\b(concert|tickets?|show|game day|broadway|museum)\b/,'ticket'],
  [/\b(massage|spa|hugs?|kiss(es)?|love|cuddle|date)\b/,'heart'],
  [/\b(shirt|hoodie|sweater|jacket|clothes|outfit|jersey|pajamas|socks|hat|shoes|sneakers)\b/,'shirt'],
  [/\b(necklace|bracelet|charm|ring|earrings|jewelry|watch)\b/,'necklace'],
  [/\b(car|drive|road trip|car wash|oil change)\b/,'car'],
  [/\b(video ?games?|xbox|playstation|ps5|nintendo|switch|controller)\b/,'game'],
  [/\b(games?|cards|poker|board ?games?|puzzle|wizard)\b/,'cards'],
  [/\b(photos?|pictures?|camera|prints?|frame)\b/,'camera'],
  [/\b(picnic|basket)\b/,'basket'],
  [/\b(sleep|sleepover|nap|sleep in|bed)\b/,'moon'],
  [/\b(beach|paddle ?board|kayak|sun|sunset|pool|boat|fishing|lake)\b/,'sun'],
  [/\b(pickleball|tennis|paddle)\b/,'paddle'],
  [/\b(golf|football|soccer|basketball|baseball|hockey|ball)\b/,'ball'],
  [/\b(flowers?|bouquet|plants?|garden|roses)\b/,'flower'],
  [/\b(clean|chores?|laundry|dishes|vacuum|mow|yard)\b/,'broom'],
  [/\b(shopping|spree|mall|amazon|target|gift ?card)\b/,'cart'],
  [/\b(cash|money|dollars|bucks|venmo|\$\s?\d+)\b|\$\d/,'cash'],
  [/\b(phone|ipad|tablet|airpods|headphones|laptop|tv|electronics)\b/,'phone'],
  [/\b(paint|painting|paint job)\b/,'roller'],
  [/\b(books?|kindle|read)\b/,'book'],
  [/\b(music|songs?|spotify|guitar|piano|vinyl|records?)\b/,'music'],
  [/\b(dogs?|puppy|cats?|kitten|pets?)\b/,'paw'],
  [/\b(king|queen|crown|princess|prince)\b/,'crown'],
  [/\b(remote|couch)\b/,'remote']
];
SG.iconFor=t=>{
  const s=`${t.title||''}`.toLowerCase();
  for(const [re,k] of KEYS) if(re.test(s)) return k;
  return t.type==='coupon'?'ticket':t.type==='shipping'?'truck':t.type==='grand'?'star':'gift';
};

const HAT='<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M7 40C9 21 22 7 38 7c10 0 17 8 19 19l-7 2c-2-6-6-9-11-8C27 21 21 30 19 40z" fill="#e01b24" stroke="#6e0a14" stroke-width="1.5"/><rect x="2" y="37" width="44" height="14" rx="7" fill="#fff"/><circle cx="55" cy="30" r="7.5" fill="#fff"/></svg>';
const FLAKE=(()=>{let d='';const f=n=>n.toFixed(1);for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),bx=24+c*12,by=24+s*12;d+=`M24 24L${f(24+c*19)} ${f(24+s*19)}M${f(bx)} ${f(by)}L${f(bx+Math.cos(a+.75)*6)} ${f(by+Math.sin(a+.75)*6)}M${f(bx)} ${f(by)}L${f(bx+Math.cos(a-.75)*6)} ${f(by+Math.sin(a-.75)*6)}`}
  return `<svg class="flk" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><circle cx="29" cy="20" r="2.4" fill="#7a1240"/><circle cx="19" cy="28" r="2.2" fill="#7a1240"/><circle cx="27" cy="31" r="1.8" fill="#7a1240"/></svg>`})();
const ANTLERS='<svg viewBox="0 0 120 64" aria-hidden="true"><g fill="none" stroke="#d8b98a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 60C30 44 26 30 30 12M30 31 15 23M31 21 22 6M30 12l8-10"/><path d="M82 60c8-16 12-30 8-48M90 31l15-8M89 21l9-15M90 12 82 2"/></g><g transform="translate(60 56)"><path d="M0 0C-8-6-16-2-19-9-12-11-6-7 0 0zM0 0C8-6 16-2 19-9 12-11 6-7 0 0z" fill="#2e8b57"/><circle cx="-3" cy="-2" r="3.2" fill="#c41230"/><circle cx="3" cy="-2" r="3.2" fill="#c41230"/></g></svg>';
const JB='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10" y="2" width="4" height="4" rx="1.5" fill="currentColor"/><circle cx="12" cy="14" r="8.5" fill="currentColor"/><path d="M4.5 12.5h15" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><circle cx="12" cy="17" r="1.8" fill="#5a3a22"/><path d="M12 17v4.5" stroke="#5a3a22" stroke-width="1.5"/></svg>';
function deerG(x,y,s,flip){return `<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><path d="M30 70v32M42 72v30M78 72v30M90 70v32" stroke="#6b4426" stroke-width="7" stroke-linecap="round"/><path d="M30 100v4M42 100v4M78 100v4M90 100v4" stroke="#2a1a10" stroke-width="7" stroke-linecap="round"/><path d="M22 56l-9-5 5 9z" fill="#f2e6d0"/><ellipse cx="60" cy="62" rx="38" ry="18" fill="#8a5a35"/><ellipse cx="62" cy="71" rx="26" ry="7" fill="#c99a6b"/><path d="M84 58 100 28l13 5-12 33z" fill="#8a5a35"/><ellipse cx="108" cy="28" rx="11" ry="9" fill="#8a5a35"/><ellipse cx="118" cy="31" rx="7.5" ry="5.5" fill="#a87447"/><circle cx="124.5" cy="30" r="3" fill="#2a1a10"/><circle cx="107" cy="25" r="1.9" fill="#1a1a1a"/><path d="M99 22l-9-6 3 10z" fill="#6b4426"/><g fill="none" stroke="#d8c3a0" stroke-width="3.2" stroke-linecap="round"><path d="M103 20C99 8 92 3 85-2M95 9l-7 3M99 13 93 3M111 19c2-12 9-16 16-22M117 9l7 3M114 13l5-10"/></g><path d="M90 47q9 8 18-3" stroke="#c41230" stroke-width="4" fill="none"/><circle cx="99" cy="52" r="4.2" fill="#f3c552"/></g>`}
function elfG(x,y,s,flip,hat,gift){return `<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><path d="M16 52v12M24 52v12" stroke="#c41230" stroke-width="4.5"/><path d="M16 65q-6 1-8-3M24 65q6 1 8-3" stroke="#3b2a1a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M14 36l-6 9M26 36l6 9" stroke="${hat}" stroke-width="4.5" stroke-linecap="round"/><path d="M8 53 20 30l12 23z" fill="${hat}"/><rect x="11" y="45" width="18" height="4" fill="#3b2a1a"/><rect x="18" y="45" width="4" height="4" fill="#f3c552"/><path d="M12 32l3 3 3-3 3 3 3-3 3 3 3-3" stroke="#c41230" stroke-width="2.2" fill="none"/><path d="M12 24 5 19l6 8zM28 24l7-5-6 8z" fill="#f1c9a5"/><circle cx="20" cy="24" r="8" fill="#f3d2b5"/><circle cx="17" cy="24" r="1.2" fill="#222"/><circle cx="23" cy="24" r="1.2" fill="#222"/><circle cx="15" cy="27" r="1.6" fill="#f4a3a3" opacity=".7"/><circle cx="25" cy="27" r="1.6" fill="#f4a3a3" opacity=".7"/><path d="M17 28q3 2.2 6 0" stroke="#a0522d" stroke-width="1.2" fill="none"/><path d="M11 21Q20 3 36 1q-9 9-6 20z" fill="${hat}"/><rect x="10" y="18" width="21" height="4.5" rx="2.2" fill="#fff"/><circle cx="36" cy="1" r="3.2" fill="#f3c552"/>${gift?'<rect x="27" y="38" width="13" height="11" rx="1" fill="#c41230"/><path d="M33.5 38v11M27 43.5h13" stroke="#f3c552" stroke-width="2"/>':''}</g>`}
function treeG(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="4" width="8" height="10" fill="#4a2f1c"/><path d="M0-70-18-40h8l-14 24h9L-30 6h60L15-16h9L10-40h8z" fill="#1b4d3a"/><path d="M0-70-8-56H8zM-18-40h8l-4-4zM-24-16h9l-5-4zM18-40h-8l4-4zM24-16h-9l5-4z" fill="#f4f8fb"/></g>`}
function scene(){return `<svg class="scene" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 138Q200 90 400 126T800 110V200H0z" fill="#d3e2ec"/>${treeG(58,150,1)}${treeG(112,156,.72)}${treeG(160,150,.55)}${treeG(650,148,.7)}${treeG(705,142,1.05)}${treeG(758,150,.8)}<path d="M0 168Q250 128 520 160T800 152V200H0z" fill="#f4f8fb"/>${deerG(420,62,.95,0)}${deerG(640,80,.8,1)}${elfG(255,86,1.15,0,'#2e8b57',1)}${elfG(345,94,1.05,1,'#c41230',0)}${elfG(560,96,.95,0,'#2e8b57',0)}<path d="M195 170h22v-14h-22zM206 156v14M195 163h22" fill="#c41230" stroke="#f3c552" stroke-width="2"/><path d="M226 172h16v-11h-16zM234 161v11" fill="#2e8b57" stroke="#fff" stroke-width="2"/></svg>`}
function seeded(n){let s=n;return()=>(s=s*16807%2147483647)/2147483647}
function blobPts(x,y,rad,r){const n=7,p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.5,k=rad*(.7+r()*.5);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k*.85])}return p}
function blobD(x,y,rad,r){const p=blobPts(x,y,rad,r),n=p.length,f=v=>v.toFixed(1);let d=`M${f((p[n-1][0]+p[0][0])/2)} ${f((p[n-1][1]+p[0][1])/2)}`;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];d+=`Q${f(a[0])} ${f(a[1])} ${f((a[0]+b[0])/2)} ${f((a[1]+b[1])/2)}`}return d+'z'}
function town(){ // an original snowy small-town main street at night
  const r=seeded(7), base=146, B=[[0,64,58],[68,50,44],[122,52,74,'g'],[178,78,56],[262,46,92,'c'],[312,58,50],[374,42,104,'t'],[420,74,62],[498,56,70,'g'],[558,80,52],[642,48,64],[694,60,46,'g'],[758,48,68]];
  let sh='',wn='',cp='',lp='';
  for(const [x,w,h,k] of B){
    const y=base-h,m=x+w/2;
    sh+=`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    if(k==='g'){sh+=`<path d="M${x-3} ${y}L${m} ${y-20}L${x+w+3} ${y}z"/>`;cp+=`<path d="M${x-3} ${y}L${m} ${y-20}L${x+w+3} ${y}" fill="none" stroke="#efece6" stroke-width="4" stroke-linejoin="round"/>`}
    else{cp+=`<rect x="${x-2}" y="${y-3}" width="${w+4}" height="5" rx="2"/>`;
      if(k==='c'){sh+=`<rect x="${m-9}" y="${y-28}" width="18" height="28"/><path d="M${m-11} ${y-28}L${m} ${y-76}L${m+11} ${y-28}z"/>`;wn+=`<path d="M${m-4} ${y-8}v-9a4 4 0 0 1 8 0v9z"/>`}
      if(k==='t'){sh+=`<rect x="${x+6}" y="${y-34}" width="${w-12}" height="34"/><path d="M${x+3} ${y-34}L${m} ${y-56}L${x+w-3} ${y-34}z"/>`;wn+=`<circle cx="${m}" cy="${y-17}" r="9"/>`}}
    for(let wy=y+10;wy<base-24;wy+=17)for(let wx=x+7;wx<=x+w-14;wx+=13)if(r()<.5)wn+=`<rect x="${wx}" y="${wy}" width="7" height="9"/>`;
    wn+=`<rect x="${m-7}" y="${base-16}" width="14" height="16" opacity=".8"/>`;
  }
  for(const x of [114,334,488,640])lp+=`<circle cx="${x}" cy="112" r="17" fill="url(#lg)"/><path d="M${x} 146V114" stroke="#1a1a1e" stroke-width="3"/><circle cx="${x}" cy="112" r="3.5" fill="#ffe3a3"/>`;
  return `<svg class="town" viewBox="0 0 800 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="lg"><stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><g fill="#1a1a1e">${sh}</g><g fill="#e8c27a">${wn}</g><g fill="#efece6">${cp}</g>${lp}<path d="M0 146h800v14H0z" fill="#e9e6df"/></svg>`;
}
(function patterns(){
  const r=seeded(3);let g='';
  for(let gy=0;gy<5;gy++)for(let gx=0;gx<5;gx++){const x=17+gx*34+(r()-.5)*16,y=17+gy*34+(r()-.5)*16,dk=r()<.75;
    g+=`<path d="${blobD(x,y,dk?4.5+r()*4.5:3+r()*2.5,r)}" fill="${dk?'#6b0f3a':'#d81b72'}" fill-opacity="${dk?.4:.32}"/>`}
  const cheetah=`<svg xmlns="http://www.w3.org/2000/svg" width="170" height="170">${g}</svg>`;
  const grain='<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>';
  const r2=seeded(9);let st2='';for(let i=0;i<46;i++)st2+=`<circle cx="${(r2()*300).toFixed(1)}" cy="${(r2()*300).toFixed(1)}" r="${(.5+r2()*1.2).toFixed(2)}" fill="#fff" fill-opacity="${(.35+r2()*.6).toFixed(2)}"/>`;
  const st=document.documentElement.style;
  st.setProperty('--stars',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">${st2}</svg>`)}")`);
  st.setProperty('--cheetah',`url("data:image/svg+xml,${encodeURIComponent(cheetah)}")`);
  st.setProperty('--grain',`url("data:image/svg+xml,${encodeURIComponent(grain)}")`);
})();

/* ---------- hero (top of a person's page) ----------
   st = { done, total, marks:['on'|'now'|'bon'|''...] } */
SG.hero=(th,name,from,st)=>{
  const many=st.marks.length>20, n=esc(name), f=esc(from);
  const row=(cls,tpl)=>many?`<p class="count">${st.done} of ${st.total} scratched</p>`:`<div class="${cls}" aria-label="${st.done} of ${st.total} scratched">${st.marks.map(m=>tpl(m)).join('')}</div>`;
  if(th==='santa') return `<header class="hero"><h1 class="pname"><span class="hat">${HAT}</span>${n}</h1><p class="tagl">Official Nice List · from ${f}</p><div class="belt"><div class="buckle"><b>${st.done}</b><small>of ${st.total}</small></div></div></header>`;
  if(th==='vintage') return `<header class="hero"><div class="card"><p class="pre">${f} presents</p><h1 class="pname">${n}</h1><p class="script">A Holiday Feature</p>${row('reel',m=>`<i class="${m}"></i>`)}</div>${town()}</header>`;
  if(th==='reindeer') return `<header class="hero"><p class="tagl">North Pole Express · from ${f}</p><h1 class="pname"><span class="antlers">${ANTLERS}</span>${n}</h1>${row('bells',m=>`<span class="${m}">${JB}</span>`)}${scene()}</header>`;
  if(th==='cheetah') return `<header class="hero"><p class="tagl">Winter Wonderland · from ${f}</p><h1 class="pname">${FLAKE}${n}${FLAKE}</h1>${row('spips',m=>`<span class="${m}">${FLAKE}</span>`)}</header>`;
  return `<header class="hero"><p class="tagl">Merry Christmas from ${f}</p><h1 class="pname">${n}</h1>${row('dots',m=>`<i class="${m}"></i>`)}</header>`;
};
/* shrink the big name until it fits the screen width */
SG.fitName=()=>{
  document.querySelectorAll('.pname').forEach(el=>{
    el.style.fontSize='';
    const box=el.closest('.card')||el.closest('.hero');if(!box)return;
    const cs=getComputedStyle(box),max=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-8;
    for(let i=0;i<6;i++){const w=el.getBoundingClientRect().width;if(w<=max||max<=0)break;
      el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*max/w*.98).toFixed(1)+'px'}
  });
};

/* ---------- tickets ---------- */
SG.isGold=t=>t.type==='grand';
SG.prizeHTML=t=>{
  const extra=t.type==='shipping'?"It's on its way to you!":'';
  return `<div class="prize">${t.photo?`<img class="pic" src="${esc(t.photo)}" alt="">`:`<div class="art">${ICONS[SG.iconFor(t)]}</div>`}
    <span class="badge">${esc(SG.TYPES[t.type]||'Gift')}</span><h3>${esc(t.title)}</h3>${t.note?`<p>${esc(t.note)}</p>`:''}
    ${extra?`<div class="exp">${esc(extra)}</div>`:''}</div>`;
};
SG.ticketHTML=(th,t,i,total,forName,from,revealed)=>{
  const g=SG.isGold(t),head=g?'Grand Prize':(SG.THEMES[th]||SG.THEMES.pine).head;
  return `<article class="ticket${g?' gold':''}${revealed?'':' in'}">
    <div class="t-head"><span>${esc(head)}</span><b>No. ${String(i+1).padStart(2,'0')}</b></div>
    <div class="play${revealed?'':' covered'}">${SG.prizeHTML(t)}${revealed?'':'<canvas class="foil" tabindex="0" role="img" aria-label="Scratch-off area. Scratch with your finger, or press Enter to reveal."></canvas>'}</div>
    <div class="t-foot"><span>For ${esc(forName)} · from ${esc(from)}</span><span>${i+1} of ${total}</span></div>
  </article>`;
};

/* ---------- skin ---------- */
SG.setSkin=s=>{
  document.body.dataset.skin=s;
  const m=$('meta[name=theme-color]');if(m)m.setAttribute('content',(SG.THEMES[s]||SG.THEMES.pine).color);
};

/* ---------- the scratch foil ---------- */
const SILVER=['#979da5','#e9ecef','#b6bbc2','#f4f6f8','#979da5'];
const FOIL={
  pine:{stops:SILVER,pat:'SCRATCH',patFont:'400 12px Bungee',patInk:'rgba(50,60,70,.14)',label:'Scratch here',font:'400 {s}px Bungee',pill:'rgba(28,32,38,.85)',ink:'#fff',k:1},
  santa:{stops:SILVER,pat:'HO HO HO',patFont:'700 16px "Mountains of Christmas"',patInk:'rgba(165,15,29,.22)',label:'Scratch here',font:'700 {s}px "Mountains of Christmas"',pill:'rgba(165,15,29,.92)',ink:'#fff',k:1.35},
  vintage:{stops:['#86837e','#e7e4dd','#a6a39d','#f3f1ec','#86837e'],pat:'ADMIT ONE',patFont:'400 12px Limelight',patInk:'rgba(20,20,22,.15)',label:'Scratch here',font:'400 {s}px Limelight',pill:'rgba(16,16,18,.9)',ink:'#e8c27a',k:1.05},
  reindeer:{stops:['#8fa3b3','#e8f0f6','#adbfcc','#f5f9fc','#8fa3b3'],pat:'JINGLE',patFont:'400 15px "Berkshire Swash"',patInk:'rgba(31,91,63,.2)',label:'Scratch here',font:'400 {s}px "Berkshire Swash"',pill:'rgba(31,91,63,.93)',ink:'#f3c552',k:1.15},
  cheetah:{stops:['#f06292','#ffd6e8','#f48fb1','#fff0f6','#ec407a'],spots:1,label:'Scratch me',font:'400 {s}px Shrikhand',pill:'rgba(122,18,64,.88)',ink:'#fff',k:1.1},
  gold:{stops:['#b8860b','#f7e08a','#d4a017','#fff1b8','#b8860b'],pat:'GRAND PRIZE',patFont:'400 11px Bungee',patInk:'rgba(110,70,0,.22)',pill:'rgba(92,52,0,.88)',ink:'#ffe7a0'}
};
SG.setupFoil=(cv,{gold,skin},onDone)=>{
  const play=cv.parentElement,ctx=cv.getContext('2d',{willReadFrequently:true}),d=Math.min(window.devicePixelRatio||1,2);
  const L=FOIL[skin]||FOIL.pine,F=gold?{...L,...FOIL.gold,spots:0}:L;
  let w=0,h=0,done=false,down=false,last=null,moves=0;
  const rr=(x,y,W,H,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+W,y,x+W,y+H,r);ctx.arcTo(x+W,y+H,x,y+H,r);ctx.arcTo(x,y+H,x,y,r);ctx.arcTo(x,y,x+W,y,r);ctx.closePath()};
  function paint(){
    ctx.globalCompositeOperation='source-over';
    const g=ctx.createLinearGradient(0,0,w,h);F.stops.forEach((c,i)=>g.addColorStop(i/(F.stops.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    for(let i=0,n=w*h/50;i<n;i++){ctx.fillStyle=Math.random()<.5?'rgba(255,255,255,.22)':'rgba(0,0,0,.07)';ctx.fillRect(Math.random()*w,Math.random()*h,1.4,1.4)}
    ctx.textAlign='center';ctx.textBaseline='middle';
    if(F.spots){for(let y=14;y<h+10;y+=30)for(let x=14;x<w+10;x+=30){const dk=Math.random()<.75,p=blobPts(x+(Math.random()-.5)*14,y+(Math.random()-.5)*14,dk?4+Math.random()*4:2.5+Math.random()*2.5,Math.random),n=p.length;
        ctx.fillStyle=dk?'rgba(107,15,58,.36)':'rgba(216,27,114,.3)';ctx.beginPath();ctx.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.fill()}
      for(let i=0;i<w*h/1400;i++){ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(Math.random()*w,Math.random()*h,.6+Math.random()*1.4,0,7);ctx.fill()}}
    else{ctx.font=F.patFont;ctx.fillStyle=F.patInk;for(let y=16,r=0;y<h+10;y+=28,r++)for(let x=r%2?48:0;x<w+70;x+=96){ctx.save();ctx.translate(x,y);ctx.rotate(-.2);ctx.fillText(F.pat,0,0);ctx.restore()}}
    const T=(gold?'Scratch the big one':L.label).toUpperCase(),fs=Math.max(14,Math.min(w>520?30:22,w/17))*(L.k||1);
    ctx.font=L.font.replace('{s}',fs.toFixed(1));const tw=ctx.measureText(T).width;
    ctx.fillStyle=F.pill;rr(w/2-tw/2-fs,h/2-fs*1.15,tw+fs*2,fs*2.3,fs*1.15);ctx.fill();
    ctx.fillStyle=F.ink;ctx.fillText(T,w/2,h/2+1);
  }
  function size(){
    const nw=play.clientWidth,nh=play.clientHeight;if(!nw||!nh||(nw===w&&nh===h))return;
    let tmp=null;if(w&&h){tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;tmp.getContext('2d').drawImage(cv,0,0)}
    w=nw;h=nh;cv.width=w*d;cv.height=h*d;
    if(tmp){ctx.drawImage(tmp,0,0,cv.width,cv.height);ctx.setTransform(d,0,0,d,0,0)}else{ctx.setTransform(d,0,0,d,0,0);paint()}
    play.classList.remove('covered');
  }
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
  function line(a,b){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=Math.max(34,Math.min(w,h)*.14);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0]+.01,b[1]+.01);ctx.stroke()}
  function finish(){if(done)return;done=true;ro.disconnect();cv.style.opacity='0';cv.style.pointerEvents='none';setTimeout(()=>cv.remove(),750);onDone()}
  function check(){if(done||!w)return;const a=ctx.getImageData(0,0,cv.width,cv.height).data;let c=0,n=0;for(let i=3;i<a.length;i+=44){n++;if(a[i]<80)c++}if(c/n>.52)finish()}
  cv.addEventListener('pointerdown',e=>{if(done)return;e.preventDefault();SG.unlock();down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}last=pos(e);line(last,last);SG.scratchNoise(true)});
  cv.addEventListener('pointermove',e=>{if(!down||done)return;const p=pos(e);line(last,p);last=p;if(++moves%6===0)check()});
  const up=()=>{SG.scratchNoise(false);if(down){down=false;check()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();SG.unlock();finish()}});
  const ro=new ResizeObserver(()=>{if(!done)size()});
  const fonts=document.fonts?Promise.race([Promise.all([document.fonts.load(L.font.replace('{s}','22')),F.patFont?document.fonts.load(F.patFont):0]).catch(()=>{}),wait(1800)]):Promise.resolve();
  fonts.then(()=>{if(cv.isConnected){size();ro.observe(play)}});
  return {finish};
};

/* ---------- snow + confetti ---------- */
let sn,sx,cf,cx,W=0,H=0,flakes=[],parts=[],running=false;
SG.initFx=()=>{
  if(sn)return;
  sn=document.createElement('canvas');sn.id='snow';sn.setAttribute('aria-hidden','true');
  cf=document.createElement('canvas');cf.id='confetti';cf.setAttribute('aria-hidden','true');
  document.body.prepend(sn);document.body.append(cf);
  sx=sn.getContext('2d');cx=cf.getContext('2d');
  const fit=()=>{const d=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;for(const [c,x] of [[sn,sx],[cf,cx]]){c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}};
  fit();addEventListener('resize',fit);
  flakes=Array.from({length:70},()=>({x:Math.random(),y:Math.random()*H,r:.8+Math.random()*2.4,s:.25+Math.random()*.7,p:Math.random()*6}));
  requestAnimationFrame(snow);
};
function drawFlake(x,y,r,rot,pink){
  sx.save();sx.translate(x,y);sx.rotate(rot);sx.strokeStyle=pink?'#ffd1e6':'#fff';sx.lineWidth=Math.max(1.4,r/6);sx.lineCap='round';sx.beginPath();
  for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),bx=c*r*.6,by=s*r*.6,b=r*.32;sx.moveTo(0,0);sx.lineTo(c*r,s*r);sx.moveTo(bx,by);sx.lineTo(bx+Math.cos(a+.75)*b,by+Math.sin(a+.75)*b);sx.moveTo(bx,by);sx.lineTo(bx+Math.cos(a-.75)*b,by+Math.sin(a-.75)*b)}
  sx.stroke();sx.fillStyle='#8e1a52';for(let i=0;i<3;i++){const a=i*2.1+.5;sx.beginPath();sx.arc(Math.cos(a)*r*.36,Math.sin(a)*r*.36,Math.max(1,r/7),0,7);sx.fill()}sx.restore();
}
function snow(t){
  const SK=document.body.dataset.skin;
  sx.clearRect(0,0,W,H);
  for(const f of flakes){
    f.y+=f.s*(SK==='vintage'?.55:SK==='cheetah'?.8:1);if(f.y>H+14){f.y=-14;f.x=Math.random()}
    const x=f.x*W+Math.sin(t/1800+f.p)*14;
    if(SK==='cheetah')drawFlake(x,f.y,f.r*2.6+3,t/3000+f.p,f.p>3);
    else{sx.globalAlpha=SK==='vintage'?.45+f.r/6:.8;sx.fillStyle='#fff';sx.beginPath();sx.arc(x,f.y,SK==='vintage'?f.r*1.5:f.r,0,7);sx.fill()}
  }
  sx.globalAlpha=1;if(!RM)requestAnimationFrame(snow);
}
const CONF={reindeer:['#f3c552','#c41230','#2e8b57','#ffffff','#c99a6b'],pine:['#c41230','#f3c552','#ffffff','#2a9d63'],santa:['#ffffff','#f1c24d','#1d7a4c','#ffffff'],vintage:['#e8c27a','#f2efe8','#bdb7aa','#ffffff'],cheetah:['#ff2e88','#ffffff','#7a1240','#ffd1e6'],gold:['#f3c552','#ffe8a3','#c99a2e','#ffffff']};
SG.burst=(n,gold)=>{
  if(RM||!cx) return;
  const cols=CONF[gold?'gold':document.body.dataset.skin]||CONF.pine;
  for(let i=0;i<n;i++)parts.push({x:W/2+(Math.random()-.5)*W*.35,y:H*.42,vx:(Math.random()-.5)*15,vy:-Math.random()*15-4,w:6+Math.random()*6,h:8+Math.random()*9,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[i%cols.length],l:0});
  if(!running){running=true;requestAnimationFrame(cft)}
};
function cft(){
  cx.clearRect(0,0,W,H);parts=parts.filter(p=>p.y<H+40&&p.l<420);
  for(const p of parts){p.l++;p.vy=Math.min(p.vy+.32,5.5);p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.cos(p.l/6));cx.restore()}
  if(parts.length)requestAnimationFrame(cft);else{running=false;cx.clearRect(0,0,W,H)}
}
SG.leap=()=>{
  if(RM) return;
  const el=document.createElement('div');el.className='leap';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<svg viewBox="-8 -14 146 124">${deerG(0,0,1,0)}</svg>`;
  document.body.append(el);setTimeout(()=>el.remove(),2600);
};
SG.bravo=()=>{
  SG.chime();
  const el=document.createElement('div');el.className='bravo';el.setAttribute('role','status');
  el.innerHTML='<b>★ BRAVO ★</b><p>What a picture.</p>';
  document.body.append(el);setTimeout(()=>el.remove(),3700);
};

/* ---------- sound ---------- */
let AC=null,kicked=false;const BUF={};let loop={url:null,node:null,gain:null};
SG.muted=(()=>{try{return localStorage.getItem('sg-mute')==='1'}catch(e){return false}})();
SG.setMuted=v=>{SG.muted=!!v;try{localStorage.setItem('sg-mute',v?'1':'0')}catch(e){}if(v)SG.stopLoop(true)};
SG.unlock=()=>{try{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();if(!kicked){const b=AC.createBuffer(1,1,22050),k=AC.createBufferSource();k.buffer=b;k.connect(AC.destination);k.start(0);kicked=true}}catch(e){}};
const ctxA=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC};
const decode=ab=>{const c=ctxA();if(!c)return Promise.reject(new Error('no audio'));return new Promise((ok,no)=>{try{const p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}catch(e){no(e)}})};
SG.load=async url=>{if(!url||BUF[url])return;try{const r=await fetch(url);if(r.ok)BUF[url]=await decode(await r.arrayBuffer())}catch(e){}};
SG.sfx=url=>{if(SG.muted||!BUF[url]||!ctxA())return;const n=AC.createBufferSource();n.buffer=BUF[url];n.connect(AC.destination);n.start()};
SG.startLoop=(url,vol=.6)=>{
  if(SG.muted||!url)return;
  if(loop.url===url&&loop.node)return;
  SG.stopLoop();const b=BUF[url];if(!b||!ctxA())return;
  const g=AC.createGain(),n=AC.createBufferSource(),t0=AC.currentTime;
  n.buffer=b;n.loop=true;n.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.6);n.start();loop={url,node:n,gain:g};
};
SG.stopLoop=fast=>{
  if(loop.node){const n=loop.node,g=loop.gain;try{const t0=AC.currentTime,d=fast?.25:.7;g.gain.cancelScheduledValues(t0);g.gain.setValueAtTime(g.gain.value,t0);g.gain.linearRampToValueAtTime(0,t0+d);n.stop(t0+d+.05)}catch(e){}}
  loop={url:null,node:null,gain:null};
};
SG.chime=()=>{
  if(SG.muted||!ctxA())return;
  try{const t0=AC.currentTime;
    [0,.55,1.1].forEach((dt,i)=>[[784,.5,2.6],[1568,.16,1.6],[2352,.08,1],[1175,.1,2]].forEach(([f,g,d])=>{
      const o=AC.createOscillator(),v=AC.createGain(),t=t0+dt;o.type='sine';o.frequency.value=f*(i===1?1.26:1);
      v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*.3,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d+.05)}));
  }catch(e){}
};
SG.jingle=()=>{
  if(SG.muted||!ctxA())return;
  try{const t0=AC.currentTime;for(let i=0;i<16;i++){const t=t0+i*.075+(i%2?.025:0);[2900,4100,5400].forEach((f,k)=>{const o=AC.createOscillator(),v=AC.createGain();o.type='triangle';o.frequency.value=f*(1+Math.random()*.05);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.06/(k+1),t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+.22)})}}catch(e){}
};
/* soft scratchy hiss while a finger is down */
let hiss=null;
SG.scratchNoise=on=>{
  if(!on||SG.muted){if(hiss){try{const t=AC.currentTime;hiss.g.gain.setTargetAtTime(0,t,.04);hiss.n.stop(t+.2)}catch(e){}hiss=null}return}
  if(hiss||!ctxA())return;
  try{const len=AC.sampleRate,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(.5+.5*Math.sin(i/90));
    const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=b;n.loop=true;f.type='bandpass';f.frequency.value=3200;f.Q.value=.7;g.gain.value=0;
    n.connect(f);f.connect(g);g.connect(AC.destination);n.start();g.gain.setTargetAtTime(.05,AC.currentTime,.03);hiss={n,g}}catch(e){}
};
SG.SOUND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
SG.SOUND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
})();
