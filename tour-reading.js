import { getTourData } from './weekly-tour-data.js?v=1';
const host = document.querySelector('#wales-reading');
const details = document.querySelector('#wales-reading-events');
const status = document.querySelector('#wales-reading-status');
const list = document.querySelector('#wales-reading-list');
let pending = false;
const ONE_LINE = { e1667: 'It is believed from later accounts that this year of 1667 is when the Williams family\u2019s occupation of Great House began.', e1916: 'The family\u2019s yearly Bute estate tenancy is believed from later accounts to date from 1916.', e1928: 'It is believed from later accounts that the family made its last rent payment in 1928.', e1938: 'The eastern-fields interest is conveyed to Western Ground Rents.', e1974plea: 'A possession hearing is adjourned.', e1974: 'BP offers Mary Williams rent-free occupation.', e1793: 'Earl of Bute buys the manors of Llandough, Cogan and Kibbor-and-Cardiff (White Friars) from Calvert Richard Jones for £19,000: lordship and chief rents pass, Great House freehold not named.' };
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
      text.textContent = ONE_LINE[event.id] || revision?.summary || '';
      row.append(title, text);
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
