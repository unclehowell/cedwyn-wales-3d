// Reading list = the same stops as playback, page count and data/slice.json
// (280). Previously built from the 237-event base timeline, so the expanded
// list disagreed with the tour. Slice stops carry when+line for every stop.
const host = document.querySelector('#wales-reading');
const details = document.querySelector('#wales-reading-events');
const status = document.querySelector('#wales-reading-status');
const list = document.querySelector('#wales-reading-list');
let pending = false;
async function loadReading() {
  if (pending || list.childElementCount || !details.open) return;
  pending = true;
  status.textContent = 'Loading the tour events…';
  try {
    const slice = await (await fetch('data/slice.json')).json();
    const stops = slice.stops || [];
    if (!stops.length) throw new Error('No stops in slice');
    const fragment = document.createDocumentFragment();
    for (const stop of stops) {
      const row = document.createElement('li');
      const title = document.createElement('strong');
      const text = document.createElement('p');
      title.textContent = stop.when || '';
      text.textContent = stop.line || '';
      row.append(title, text);
      for (const link of stop.catalogue_links || []) { const a=document.createElement('a'); a.href=link; a.textContent='Catalogue record '+(link.split('id=')[1]||''); a.rel='noopener'; row.append(a); }
      fragment.append(row);
    }
    list.append(fragment);
    status.textContent = '';
    host.dataset.readingCount = String(stops.length);
  } catch {
    status.textContent = 'The event list could not load. Close and reopen it to try again.';
  } finally { pending = false; }
}
details.addEventListener('toggle', loadReading);
function openReading() { if (location.hash === '#wales-reading') { details.open = true; host.querySelector('h2').focus({preventScroll:true}); host.scrollIntoView({block:'start', behavior:'instant'}); } }
addEventListener('hashchange', openReading);
openReading();
