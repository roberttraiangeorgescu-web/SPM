'use strict';

const plans = {
  legs: {
    title: 'Picioare și piept', lines: ['Picioare', 'și piept.'], type: 'Forță', minutes: 75, icon: 'weight',
    focus: 'Mișcare controlată la coborâre. Alege o greutate cu care poți păstra aceeași tehnică.',
    blocks: [
      ['Încălzire', '15 min', 'Mobilizează articulațiile, apoi mergi sau aleargă ușor. Încheie cu mișcări fără greutate.'],
      ['Picioare', '1–2 serii / exercițiu', 'Genuflexiuni, îndreptări românești și ridicări pe vârfuri. Adaptează încărcarea și amplitudinea.'],
      ['Piept', '1–3 serii / exercițiu', 'Încălzește cu o greutate ușoară, apoi încearcă împinsul cu gantere sau fluturările.'],
      ['Brațe și abdomen', '1–3 serii / exercițiu', 'Extensii pentru triceps, flexii pentru biceps și exerciții abdominale controlate.'],
      ['Revenire', '5 min', 'Mișcare lentă și întinderi confortabile. Ia pauze între blocuri după nevoie.']
    ],
    exercises: ['Genuflexiuni', 'Îndreptări românești', 'Ridicări pe vârfuri', 'Împins cu gantere', 'Fluturări', 'Extensii triceps', 'Flexii biceps', 'Abdomene']
  },
  back: {
    title: 'Spate și umeri', lines: ['Spate', 'și umeri.'], type: 'Forță', minutes: 90, icon: 'weight',
    focus: 'Păstrează trunchiul stabil la ramat. Încheie seria cât încă poți controla mișcarea.',
    blocks: [
      ['Încălzire', '15 min', 'Începe cu mobilitate pentru articulații, apoi alergare ușoară și rotații controlate.'],
      ['Spate', '1–2 serii / exercițiu', 'Tracțiuni la helcometru, ramat cu gantera și tracțiuni inverse, cu pauze la nevoie.'],
      ['Umeri', '1–2 serii / exercițiu', 'Alege ridicări laterale, fluturări din aplecat sau împins cu gantere deasupra capului.'],
      ['Biceps și trunchi', '1–3 serii / exercițiu', 'Flexii alternate, dead bug și crunch controlat. Oprește-te când tehnica începe să se schimbe.'],
      ['Revenire', '5 min', 'Încheie cu mișcări line și întinderi confortabile.']
    ],
    exercises: ['Tracțiuni la helcometru', 'Ramat cu gantera', 'Tracțiuni inverse', 'Ridicări laterale', 'Fluturări din aplecat', 'Împins deasupra capului', 'Flexii alternate', 'Dead bug', 'Crunch controlat']
  },
  circuit: {
    title: 'Circuit de sâmbătă', lines: ['Circuit de', 'sâmbătă.'], type: 'Circuit', minutes: 60, icon: 'run',
    focus: 'Alege un ritm sustenabil. Alternează efortul cu pauze și păstrează o execuție confortabilă.',
    blocks: [
      ['Încălzire', 'La alegere', 'Mergi și mobilizează ușor articulațiile înainte de alergare.'],
      ['Alergare', 'Până la 21 min', 'Alege un ritm potrivit pentru tine. Poți alterna alergarea cu mersul.'],
      ['Circuit', 'Cu pauze', 'Genuflexiuni, flotări și tracțiuni asistate. Alege variante cu execuție controlată.'],
      ['Revenire', '5 min', 'Mers ușor și întinderi confortabile.']
    ], exercises: ['Alergare', 'Mers', 'Genuflexiuni', 'Flotări', 'Tracțiuni asistate']
  },
  easy: {
    title: 'Mișcare ușoară', lines: ['Mișcare', 'ușoară.'], type: 'Recuperare', minutes: 15, icon: 'leaf',
    focus: 'Observă cum te simți astăzi. Alege mobilitate, o plimbare scurtă sau odihnă.',
    blocks: [
      ['Mobilitate', 'La alegere', 'Începe cu rotații și mișcări lente în limita confortului.'],
      ['Mișcare lejeră', 'Până la 15 min', 'Poți ieși la o plimbare sau alege o scurtă rundă de mișcare fără greutăți.'],
      ['Odihnă', 'Oricând ai nevoie', 'Poți lăsa ziua liberă. Revino la următoarea sesiune în ritmul tău.']
    ], exercises: ['Mobilitate', 'Plimbare', 'Întinderi ușoare']
  }
};

const meals = [
  {id:'ciorba', title:'Ciorbă de legume', category:'De post', time:35, desc:'Cu fasole și leuștean', ingredients:'Fasole fiartă, morcov, țelină, ceapă, roșii, borș și leuștean.', cook:'Taie legumele și fierbe-le până se înmoaie. Adaugă fasolea deja fiartă și roșiile. Acrește cu borș fiert și presară leuștean la servire.'},
  {id:'ardei', title:'Ardei umpluți', category:'Cu carne', time:75, desc:'Cu curcan și orez', ingredients:'Ardei grași, carne tocată de curcan, orez, ceapă, suc de roșii și mărar.', cook:'Amestecă umplutura, pune-o în ardei și așază-i în sosul de roșii. Fierbe la foc mic până se înmoaie orezul și carnea de curcan atinge 74 °C în centru.'},
  {id:'mamaliga', title:'Mămăligă cu brânză', category:'Vegetarian', time:25, desc:'Cu iaurt și mărar', ingredients:'Mălai, apă, brânză de vaci, iaurt și mărar.', cook:'Presară mălaiul în apă fierbinte, amestecând până se gătește. Servește cu brânză, iaurt și mărar proaspăt.'},
  {id:'zacusca', title:'Zacuscă pe pâine', category:'De post', time:5, desc:'Cu fasole albă', ingredients:'Zacuscă de vinete, fasole albă fiartă, pâine și pătrunjel.', cook:'Prăjește ușor pâinea. Întinde zacusca, adaugă fasole și presară pătrunjel.'},
  {id:'peste', title:'Macrou la cuptor', category:'Cu pește', time:35, desc:'Cu cartofi și lămâie', ingredients:'File de macrou, cartofi, lămâie, ulei de măsline și pătrunjel.', cook:'Taie cartofii subțire și începe să-i coci. Adaugă peștele și lămâia spre final. Gătește până când peștele atinge 63 °C în centru.'},
  {id:'omleta', title:'Omletă cu spanac', category:'Vegetarian', time:12, desc:'Cu ceapă verde', ingredients:'Ouă, spanac, ceapă verde și puțin ulei.', cook:'Înmoaie spanacul și ceapa într-o tigaie, apoi adaugă ouăle bătute. Gătește până se încheagă complet.'}
];

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function parseDay(key) { return new Date(key + 'T12:00:00'); }
function addDays(date, n) {
  const next = new Date(date); next.setDate(next.getDate()+n); return next;
}
function monday(date) { return addDays(date, -((date.getDay()+6)%7)); }
function planFor(date) {
  if (date.getDay() === 1) return 'legs';
  if (date.getDay() === 4) return 'back';
  // Count civil days so a daylight-saving transition cannot move the alternating Saturday.
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const anchor = Date.UTC(2026, 11, 12);
  if (date.getDay() === 6 && (day - anchor) % (14 * 86400000) === 0) return 'circuit';
  return 'easy';
}
function unitFor(exercise) {
  if (['Mobilitate','Plimbare','Întinderi ușoare','Alergare','Mers'].includes(exercise)) return 'min';
  return 'rep';
}
