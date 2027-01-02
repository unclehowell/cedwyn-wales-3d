// Wales 3D v0.71.0 — parcel books (owner 29 Dec 23:22).
// Each numbered parcel has four ledgers: manorial/lordship, freehold,
// virtual freehold/rent/tenant, occupancy. Named where held, evidence
// status grey unproved / amber suspected / green confirmed. Select a
// parcel marker or parcel polygon on the tour -> book opens; select a
// line item -> catalogue record modal. Seed: data/parcel-books.json,
// held register/catalogue slice only, GAP/grey where unknown.
const STATUS = { grey:'#8a8a8a', amber:'#e8a33d', green:'#3fae5a', 'grey-unproved':'#8a8a8a', 'amber-suspected':'#e8a33d', 'green-confirmed':'#3fae5a' };
const LEDGERS = [['manorial_lordship','Lord / manorial'],['freehold','Freeholder'],['virtual_freehold_tenant','Tenant / virtual freeholder'],['occupancy','Occupier']];
function boot(){
  const W = window.__w3d, root = document.getElementById('w3d');
  if(!W || !root || !W.world?.anchors?.tymawr) return false;
  const { THREE, scene, camera, hAt } = W;
  const [hx,hz] = W.world.anchors.tymawr, houseY = hAt?hAt(hx,hz):0;
  const style=document.createElement('style');
  style.textContent=`#w3dparcelbook{position:fixed;right:calc(env(safe-area-inset-right) + 10px);top:calc(env(safe-area-inset-top) + 118px);z-index:1001;width:min(340px,calc(100vw - 20px));max-height:calc(100dvh - 210px);overflow:auto;background:rgba(10,16,26,.97);color:#eef;border:1px solid #3a4a61;border-radius:12px;padding:12px;font:500 13px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}
  #w3dparcelbook[hidden],#w3drecordmodal[hidden]{display:none!important}
  #w3dparcelbook h3{margin:0 28px 4px 0;font-size:16px}#w3dparcelbook .sub{color:#aebfd6;font-size:12px;margin-bottom:8px}
  #w3dparcelbook .ledger{margin:10px 0 4px;font-weight:800;color:#ffe9a8}
  #w3dparcelbook button.item{display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:#182335;color:#fff;border:1px solid #33445e;border-radius:8px;padding:8px;margin:4px 0;cursor:pointer;font:600 13px system-ui,sans-serif}
  #w3dparcelbook .dot{flex:0 0 auto;width:14px;height:14px;border-radius:50%}
  #w3dparcelbook .era{margin-left:auto;color:#aebfd6;font-size:12px}
  #w3dparcelbook .close{position:sticky;float:right;z-index:2;top:0}#w3drecordmodal .close{position:absolute;top:6px;right:6px;width:36px;height:36px;border-radius:8px;border:1px solid #5f708c;background:#2b3648;color:#fff;font-size:20px;cursor:pointer}
  #w3drecordmodal{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:1002;width:min(420px,calc(100vw - 24px));background:rgba(10,16,26,.98);color:#eef;border:1px solid #3a4a61;border-radius:12px;padding:16px;font:500 14px/1.5 system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.6)}
  #w3drecordmodal a{color:#ffe9a8}`;
  document.head.append(style);
  const book=document.createElement('div'); book.id='w3dparcelbook'; book.hidden=true;
  book.setAttribute('role','dialog'); book.setAttribute('aria-label','Parcel book');
  const modal=document.createElement('div'); modal.id='w3drecordmodal'; modal.hidden=true;
  modal.setAttribute('role','dialog'); modal.setAttribute('aria-label','Catalogue record');
  root.append(book, modal);
  let data=null;
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function openRecord(item, parcel){
    modal.innerHTML=`<button class="close" aria-label="Close">×</button><h3 style="margin:0 28px 6px 0">${esc(item.name||'GAP — not held')}</h3>
    <p>Parcel ${parcel.number}${parcel.name?' · '+esc(parcel.name):''} · ${esc(item.ledgerLabel||'')} · ${esc(item.era||item.era_year||'era not held')}</p>
    <p><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${STATUS[item.status]||STATUS.grey}"></span> ${esc(item.statusLabel||item.status||'unproved')}</p>
    <p>${esc(item.evidence||item.note||'No supporting evidence held yet — GAP.') + (item.settling_record?'<br>Settling record: '+esc(item.settling_record):'')}</p>
    <p>Source database: ${esc(item.source_db||'catalogue')} · record status: ${esc(item.record_status||'catalogue evidence')}</p>
    ${(item.catalogue_id||item.catalogue_record_id)?`<p>Catalogue record: <a href="https://bucklerfamily.estate/catalogue/?id=${encodeURIComponent(item.catalogue_id||item.catalogue_record_id)}" target="_blank" rel="noopener">${esc(item.catalogue_id||item.catalogue_record_id)}</a></p>`:'<p>No catalogue record linked yet.</p>'}`;
    modal.hidden=false;
    modal.querySelector('.close').onclick=()=>{modal.hidden=true;};
  }
  function openBook(parcel, eraYear){
    const era = eraYear ? ` · era ${eraYear}` : '';
    let html=`<button class="close" aria-label="Close parcel book">×</button><h3>Parcel ${parcel.number}${parcel.name?' · '+esc(parcel.name):''}</h3>
    <div class="sub">${esc(parcel.source||'numbered parcel')}${era}<br>Grey unproved · amber suspected · green confirmed</div>`;
    for(const [key,label] of LEDGERS){
      html+=`<div class="ledger">${label}</div>`;
      const items=(parcel.ledgers?.[key]||[]).filter(it=>!eraYear||!it.year||(it.year||it.era_year)<=eraYear);
      const shown=items.length?items:[{name:'GAP — not held',status:'grey',statusLabel:'unproved',era:'',evidence:'No holder held for this ledger yet.'}];
      shown.forEach((it,i)=>{ html+=`<button class="item" data-ledger="${key}" data-i="${i}"><span class="dot" style="background:${STATUS[it.status]||STATUS.grey}"></span>${esc(it.name||'GAP')}<span class="era">${esc(it.era||it.era_year||'')}</span></button>`; });
      parcel['_shown_'+key]=shown;
    }
    book.innerHTML=html; book.hidden=false;
    book.querySelector('.close').onclick=()=>{book.hidden=true; modal.hidden=true;};
    book.querySelectorAll('button.item').forEach(b=>b.onclick=()=>{
      const it=parcel['_shown_'+b.dataset.ledger][Number(b.dataset.i)];
      openRecord({...it, ledgerLabel:LEDGERS.find(l=>l[0]===b.dataset.ledger)[1]}, parcel);
    });
    root.dataset.parcelBook=String(parcel.number);
  }
  window.__w3dParcelBook={open:(n,era)=>{const p=[...(data?.centre_parcels||[]),...(data?.parcels||[])].find(x=>String(x.number)===String(n)); if(p)openBook(p,era);}, get count(){return (data?.parcels?.length||0)+(data?.centre_parcels?.length||0);}};
  fetch(new URL('data/parcel-books.json?v=0.71.2', import.meta.url).href)
    .then(r=>r.ok?r.json():null).then(d=>{
      if(!d) return; data=d; root.dataset.parcelBooks=String(d.parcels.length+(d.centre_parcels?.length||0));
      const launch=document.createElement('div'); launch.id='w3dabbooks';
      launch.style.cssText='position:fixed;right:calc(env(safe-area-inset-right) + 10px);top:calc(env(safe-area-inset-top) + 66px);z-index:1000;display:flex;gap:6px';
      (d.centre_parcels||[]).forEach(cp=>{const btn=document.createElement('button');btn.textContent='Parcel '+cp.number+' book';
        btn.style.cssText='min-height:40px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,233,168,.7);background:rgba(8,14,24,.9);color:#ffe9a8;font:800 13px system-ui,sans-serif;cursor:pointer';
        btn.onclick=()=>openBook(cp); launch.append(btn);});
      root.append(launch);
      // Numbered parcel markers at held centroids, clickable.
      const group=new THREE.Group(); group.name='parcel-book-markers'; scene.add(group);
      const markers=[];
      for(const p of d.parcels){
        if(!p.centroid_xz) continue;
        const cv=document.createElement('canvas'); cv.width=cv.height=128;
        const g=cv.getContext('2d'); g.fillStyle='#101722'; g.beginPath(); g.arc(64,64,58,0,7); g.fill();
        g.strokeStyle='#ffe9a8'; g.lineWidth=8; g.stroke();
        g.fillStyle='#ffe9a8'; g.font='900 52px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle';
        g.fillText(String(p.number),64,68);
        const m=new THREE.Mesh(new THREE.PlaneGeometry(22,22),
          new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false,side:THREE.DoubleSide}));
        m.rotation.x=-Math.PI/2;
        m.position.set(hx+p.centroid_xz[0], houseY+14, hz+p.centroid_xz[1]);
        m.renderOrder=93; m.name='parcel-marker-'+p.number; m.userData.parcelNumber=p.number;
        group.add(m); markers.push(m);
      }
      const ray=new THREE.Raycaster(), ptr=new THREE.Vector2();
      let downAt=0,downX=0,downY=0;
      root.addEventListener('pointerdown',e=>{downAt=performance.now();downX=e.clientX;downY=e.clientY;},{passive:true});
      root.addEventListener('pointerup',e=>{
        if(performance.now()-downAt>400||Math.hypot(e.clientX-downX,e.clientY-downY)>8) return;
        if(e.target.closest('#w3dparcelbook,#w3drecordmodal,#w3dmaprail,#w3drailslider,#w3dmapdrop,#tlbar,button,a,input,select')) return;
        const r=root.getBoundingClientRect();
        ptr.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1);
        ray.setFromCamera(ptr,camera);
        const flagTargets=[]; scene.traverse(o=>{const mm=/^marker-flag-(\d+)$/.exec(o.name||''); if(mm&&Number(mm[1])<=38){o.userData.parcelNumber=Number(mm[1]); flagTargets.push(o);}});
        const hits=ray.intersectObjects([...flagTargets,...markers],false).sort((a,b)=>{const pa=a.object.getWorldPosition(new THREE.Vector3()).project(camera),pb=b.object.getWorldPosition(new THREE.Vector3()).project(camera); return Math.hypot(pa.x-ptr.x,pa.y-ptr.y)-Math.hypot(pb.x-ptr.x,pb.y-ptr.y);});
        if(hits.length){ const p=d.parcels.find(x=>x.number===hits[0].object.userData.parcelNumber); if(p) openBook(p); return; }
        // Parcel polygons on map layers: open nearest numbered parcel book for that era.
        const polys=[]; scene.traverse(o=>{if(o.userData?.parcelBook)polys.push(o);});
        const ph=ray.intersectObjects(polys,false);
        if(ph.length){ const pb=ph[0].object.userData.parcelBook;
          const p=d.parcels[pb.parcelIndex-1]||d.parcels[0]; if(p) openBook(p,pb.year); }
      },{passive:true});
    }).catch(()=>{});
  addEventListener('keydown',e=>{if(e.key==='Escape'){book.hidden=true; modal.hidden=true;}});
  return true;
}
const iv=setInterval(()=>{try{if(boot())clearInterval(iv);}catch(e){clearInterval(iv);console.warn('parcel books:',e);}},300);
setTimeout(()=>clearInterval(iv),60000);
