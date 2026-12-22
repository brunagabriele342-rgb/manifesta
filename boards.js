let cur=null,view=null,editing=false,barm=null,urls={};
const B=()=>S.boards??=[],board=id=>B().find(b=>b.id===id);
const PAL={Card:'--card',Mint:'--primary',Peach:'--secondary',Soft:'--background'};
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('manifesta-media',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=()=>no(o.error);
o.onsuccess=()=>{const db=o.result,t=db.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>{db.close();no(t.error)}}});
async function source(im){if(im.url)return im.url;if(!urls[im.id]){const f=await idb('readonly',s=>s.get(im.id));if(f)urls[im.id]=URL.createObjectURL(f)}return urls[im.id]||''}
const all=()=>B().flatMap(b=>b.images);
function hydrate(){document.querySelectorAll('img[data-img]').forEach(async el=>{const im=all().find(i=>i.id===el.dataset.img);if(im)el.src=await source(im).catch(()=>'')})}
const bb=(a,t,id='')=>`<button data-b="${a}" data-id="${id}">${t}</button>`;
const bdel=(a,id)=>bb(a,barm===a+id?'Tap again to delete':'Delete',id);
const pic=(i,cls='')=>`<img class="${cls}" data-img="${i.id}" alt="${esc(i.title||'Vision board image')}">`;
const cover=b=>b.images.find(i=>i.id===b.cover)||b.images[0];
const tile=b=>`<button class="tile" data-b="open" data-id="${b.id}" style="background:var(${b.color||'--card'})">${cover(b)?pic(cover(b),'cv'):'<span class="cv">🖼️</span>'}<b>${esc(b.title)}</b><small>${b.images.length} images, ${new Date(b.at).toLocaleDateString('en-US')}</small></button>`;

function boards(){const b=board(cur);
if(!b)return card(`<h2>Vision Boards</h2><input id="bt" aria-label="Board title" placeholder="Name a new board">${bb('new','Create board')}<p class="r">${['My Desired Life','My Dream Home','Travel & Germany','Self-Concept'].map(n=>bb('quick',n,n)).join('')}</p>`)+(B().length?`<div class="grid">${B().map(tile).join('')}</div>`:card('<p class="m">Your first board is waiting. Name it and fill it with what your life looks like from the end.</p>'));
const sel=S.assumptions.map(a=>`<option value="${a.id}" ${b.link===a.id?'selected':''}>${esc(a.text)}</option>`).join('');
return `<p>${bb('back','‹ All boards')} ${bb('edit',editing?'Done':'Edit board')}</p><section class="c" style="background:var(${b.color||'--card'})"><h2>${esc(b.title)}</h2><p>${esc(b.desc)}</p>${editing?`<input data-bf="title" aria-label="Title" value="${esc(b.title)}"><textarea data-bf="desc" aria-label="Description" placeholder="Description">${esc(b.desc)}</textarea><p class="r">${Object.entries(PAL).map(([n,v])=>bb('color',n,v)).join('')}</p><label>Linked assumption<select data-bk="link"><option value="">None</option>${sel}</select></label><p class="r">${bb('week',S.weekBoard===b.id?'✓ Weekly focus':'Set as weekly focus')}${bb('month',S.monthBoard===b.id?'✓ Monthly focus':'Set as monthly focus')}${bdel('dboard',b.id)}</p>`:''}<label class="up">＋ Upload photos<input type="file" accept="image/*" multiple data-bk="files" hidden></label><input id="iu" type="url" aria-label="Image URL" placeholder="Or paste an image URL">${bb('url','Add from URL')}</section>`+(b.images.length?`<div class="mas">${b.images.map((i,n)=>`<button data-b="view" data-id="${n}">${pic(i)}${i.title?`<small>${esc(i.title)}</small>`:''}</button>`).join('')}</div>`:card('<p class="m">Upload your first images to begin this board.</p>'))}

