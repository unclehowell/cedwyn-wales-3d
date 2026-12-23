import { getTourData } from './weekly-tour-data.js?v=1';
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
    const {timeline, revival} = await getTourData();
    if (revival?.schema !== 'wales-revival-tour/1' || timeline.events.some(({id}) => !revival.events?.[id]?.summary)) throw new Error('Matching event summaries unavailable');
    const fragment = document.createDocumentFragment();
    for (const event of timeline.events) {
      const revision = revival?.events?.[event.id];
      const row = document.createElement('li');
      const title = document.createElement('strong');
      const text = document.createElement('p');
      title.textContent = revision?.title ? `${revision.spokenDate || event.date} · ${revision.title}` : event.title;
      text.textContent = revision?.summary || revision?.speech || event.text || '';
      row.append(title, text);
      if (event.text || event.sources?.length || revision?.checkedSources?.length) {
        const evidence = document.createElement('details');
        const label = document.createElement('summary'); label.textContent = 'Sources and evidence notes'; evidence.append(label);
        if (event.text) { const note = document.createElement('p'); note.textContent = event.text; evidence.append(note); }
        const sources = [...(revision?.checkedSources || []), ...(event.sources || [])];
        if (sources.length) {
          const links = document.createElement('ul');
          for (const source of sources) {
            const item = document.createElement('li'); item.textContent = source.t;
            if (source.u) {
              const href = new URL(source.u, location.href);
              if (['https:', 'http:'].includes(href.protocol)) {
                const link = document.createElement('a'); link.href = href.href; link.textContent = source.t;
                item.replaceChildren(link);
              }
            }
            links.append(item);
          }
          evidence.append(links);
        }
        row.append(evidence);
      }
      fragment.append(row);
    }
    list.append(fragment);
    status.textContent = '';
  } catch {
    status.textContent = 'The event list could not load. Close and reopen it to try again.';
  } finally { pending = false; }
}
details.addEventListener('toggle', loadReading);
function openReading() { if (location.hash === '#wales-reading') { details.open = true; host.querySelector('h2').focus({preventScroll:true}); host.scrollIntoView({block:'start', behavior:'instant'}); } }
addEventListener('hashchange', openReading);
openReading();
