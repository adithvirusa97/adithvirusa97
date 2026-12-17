import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/'){
    const names=fs.readdirSync(path.join(root,'profile/cards')).filter(n=>n.endsWith('-light.svg'));
    const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Adith · Profile cards</title><style>*{box-sizing:border-box}body{margin:0;background:#e8e1dc;color:#222;font:16px system-ui}main{max-width:1320px;margin:auto;padding:24px}h1{font-size:26px}section{background:#fff;border-radius:18px;padding:18px;margin:22px 0 32px;box-shadow:0 8px 28px #24100f15}h2{font-size:15px;color:#765f5b;margin:0 0 14px}.themes{display:grid;grid-template-columns:1fr 1fr;gap:16px}.theme{padding:12px;border-radius:12px;background:#f5f1ed}.theme.dark{background:#211719;color:#fff}.theme label{display:block;font-size:12px;margin:0 0 8px;color:#796b68}.theme.dark label{color:#b8a8a5}img{display:block;width:100%;height:auto;border-radius:10px}@media(max-width:760px){.themes{grid-template-columns:1fr}}</style><main><h1>Adith · GitHub profile cards</h1><p>Cards are shown at half scale on wider screens. Each pair compares the light and dark SVG at the same width.</p>${names.map(n=>{let id=n.replace('-light.svg','');return `<section><h2>${id.replaceAll('-',' ')}</h2><div class="themes"><div class="theme"><label>LIGHT</label><img src="/cards/${id}-light.svg" alt="${id} light card"></div><div class="theme dark"><label>DARK</label><img src="/cards/${id}-dark.svg" alt="${id} dark card"></div></div></section>`}).join('')}</main>`;
    res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);return;
  }
  if(url.pathname.startsWith('/cards/')){const f=path.basename(url.pathname);const p=path.join(root,'profile/cards',f);if(fs.existsSync(p)){res.writeHead(200,{'content-type':'image/svg+xml'});fs.createReadStream(p).pipe(res);return}}
  res.writeHead(404);res.end('Not found');
});
const port=Number(process.env.PORT||4173);server.listen(port,'0.0.0.0',()=>console.log(`Profile preview: http://localhost:${port}`));