function viewer(){let v=$('bv');if(!v){v=document.createElement('div');v.id='bv';document.body.append(v)}
const b=board(cur),i=b?.images[view];v.hidden=!i;if(!i)return;
v.innerHTML=`<div class="r">${bb('prev','‹ Previous')}${bb('close','✕ Close')}${bb('next','Next ›')}</div>${pic(i,'full')}<input data-bi="title" aria-label="Image title" placeholder="Title" value="${esc(i.title)}"><input data-bi="caption" aria-label="Caption" placeholder="Short caption" value="${esc(i.caption)}"><textarea data-bi="note" aria-label="Note" placeholder="What does this represent in your desired reality?">${esc(i.note)}</textarea><div class="r">${bb('earlier','Move earlier')}${bb('later','Move later')}${bb('cover',b.cover===i.id?'✓ Cover':'Set as cover')}${bb('bg','Use in subliminal')}${bdel('dimg',i.id)}</div>`;hydrate()}

function extra(t){const withPics=B().filter(b=>b.images.length);
if(t===0){const list=[S.weekBoard,S.monthBoard].map(board).filter(Boolean);const show=list.length?[...new Set(list)]:withPics.slice(0,1);return show.length?card(`<h2>Your visual focus</h2><div class="grid">${show.map(tile).join('')}</div>`):''}
if(t===5)return card(`<h2>My Desired Reality</h2><div class="grid">${withPics.slice(0,2).map(tile).join('')}</div>${bb('go','Open Vision Boards')}`);
if(t===3&&S.sub.bg)return card(`<p>A board photo is set as your subliminal background.</p>${bb('nobg','Remove background photo')}`);
return ''}

async function shrink(file){const im=await createImageBitmap(file),k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.8))}
const drop=ids=>ids.forEach(id=>idb('readwrite',s=>s.delete(id)).catch(()=>{}));
function newBoard(title){const b={id:uid(),title,desc:'',at:Date.now(),images:[]};B().push(b);cur=b.id}

document.addEventListener('click',async e=>{
if(e.target.closest('[data-a="start"]')){const i=all().find(i=>i.id===S.sub.bg),src=i?await source(i):'';$('ov').style.background=src?`center/cover url("${encodeURI(src)}")`:'';return}
const el=e.target.closest('[data-b]');if(!el)return;const{b:a,id}=el.dataset,b=board(cur),i=b?.images[view];say('');
if(a[0]==='d'&&barm!==a+id){barm=a+id;return view===null?render():viewer()}
barm=null;
if(a==='new'){const t=$('bt').value.trim();if(!t)return say('Name your board first.');newBoard(t)}
if(a==='quick')newBoard(id);
if(a==='open'){cur=id;tab=6;editing=false;scrollTo(0,0)}
if(a==='go'){tab=6;cur=null}
if(a==='back')cur=null;
if(a==='edit')editing=!editing;
if(a==='color')b.color=id;
if(a==='week'||a==='month'){const k=a+'Board';S[k]=S[k]===b.id?null:b.id}
if(a==='dboard'){drop(b.images.map(i=>i.id));S.boards=B().filter(x=>x!==b);cur=null}
if(a==='url'){const u=$('iu').value.trim();if(!/^https?:\/\//i.test(u))return say('Paste a full image link starting with https://');b.images.push({id:uid(),url:u})}
if(a==='view')view=+id;
if(a==='close')view=null;
if(a==='prev'||a==='next')view=(view+(a==='next'?1:-1)+b.images.length)%b.images.length;
if(a==='earlier'||a==='later'){const n=view+(a==='later'?1:-1);if(n>=0&&n<b.images.length){[b.images[view],b.images[n]]=[b.images[n],b.images[view]];view=n}}
if(a==='cover')b.cover=i.id;
if(a==='bg')S.sub.bg=i.id;
if(a==='nobg')S.sub.bg=null;
if(a==='dimg'){drop([i.id]);b.images.splice(view,1);view=null}
save();render();viewer()});
document.addEventListener('input',e=>{const{bf,bi}=e.target.dataset,b=board(cur);if(bf)b[bf]=e.target.value;else if(bi)b.images[view][bi]=e.target.value;else return;save()});
document.addEventListener('change',async e=>{const t=e.target,k=t.dataset.bk,b=board(cur);if(!k)return;
if(k==='link')b.link=t.value;
if(k==='files'){say('Adding photos…');let failed=0;for(const f of [...t.files]){try{const id=uid(),blob=await shrink(f);await idb('readwrite',s=>s.put(blob,id));b.images.push({id})}catch(err){failed++}}say(failed?failed+' photo(s) could not be saved. Check the format and free space.':'')}
save();render()});
