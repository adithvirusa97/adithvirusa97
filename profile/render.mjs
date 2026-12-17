import fs from 'node:fs';
import path from 'node:path';
import cfg from './config.json' with { type: 'json' };
const out='profile/cards'; fs.mkdirSync(out,{recursive:true});
const dataPath='profile/data/github.json'; const live=fs.existsSync(dataPath)?JSON.parse(fs.readFileSync(dataPath)):{};
const portrait=JSON.parse(fs.readFileSync('profile/avatar-grid.json','utf8'));
const commits=live.contributions??0, prs=live.pullRequests??0, issues=live.issues??0, stars=live.stars??0, repos=live.repos??0;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const cards=[];
function svg(title,w,h,body,dark=false){const bg=dark?'#080F1A':'#F1F6FC',border=dark?'#172B45':'#D5E4F5',fg=dark?'#EFF6FF':'#0B1C33',muted=dark?'#9BB2CC':'#58718F';return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>@keyframes pop{0%,7%{opacity:.12;transform:scale(.45)}20%,80%,100%{opacity:1;transform:scale(1)}}.sq{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite}text{font-family:monospace}@media(prefers-reduced-motion:reduce){.sq{animation:none;opacity:1;transform:none}}</style><rect width="100%" height="100%" rx="20" fill="${bg}" stroke="${border}"/><g fill="${fg}"><text x="34" y="54" font-size="22" font-weight="bold">${esc(title)}</text>${body.replaceAll('[[MUTED]]',muted).replaceAll('[[BG]]',bg)}</g></svg>`}
function card(name,w,h,title,body){for(const [mode,dark] of [['light',false],['dark',true]])fs.writeFileSync(`${out}/${name}-${mode}.svg`,svg(title,w,h,body,dark));cards.push({name,title,w,h});}
const colors=['#DCEBFA','#A8CCF2','#69A6E8','#2878C7','#12457A'];
const glyphs={A:['01110','10001','10001','11111','10001','10001','10001'],D:['11110','10001','10001','10001','10001','10001','11110'],I:['11111','00100','00100','00100','00100','00100','11111'],T:['11111','00100','00100','00100','00100','00100','00100'],H:['10001','10001','10001','11111','10001','10001','10001']};
const namePixels=[...'ADITH'].flatMap((ch,c)=>glyphs[ch].flatMap((row,y)=>[...row].map((v,x)=>v==='1'?`<rect class="sq" style="animation-delay:${(c*35+y*5+x)*.035}s" x="${430+c*112+x*15}" y="${72+y*15}" width="11" height="11" rx="3" fill="${colors[(c+x+y)%5]}"/>`:''))).join('');
const portraitPalette=colors;
const pixelPortrait=(dark)=>portrait.flatMap((row,y)=>row.map((rgb,x)=>{const l=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;const level=l>218?0:l>172?1:l>125?2:l>78?3:4;const darkPalette=['#10243D','#17477B','#236FB5','#3B91E0','#8CC5FF'];const fill=(dark?darkPalette:portraitPalette)[level];return `<rect class="sq" style="animation-delay:${(y*40+x)*.002}s" x="${48+x*8}" y="${78+y*8}" width="6.5" height="6.5" rx="2" fill="${fill}"/>`})).join('');
function headerBody(dark){return `<text x="410" y="205" font-size="18">${esc(cfg.role)}</text><text x="410" y="245" font-size="18">${esc(cfg.location)}</text><text x="54" y="58" font-size="12" fill="[[MUTED]]">PIXEL PORTRAIT</text>${pixelPortrait(dark)}${namePixels}${Array.from({length:220},(_,i)=>`<rect class="sq" style="animation-delay:${(i%22)*.025}s" x="${890+(i%22)*13}" y="${150+Math.floor(i/22)*13}" width="8" height="8" rx="2" fill="${colors[(i*17+Math.floor(i/22)*3)%5]}"/>`).join('')}`}
for(const [mode,dark] of [['light',false],['dark',true]])fs.writeFileSync(`${out}/header-${mode}.svg`,svg('',1280,420,headerBody(dark),dark));
cards.push({name:'header',title:'',w:1280,h:420});
card('about',1280,300,'ABOUT / git log',cfg.about.map((x,i)=>`<text x="60" y="${100+i*43}" font-size="18">* ${i===0?'(HEAD -&gt; main) ':''}${esc(x)}</text>`).join(''));
card('stack',1280,240,'STACK',cfg.stack.map((x,i)=>`<rect class="sq" x="${35+(i%8)*155}" y="${85+Math.floor(i/8)*72}" width="130" height="50" rx="9" fill="#A8CCF2"/><text x="${45+(i%8)*155}" y="${116+Math.floor(i/8)*72}" font-size="15">${esc(x)}</text>`).join(''));
card('stats',630,260,'GITHUB STATS',`<text x="35" y="100">${live.sample?'Sample data':''}</text>${[['Commits',commits],['PRs',prs],['Issues',issues],['Stars',stars],['Repos',repos]].map(([n,v],i)=>`<text x="35" y="${140+i*23}">${n}: ${v}</text>`).join('')}`);
card('languages',630,260,'LANGUAGES',`${Object.keys(live.languages??{}).length?Object.entries(live.languages).slice(0,5).map(([name,count],j)=>`<text x="35" y="${95+j*27}" font-size="14">${esc(name)}  ${count}%</text>`).join(''): '<text x="35" y="94" font-size="14">Sample data · Python 46% · Go 24% · JavaScript 18%</text>'}${Array.from({length:100},(_,i)=>`<rect class="sq" style="animation-delay:${(i%10)*.035}s" x="${350+(i%10)*20}" y="${70+Math.floor(i/10)*17}" width="13" height="13" rx="3" fill="${colors[i%7===0?3:i%3===0?2:0]}"/>`).join('')}`);
card('streak',1280,260,'CONTRIBUTION YEAR',`${live.sample||!fs.existsSync(dataPath)?'<text x="35" y="96" font-size="13" fill="[[MUTED]]">Sample data · calendar preview</text>':''}${Array.from({length:364},(_,i)=>`<rect class="sq" style="animation-delay:${i%53*.01}s" x="35 ${(i%52)*19+35}" y="${86+Math.floor(i/52)*19}" width="13" height="13" rx="3" fill="${colors[(i*7+Math.floor(i/13))%5]}"/>`).join('')}<text x="1040" y="130" font-size="14">Total ${live.contributions??'—'}</text><text x="1040" y="160" font-size="14">Current ${live.currentStreak??'—'} days</text><text x="1040" y="190" font-size="14">Longest ${live.longestStreak??'—'} days</text>`);
card('projects-heading',1280,100,'SELECTED PROJECTS','');
cfg.projects.forEach((p,i)=>card(`project-${i+1}`,630,260,p.name,`<a href="${p.url}"><text x="35" y="100" font-size="14">${esc(p.description.slice(0,75))}…</text><text x="35" y="150" font-size="14">${esc(p.tags.join(' · '))}</text></a>`));
cfg.links.forEach((l,i)=>card(`link-${i+1}`,300,90,l.label,`<text x="32" y="68">${esc(l.label)} ↗</text>`));
card('footer',1280,130,'git push origin main','<text x="35" y="95">Everything up-to-date</text>');
let md=`# ${cfg.name}\n\n`;
function pic(n,alt,w){return `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" width="${w}" alt="${alt}"></picture>`}
md+=pic('header','Adith, backend developer', '100%')+'\n\n'+pic('about','About Adith, shown as a git log','100%')+'\n\n'+pic('stack','Backend technology stack','100%')+'\n\n';
md+=`<p>${pic('stats','GitHub statistics','49%')} ${pic('languages','Programming languages','49%')}</p>\n\n`+pic('streak','Contribution streak','100%')+'\n\n'+pic('projects-heading','Selected projects','100%')+'\n\n';
for(let i=1;i<=4;i+=2) md+=`<p>${pic(`project-${i}`,cfg.projects[i-1].name,'49%')} ${pic(`project-${i+1}`,cfg.projects[i].name,'49%')}</p>\n\n`;
md+='<p>'+cfg.links.map((_,i)=>pic(`link-${i+1}`,cfg.links[i].label,'23%')).join(' ')+'</p>\n\n'+pic('footer','Everything up-to-date','100%');
fs.writeFileSync('README.md',md);
