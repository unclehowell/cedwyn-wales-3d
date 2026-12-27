// Wales 3D v0.44.0 — DataMapWales LiDAR test layers (DTM / DSM / hillshade).
// Real Welsh Government LiDAR 2020-2023 1m COGs clipped to Llandough/Dinas
// Powys (EPSG:27700 x315500-318500, y170500-173500), OGL v3.0.
// White-polygon test: nodata in this clip is 0.0% in all three products, so
// the pale polygon in the earlier viewer screenshot was missing/unrendered
// viewer segments, not terrain and not a structure. Any missing data is
// rendered magenta-hatched, never terrain-coloured. Giant structures: unproved.
// Sources: https://datamap.gov.wales/maps/lidar-viewer/
//   https://dmwproductionblob.blob.core.windows.net/cogs/lidar/wales_dtm_16bit_cog.tif
//   https://dmwproductionblob.blob.core.windows.net/cogs/lidar/wales_dsm_16bit_cog.tif
//   https://dmwproductionblob.blob.core.windows.net/cogs/dtm_1m_wales_hillshade_2020_23_cubic_cog.tif
import { LIDAR_IMAGES } from './lidar-data.js?v=0.44.0';
const INFO = {
  dtm: ['LiDAR DTM — bare-earth terrain', 'Ground only: buildings and trees removed. Elevation 4–94 m in this clip.'],
  dsm: ['LiDAR DSM — surface features', 'Ground plus buildings, trees and other surface objects. Elevation 4–111 m in this clip.'],
  hillshade: ['LiDAR hillshade — shaded terrain', 'DTM relief shading; slopes and earthworks, not heights.'],
};
let overlay = null;
function ensure(root) {
  if (overlay) return overlay;
  const st = document.createElement('style');
  st.textContent = `#w3dlidar{position:absolute;inset:0;z-index:41;background:#101418;display:none}
  #w3dlidar.on{display:block} #w3dlidar img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
  #w3dlidar .lidlabel{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 34px);z-index:2;color:#10231a;
  background:rgba(255,255,255,.94);border:1px solid #9db8a4;border-radius:10px;padding:8px 10px;
  font:600 13px system-ui,sans-serif;max-width:min(640px,88vw);line-height:1.45}
  #w3dlidar .lidlabel a{color:#0b5cad} #w3dlidar .sw{display:inline-block;width:14px;height:14px;vertical-align:-2px;
  border:1px solid #333;background:repeating-linear-gradient(45deg,#f0f 0 3px,#5a005a 3px 7px)}`;
  document.head.append(st);
  overlay = document.createElement('div'); overlay.id = 'w3dlidar';
  overlay.innerHTML = '<img alt="DataMapWales LiDAR layer clipped to Llandough and Dinas Powys"><div class="lidlabel"></div>';
  root.append(overlay); return overlay;
}
function show(kind) {
  const root = document.getElementById('w3d'); if (!root || !INFO[kind]) return;
  const o = ensure(root); o.classList.add('on'); o.dataset.lidar = kind;
  o.querySelector('img').src = LIDAR_IMAGES[kind];
  o.querySelector('.lidlabel').innerHTML =
    '<b>' + INFO[kind][0] + '</b> · Llandough / Dinas Powys 3 km clip · ' + INFO[kind][1] +
    '<br><span class="sw"></span> Missing data (magenta hatch) — none in this clip (0.0% nodata in DTM, DSM and hillshade), ' +
    'so the white polygon in the earlier screenshot was missing/unrendered viewer segments: absence of data, not terrain, not a structure. ' +
    'Claimed giant structures remain <b>unproved</b>.' +
    '<br>Source: <a href="https://datamap.gov.wales/maps/lidar-viewer/" target="_blank" rel="noopener">DataMapWales LiDAR viewer</a> · ' +
    'Welsh Government LiDAR 2020–2023, 1 m, OGL v3.0. Choose a level to return to the tour.';
}
function hide() { if (overlay) overlay.classList.remove('on'); }
window.__w3dLiDAR = { show, hide, kinds: Object.keys(INFO) };
export { show, hide };
