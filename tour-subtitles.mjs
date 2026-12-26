// Preserve source qualifiers instead of truncating a longer sentence.
const shortEnglish = Object.freeze({
  e1544cogangrant: 'Cardiff Records dates Henry VIII’s grant of Cogan manor to Sir George Herbert.',
  e1793: 'Earl of Bute buys the manors of Llandough, Cogan and Kibbor-and-Cardiff (White Friars) from Calvert Richard Jones for £19,000: lordship and chief rents pass, Great House freehold not named.',
  e1877: 'A catalogue lists a Bute agreement; its instrument and terms remain unverified.',
  e1953rent: 'The Court of Appeal records Frederick Buckler’s last rent payment under an arrears judgment.',
  e1961: 'The woodland register cites a three-party deed involving Western Ground Rents and Cardiff Corporation.',
  e1979: 'No dated record is held; records either side place Mary Williams in the farmhouse.',
  e1974: 'BP offers Mary Williams rent-free occupation; the court later treats it as a licence.',
  e1982: 'The Court of Appeal dates BP Properties’ registration of the whole farm to November 1982.',
  e1983fire: 'The South Wales Echo reports a fire at the archaeological trust’s warehouse.',
  e1987: 'The Court of Appeal rules on possession of the farmhouse and garden.',
  e1992res: 'The council approves detailed plans for 20 homes under the 1990 outline permission.'
});
export function countSubtitleWords(value) { return (value.match(/[\p{L}\p{N}]+(?:[’'][\p{L}\p{N}]+)*/gu) || []).length; }
function fits(value) { return typeof value === 'string' && countSubtitleWords(value) > 0 && countSubtitleWords(value) <= 15; }
export function chooseSubtitle(event, episode, language, localizedTitle) {
  if (language !== 'en' && fits(localizedTitle)) return { text: localizedTitle.trim(), lang: language };
  const options = [episode.caption, shortEnglish[event.id], episode.summary, episode.title, event.title];
  const text = options.find(fits) || 'See this event in the tour reader.';
  return { text: text.trim(), lang: 'en' };
}
