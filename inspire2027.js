// Wales 3D 2027 top layer — HMLR INSPIRE index polygons (owner 2 Jan 2027).
// Indicative extent / general boundaries only — NOT title, not the legal
// boundary. Data: data/inspire2027.json (tools/build_inspire2027.py),
// official Vale of Glamorgan GML clipped to tour extent, OGL attribution
// in modal. H3 res10 wireframe toggle; skewer pierce hexes ringed.
// Landmarks never move; WA231076+WA240304 amalgamated 1987 noted, title
// numbers not in INSPIRE and not inferred. Parcel A/B distinct.
const SKEWER_COLOURS = { farmhouse:0xff2d55, barn_west:0x00c853, church:0xb388ff, ely_ubend:0x2196f3 };
function boot(){
  const W=window.__w3d, root=document.getElementById('w3d');
  if(!W||!root||!W.world?.anchors?.tymawr||!W.scene) return false;
  const {THREE,scene}=W; const [hx,hz]=W.world.anchors.tymawr;
  fetch(new URL('data/inspire2027.json?v=0.71.5',import.meta.url).href)
   .then(r=>r.ok?r.json():null).then(data=>{
    if(!data) return;
    const group=new THREE.Group(); group.name='inspire2027-top-layer';
    group.position.set(hx,0,hz); scene.add(group);
    const polyMat=new THREE.LineBasicMaterial({color:0xffd54f,transparent:true,opacity:.95,depthWrite:false});
    const pts=[];
    for(const p of data.polygons){const r=p.ring_offsets_m;
      for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];pts.push(a[0],0,a[1],b[0],0,b[1]);}}
    if(pts.length){const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      const lines=new THREE.LineSegments(g,polyMat);lines.name='inspire2027-polygons';lines.renderOrder=96;group.add(lines);}
    // H3 res10 wireframe (toggle, default on in Interactive)
    const hpts=[];
    for(const ring of Object.values(data.h3.res10_rings||{}))
      for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];hpts.push(a[0],.5,a[1],b[0],.5,b[1]);}
    const hg=new THREE.BufferGeometry();
    hg.setAttribute('position',new THREE.Float32BufferAttribute(hpts,3));
    const hmat=new THREE.LineBasicMaterial({color:0x00e5ff,transparent:true,opacity:.35,depthWrite:false});
    const hlines=new THREE.LineSegments(hg,hmat);hlines.name='inspire2027-h3-res10';hlines.renderOrder=95;group.add(hlines);
    for(const p of data.skewers){const rp=[];const ring=p.ring_res11;
      for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];rp.push(a[0],1.5,a[1],b[0],1.5,b[1]);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));
      const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:SKEWER_COLOURS[p.skewer],transparent:true,opacity:.98,depthTest:false}));
      l.name='inspire2027-pierce-'+p.skewer;l.renderOrder=99;group.add(l);}
    // Control: 2027 toggle + opacity + H3 wireframe toggle + details modal.
    const bar=document.createElement('div');bar.id='w3dinspire2027';
    bar.style.cssText='position:absolute;left:10px;bottom:96px;z-index:40;background:rgba(10,14,20,.82);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:8px 10px;font:12px system-ui;max-width:240px';
    bar.innerHTML='<label><input type="checkbox" id="ins27on" checked> <b>2027 INSPIRE</b></label>'+
      '<div style="opacity:.85">Indicative extent · general boundaries — not title</div>'+
      '<label>Opacity <input type="range" id="ins27op" min="0" max="100" value="95"></label>'+
      '<label><input type="checkbox" id="ins27h3" checked> H3 res 10 wireframe</label>'+
      '<button type="button" id="ins27info" style="display:block;margin-top:4px">Map details · source</button>';
    root.appendChild(bar);
    const modal=document.createElement('div');modal.id='w3dinspire2027modal';
    modal.style.cssText='display:none;position:absolute;left:10px;bottom:230px;z-index:41;background:rgba(10,14,20,.94);color:#fff;border-radius:12px;padding:12px;font:12px system-ui;max-width:min(420px,92vw);max-height:60vh;overflow:auto';
    const pierce=data.skewers.map(p=>p.name+' ['+p.offset_m.join(', ')+' m] res10 '+p.cell_res10+' · res11 '+p.cell_res11).join('<br>');
    modal.innerHTML='<b>2027 · HMLR INSPIRE index polygons</b><br>'+data.meta.notes.join('<br>')+
      '<br><br>Polygons clipped: '+data.polygon_count+' · H3 res10 cells '+data.h3.res10_cell_count+
      ' · res11 '+data.h3.res11_cell_count+' ('+data.h3.counts_basis+')<br><br>'+pierce+
      '<br><br><a style="color:#8fd3ff" href="'+data.meta.source_url+'" target="_blank" rel="noopener">Source: HM Land Registry INSPIRE Index Polygons</a>'+
      '<br>'+data.meta.attribution.join('<br>')+
      '<br><a style="color:#8fd3ff" href="'+data.meta.conditions_url+'" target="_blank" rel="noopener">OGL conditions</a>'+
      '<br><button type="button" id="ins27close">Close</button>';
    root.appendChild(modal);
    bar.querySelector('#ins27on').addEventListener('change',e=>group.visible=e.target.checked);
    bar.querySelector('#ins27op').addEventListener('input',e=>{polyMat.opacity=e.target.value/100;});
    bar.querySelector('#ins27h3').addEventListener('change',e=>hlines.visible=e.target.checked);
    bar.querySelector('#ins27info').addEventListener('click',()=>modal.style.display='block');
    modal.querySelector('#ins27close').addEventListener('click',()=>modal.style.display='none');
    root.dataset.inspire2027=data.meta.status+':polygons'+data.polygon_count+':res10_'+data.h3.res10_cell_count+':res11_'+data.h3.res11_cell_count;
    window.__w3dInspire2027={status:data.meta.status,polygons:data.polygon_count,
      res10:data.h3.res10_cell_count,res11:data.h3.res11_cell_count,skewers:data.skewers,
      drift:data.modern_reference_drift};
    // Follow top of exploded stack (above 2022), never move landmarks.
    (function follow(){requestAnimationFrame(follow);
      const top=window.__w3dMapLayers?.planes?.[0];
      if(top?.layer) group.position.y=(top.layer.position?.y||0)+18;})();
   }).catch(()=>{});
  return true;
}
if(!boot()){const t=setInterval(()=>{if(boot())clearInterval(t);},400);setTimeout(()=>clearInterval(t),20000);}
