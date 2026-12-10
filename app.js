'use strict';

const paths = {
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  calendar:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  bowl:'M3 12h18c-1 5-4 8-9 8s-8-3-9-8z M7 8c0-2 2-2 2-4 M12 8c0-2 2-2 2-4 M17 8c0-2 2-2 2-4',
  book:'M4 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z M8 4v16 M11 9h5 M11 13h4',
  phone:'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M11 18h2',
  arrow:'M4 12h15 M13 6l6 6-6 6', up:'M6 17 18 5 M7 5h11v11', chevron:'M9 5l7 7-7 7',
  left:'M15 5l-7 7 7 7', down:'m6 9 6 6 6-6', close:'M6 6l12 12 M18 6 6 18',
  weight:'M3 10v4 M6 6v12 M9 8v8 M9 12h6 M15 8v8 M18 6v12 M21 10v4',
  clock:'M12 3a9 9 0 1 0 .01 0z M12 7v5l3 2',
  leaf:'M20 3C10 3 3 6 4 14c.5 5 6 7 10 4 5-3 5-9 6-15z M3 21l11-12',
  run:'M15 5a2 2 0 1 0 .01 0z M8 10l4-2 3 5 4 1 M13 10l-3 5 4 3-2 4 M10 15l-3 4H3',
  check:'m4 12 5 5L20 6', share:'M12 15V3 M7 8l5-5 5 5 M5 13v7h14v-7',
  bolt:'m14 2-9 12h6l-1 8 9-13h-6z', lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
  plus:'M12 4v16 M4 12h16', activity:'M2 12h5l3-7 4 14 3-7h5',
  play:'M7 4l13 8-13 8z', trend:'m3 17 6-6 4 3 8-9 M15 5h6v6', moon:'M19 16A8 8 0 0 1 9 4a9 9 0 1 0 10 12z',
  star:'m12 3 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', save:'M6 3h12v18l-6-4-6 4z',
  edit:'m4 16 11-11 4 4L8 20l-5 1z M13 7l4 4', dot:'M12 9a3 3 0 1 0 .01 0z'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(node => node.replaceWith(fragment(icon(node.dataset.icon))));
function fragment(html) {
  const template = document.createElement('template'); template.innerHTML = html; return template.content;
}
const nav = [['azi','grid','navToday'],['program','calendar','navPlan'],['masa','bowl','navMeals'],['jurnal','book','navJournal']];
const main = document.querySelector('#main');
const sheet = document.querySelector('#sheet');
const body = document.querySelector('#sheet-body');
const prefix = journalPrefix;
const publicSite = 'https://roberttraiangeorgescu-web.github.io/SPM/';
const today = () => dateKey(new Date());
const human = (key, options) => parseDay(key).toLocaleDateString(lang('ro-RO','en-GB'), options);
const longDate = key => human(key,{weekday:'long',day:'numeric',month:'long'});
const shortDate = key => human(key,{day:'numeric',month:'short'});
const esc = value => String(value).replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let planOffset=0, journalOffset=0, filter='Toate', viewing=null, installPrompt=null, toastTimer;
let focusBeforeSheet=null;
function read(key, fallback=null) {
  const raw=localStorage.getItem(prefix+key);
  return raw===null ? fallback : JSON.parse(raw);
}
function write(key, value) { localStorage.setItem(prefix+key,JSON.stringify(value)); }
function session(key) { return read('session.'+key); }
function recovery(key) { return read('recovery.'+key); }
function bookmarks() { return read('meals',[]); }
function action(id,label,cls='primary',attrs='') {
  return '<button type="button" class="'+cls+'" data-action="'+id+'" '+attrs+'>'+label+'</button>';
}
function toast(message) {
  const node=document.querySelector('#notice'); node.textContent=message; node.classList.add('visible');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove('visible'),3600);
}
function daysOfWeek(offset=0) {
  const start=addDays(monday(parseDay(today())),offset*7);
  return Array.from({length:7},(_,i)=>dateKey(addDays(start,i)));
}
function weekRange(days) { return shortDate(days[0])+' – '+shortDate(days[6]); }
function route() { const key=location.hash.slice(1);return nav.some(([id])=>id===key)?key:'azi'; }
function capital(s) { return s.charAt(0).toUpperCase()+s.slice(1); }
function heading(label, title, right='') {
  return '<div class="page-head"><div><div class="eyebrow"><span class="dash"></span>'+label+'</div><h1>'+title+'<em>.</em></h1></div>'+right+'</div>';
}
function stats(days) {
  const sessions=days.map(session);
  return {completed:sessions.filter(s=>s?.endedAt).length, sets:sessions.reduce((sum,s)=>sum+(s?.entries.length||0),0), checks:days.filter(d=>recovery(d)).length, wins:days.filter(d=>read('minute.'+d,false)).length};
}
function dayRows(days, compact) {
  return days.map(key=>{
    const p=getPlan(planFor(parseDay(key))), isToday=key===today(), s=session(key);
    const status=s?.endedAt?tr('finished'):s?tr('active'):isToday?tr('today'):'';
    return '<button class="day-row '+(isToday?'is-today':'')+'" data-action="outline" aria-label="'+capital(longDate(key))+' · '+p.title+(status?' · '+status:'')+'" data-day="'+key+'">'+
      '<span class="day-n">'+(human(key,{weekday:compact?'short':'long'}))+'</span>'+(compact?'<span class="calendar-number">'+parseDay(key).getDate()+'</span>':'')+
      '<span class="day-dot '+(p.icon==='leaf'?'soft':'hard')+'"></span>'+
      '<span class="day-name">'+p.title+'</span>'+
      (!compact?'<span class="row-min">'+p.minutes+' min</span>':'')+
      (status?'<span class="day-status">'+status+'</span>':icon('chevron'))+'</button>';
  }).join('');
}
function home() {
  const key=today(), p=getPlan(planFor(parseDay(key))), s=session(key), r=recovery(key), days=daysOfWeek();
  const minuteDone=read('minute.'+key,false);
  return heading(capital(longDate(key)), tr('todayTitle'), action('share',icon('share')+' '+tr('mySummary'),'outline wide-label'))+
  '<div class="feature-grid"><article class="hero"><div class="hero-content"><span class="hero-label"><span></span> '+tr('sessionDay')+'</span>'+
  '<h2>'+p.lines.join('<br>')+'</h2><div class="hero-meta"><span>'+icon('clock')+p.minutes+' min</span><span>'+icon(p.icon)+p.type+'</span></div>'+
  action(s?.endedAt?'record':'start',(s?.endedAt?tr('viewSession'):s?tr('continue'):tr('start'))+icon('arrow'),'primary','data-day="'+key+'"')+
  '</div></article><section class="week-card"><div class="week-heading"><div><span class="micro">'+tr('navPlan')+'</span><h2>'+tr('yourWeek')+'</h2></div>'+icon('calendar')+'</div><div class="week-range">'+weekRange(days)+'</div><div class="day-list">'+dayRows(days,true)+'</div></section></div>'+
  '<div class="section-title"><h2>'+tr('routine')+'</h2><span class="rule"></span></div>'+
  '<div class="routine-grid"><button class="routine recovery" data-action="recovery"><span class="card-icon">'+icon('activity')+'</span><span class="card-text"><span class="micro">'+tr('recovery')+'</span><strong>'+(r?tr('checkSaved'):tr('howFeel'))+'</strong><small>'+(r?tr('viewCheck'):tr('logSleepEnergy'))+'</small></span><span class="corner">'+icon('up')+'</span></button>'+
  '<button class="routine food" data-action="meal" data-id="ciorba"><img src="./assets/ciorba.webp" alt=""><span class="card-text"><span class="micro">'+tr('navMeals')+'</span><strong>'+tr('heroDish')+'</strong><small>'+tr('quickDish')+'</small></span><span class="corner">'+icon('up')+'</span></button>'+
  '<button class="routine progress" data-action="minute"><span class="card-icon">'+icon('bolt')+'</span><span class="card-text"><span class="micro">'+lang('Minutul SPM','The SPM minute')+'</span><strong>'+dailyMinute(key).title+'</strong><small>'+(minuteDone?lang('Bifat pentru azi.','Completed today.'):lang('O acțiune scurtă pentru azi.','One small action for today.'))+'</small></span><span class="corner">'+icon('up')+'</span></button></div>';
}
function weekPicker(days, field, ahead) {
  return '<div class="week-picker">'+action('week',icon('left'),'icon-btn','aria-label="'+tr('previous')+'" data-field="'+field+'" data-delta="-1"')+'<strong>'+weekRange(days)+'</strong>'+action('week',icon('chevron'),'icon-btn','aria-label="'+tr('next')+'" data-field="'+field+'" data-delta="1" '+(ahead?'':'disabled'))+'</div>';
}
function program() {
  const days=daysOfWeek(planOffset);
  return heading(tr('calendar'),tr('yourPlan'))+'<div class="split-page"><section class="panel"><div class="panel-intro"><h2>'+tr('weeklyPlan')+'</h2>'+weekPicker(days,'plan',true)+'</div>'+dayRows(days,false)+'</section>'+
  '<aside class="guide"><span class="card-icon">'+icon('weight')+'</span><h2>'+tr('beforeFirst')+'</h2><p>'+tr('warmAdvice')+'</p><p>'+tr('weekAdvice')+'</p></aside></div>';
}
function kitchen() {
  const saved=bookmarks();
  const visible=meals.filter(m=>filter==='Toate'||(filter==='Salvate'?saved.includes(m.id):m.category===filter));
  return heading(tr('romanianKitchen'),tr('navMeals'))+'<div class="filters" aria-label="'+tr('filters')+'">'+['Toate','De post','Vegetarian','Cu carne','Cu pește','Salvate'].map(f=>action('filter',categoryName(f),'chip','data-filter="'+f+'" aria-pressed="'+(f===filter)+'"')).join('')+'</div>'+
  '<div class="meal-grid">'+visible.map(mealView).map(m=>'<button class="meal-card '+(m.id==='ciorba'?'photo-meal':'')+'" data-action="meal" data-id="'+m.id+'">'+(m.id==='ciorba'?'<img src="./assets/ciorba.webp" alt="">':'')+
  '<span class="meal-content"><span class="micro">'+categoryName(m.category)+(saved.includes(m.id)?' · '+tr('saved'):'')+'</span><strong>'+m.title+'</strong><span>'+m.desc+'</span><small>'+icon('clock')+m.time+' min '+icon('arrow')+'</small></span></button>').join('')+'</div>'+
  (visible.length?'':'<p class="empty">'+tr('noSaved')+'</p>');
}
function journal() {
  const days=daysOfWeek(journalOffset), summary=stats(days);
  return heading(tr('history'),tr('navJournal'),action('share',icon('share')+' '+tr('mySummary'),'outline'))+
  '<section class="panel"><div class="panel-intro"><h2>'+tr('weekStats')+'</h2>'+weekPicker(days,'journal',journalOffset<0)+'</div>'+tiles(summary)+
  '<div class="history">'+days.filter(d=>session(d)||recovery(d)||read('minute.'+d,false)).reverse().map(d=>{
    const s=session(d), r=recovery(d), win=read('minute.'+d,false);
    return action('record','<span><small>'+capital(longDate(d))+'</small><strong>'+(s?getPlan(s.kind).title:r?tr('recovery'):dailyMinute(d).title)+'</strong><small>'+(s?(s.endedAt?tr('finished'):tr('active'))+' · '+s.entries.length+' '+tr('entries'):'')+(r?(s?' · ':'')+tr('checkSaved'):'')+(win?(s||r?' · ':'')+lang('Minut SPM bifat','SPM minute completed'):'')+'</small></span>'+icon('chevron'),'history-row','data-day="'+d+'"');
  }).join('')+'</div>'+(!days.some(d=>session(d)||recovery(d)||read('minute.'+d,false))?'<p class="empty">'+tr('emptyJournal')+'</p>':'')+'</section>';
}
function tiles(s) {
  return '<div class="stats">'+[[s.completed,tr('statCompleted')],[s.sets,tr('statLogged')],[s.checks,tr('statChecks')],[s.wins,lang('Minute SPM bifate','SPM minutes completed')]].map(([n,l])=>'<div><b>'+n+'</b><small>'+l+'</small></div>').join('')+'</div>';
}
function render() {
  const key=route();
  document.documentElement.lang=locale;
  const manifest=lang('./manifest.webmanifest','./manifest.en.webmanifest');
  const link=document.querySelector('link[rel="manifest"]');
  if(link && link.getAttribute('href')!==manifest)link.setAttribute('href',manifest);
  document.querySelector('meta[name="description"]').content=lang('Program săptămânal de antrenament, rețete românești și un jurnal privat de recuperare.','Your weekly training plan, Romanian recipes and a private recovery journal.');
  document.querySelector('#language').value=locale;
  document.querySelector('.skip').textContent=lang('Sari la conținut','Skip to content');
  document.querySelector('#nav').setAttribute('aria-label',lang('Navigare principală','Main navigation'));
  document.querySelector('.install span').textContent=lang('Aplicația','Get the app');
  document.querySelector('.install').setAttribute('aria-label',lang('Aplicația','Get the app'));
  document.querySelector('.sheet-top button').setAttribute('aria-label',lang('Închide','Close'));
  document.querySelector('footer>span:nth-child(2)').textContent=lang('Jurnal personal de antrenament','Personal training journal');
  document.querySelector('footer button').innerHTML=tr('myData')+' '+icon('lock');
  document.querySelector('#nav').innerHTML=nav.map(([id,i,l])=>'<a href="#'+id+'" '+(id===key?'aria-current="page"':'')+'>'+icon(i)+'<span>'+tr(l)+'</span></a>').join('');
  main.innerHTML=({azi:home,program,masa:kitchen,jurnal:journal})[key]();
  document.title=tr(nav.find(n=>n[0]===key)[2])+' · SPM / Success Per Minute';
}
function openSheet(type, key, html) {
  const wasOpen=sheet.open;
  if (!wasOpen) focusBeforeSheet=document.activeElement;
  viewing={type,key}; body.innerHTML=html;
  if (!wasOpen) sheet.showModal();
  sheet.scrollTop=0;
}
function closeSheet() { if(sheet.open) sheet.close(); }
sheet.addEventListener('close',()=>{
  viewing=null;
  if(focusBeforeSheet?.isConnected) focusBeforeSheet.focus({preventScroll:true});
  else main.focus({preventScroll:true});
});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();}});
function sheetTitle(tag,title) { return '<div class="eyebrow"><span class="dash"></span>'+tag+'</div><h2 id="dialog-title">'+title+'</h2>'; }
function outline(key) {
  const p=getPlan(planFor(parseDay(key))), s=session(key);
  openSheet('outline',key,sheetTitle(capital(longDate(key)),p.title)+'<p class="lead">'+p.minutes+' '+tr('totalMins')+' · '+p.type+'</p><div class="blocks">'+
  p.blocks.map(([t,d,desc])=>'<section><div><h3>'+t+'</h3><span>'+d+'</span></div><p>'+desc+'</p></section>').join('')+'</div>'+
  (key<=today()?action(s?.endedAt?'record':'start',(s?.endedAt?tr('inJournal'):s?tr('continue'):tr('start'))+icon('arrow'),'primary','data-day="'+key+'"'):'<p class="hint">'+tr('future')+'</p>'));
}
function begin(key) {
  if(key>today()) return;
  let s=session(key);
  if(s?.endedAt) return record(key);
  if(!s){s={kind:planFor(parseDay(key)),startedAt:Date.now(),endedAt:null,entries:[]};write('session.'+key,s);}
  training(key);
}
function entryText(e) {
  return e.unit==='min'?e.amount+' min':e.amount+' '+tr('reps')+(e.kg!=null?' · '+e.kg+' kg':'');
}
function entryList(s) {
  if(!s.entries.length) return '<p class="hint">'+tr('firstEntry')+'</p>';
  return '<ol class="entries">'+s.entries.map(e=>'<li><span>'+esc(exerciseName(e.exercise))+'</span><b>'+esc(entryText(e))+'</b></li>').join('')+'</ol>';
}
function training(key, selected) {
  const s=session(key), p=getPlan(s.kind);
  const chosen=selected||s.entries[s.entries.length-1]?.exercise||p.exercises[0];
  openSheet('training',key,sheetTitle(capital(longDate(key)),p.title)+'<p class="focus">'+icon('bolt')+p.focus+'</p>'+
    '<details class="session-plan"><summary>'+tr('exerciseOrder')+'</summary>'+p.blocks.map(([name,time,text])=>'<p><b>'+name+' · '+time+'</b><br>'+text+'</p>').join('')+'</details>'+
    '<form id="set-form"><label><span id="exercise-label">'+tr('exercise')+'</span><select name="exercise" aria-labelledby="exercise-label" id="exercise">'+p.exercises.map(v=>'<option value="'+esc(v)+'" '+(v===chosen?'selected':'')+'>'+exerciseName(v)+'</option>').join('')+'</select></label><p class="last-entry" id="last-entry" hidden></p>'+
    '<div class="field-pair"><label><span id="amount-label">'+tr('repLabel')+'</span><input name="amount" required type="number" step="1" min="1" max="999" inputmode="numeric"></label><label id="kg-field">'+tr('load')+'<input name="kg" type="number" step="0.1" min="0" max="1000" inputmode="decimal"></label></div>'+
    '<button class="primary" type="submit">'+icon('plus')+' '+tr('addLog')+'</button></form><div class="training-history"><h3>'+tr('logged')+' <span>'+s.entries.length+'</span></h3>'+entryList(s)+'</div>'+
    (s.entries.length?action('undo-entry',lang('Anulează ultima înregistrare','Undo last entry'),'text-btn undo-entry','data-day="'+key+'"'):'')+
    action('finish',tr('finish')+' '+icon('check'),'outline','data-day="'+key+'" '+(!s.entries.length?'disabled':'')));
  setUnit();
}
function setUnit() {
  const form=document.querySelector('#set-form'); if(!form)return;
  const timed=unitFor(form.elements.exercise.value)==='min';
  document.querySelector('#amount-label').textContent=timed?tr('minutes'):tr('repLabel');
  document.querySelector('#kg-field').hidden=timed;
  form.elements.kg.disabled=timed;
  const previous=document.querySelector('#last-entry');
  if(!previous)return;
  // Look back at entries for this exercise so skipped weeks do not erase the reference.
  const earlier=Object.keys(localStorage).filter(k=>k.startsWith(prefix+'session.'))
    .map(k=>k.slice((prefix+'session.').length)).filter(day=>day<viewing.key).sort().reverse();
  for(const day of earlier){
    const entry=session(day)?.entries.slice().reverse().find(e=>e.exercise===form.elements.exercise.value);
    if(entry){previous.textContent=lang('Data trecută','Last time')+' · '+shortDate(day)+' · '+entryText(entry);previous.hidden=false;return;}
  }
  previous.hidden=true;
}
const energyLabels=()=>locale==='ro'?['Scăzută','Moderată','Ridicată']:['Low','Moderate','High'];
function checkIn() {
  const key=today(), r=recovery(key);
  openSheet('recovery',key,sheetTitle(capital(longDate(key)),tr('howFeel'))+'<p class="lead">'+tr('checkLead')+'</p>'+
    '<form id="recovery-form"><fieldset><legend>'+tr('energyNow')+'</legend><div class="energy">'+energyLabels().map((s,i)=>'<label><input required type="radio" name="energy" value="'+i+'" '+(r?.energy===i?'checked':'')+'><span>'+s+'</span></label>').join('')+'</div></fieldset>'+
    '<label>'+tr('sleepInput')+'<input name="sleep" type="number" inputmode="decimal" min="0" max="24" step="0.5" value="'+(r?.sleep??'')+'"></label><button class="primary" type="submit">'+tr('saveCheck')+' '+icon('check')+'</button></form>');
}
function record(key) {
  const s=session(key), r=recovery(key);
  openSheet('record',key,sheetTitle(capital(longDate(key)),s?getPlan(s.kind).title:r?tr('recovery'):dailyMinute(key).title)+(s?'<p class="lead">'+(s.endedAt?tr('sessionDone'):tr('sessionActive'))+'</p>'+entryList(s):'')+
    (r?'<h3>'+tr('recovery')+'</h3><p>'+tr('energy')+' '+energyLabels()[r.energy].toLowerCase()+(r.sleep!=null?' · '+r.sleep+' '+tr('sleepHours'):'')+'</p>':'')+
    (read('minute.'+key,false)?'<p>'+icon('check')+' '+lang('Minut SPM bifat','SPM minute completed')+' · '+dailyMinute(key).title+'</p>':'')+
    (s&&!s.endedAt?action('start',tr('continue')+' '+icon('arrow'),'primary','data-day="'+key+'"'):''));
}
function recipe(id) {
  const source=meals.find(m=>m.id===id); if(!source)return;
  const m=mealView(source);
  const saved=bookmarks().includes(id);
  openSheet('meal',id,sheetTitle(categoryName(m.category)+' · '+m.time+' min',m.title)+(id==='ciorba'?'<img class="recipe-photo" alt="'+tr('dishAlt')+'" src="./assets/ciorba.webp">':'')+
  '<h3>'+tr('ingredients')+'</h3><p>'+m.ingredients+'</p><h3>'+tr('cook')+'</h3><p>'+m.cook+'</p>'+
  action('bookmark',(saved?icon('check')+' '+tr('unsave'):icon('save')+' '+tr('saveDish')),'outline','data-id="'+id+'"'));
}
function minuteSheet(key) {
  const {title,instruction}=dailyMinute(key), done=read('minute.'+key,false);
  openSheet('minute',key,sheetTitle(lang('Minutul SPM','The SPM minute')+' · '+shortDate(key),title)+
    '<p class="lead">'+instruction+'</p>'+
    (done?'<p>'+icon('check')+' '+lang('Bifat pentru această zi.','Completed for this day.')+'</p>':'')+
    action('minute-toggle',done?lang('Anulează bifa','Undo completion'):lang('Am făcut asta','Mark as done'),done?'outline':'primary','data-day="'+key+'"'));
}
function summaryText(days) {
  const s=stats(days);
  return tr('shareIntro')+' · '+weekRange(days)+'\n'+tr('statCompleted')+': '+s.completed+' · '+tr('statLogged')+': '+s.sets+'.';
}
function sharePreview() {
  const days=daysOfWeek(route()==='jurnal'?journalOffset:0);
  openSheet('share',days[0],sheetTitle(tr('weekSummary'),tr('myWeek'))+'<div class="share-card"><div><b>SPM.</b><span>'+weekRange(days)+'</span></div><strong>'+stats(days).completed+'</strong><span>'+tr('statCompleted')+'</span><small>'+stats(days).sets+' '+tr('trainingEntries')+'</small></div><p class="hint">'+tr('sharePrivate')+'</p>'+
  action('send-share',icon('share')+' '+tr('share'),'primary'));
}
async function sendShare() {
  const start=parseDay(viewing.key);
  let text=summaryText(Array.from({length:7},(_,i)=>dateKey(addDays(start,i))));
  text+='\n'+publicSite+'#program';
  if(window.SPMAndroid?.shareText){window.SPMAndroid.shareText(text,locale);return;}
  if(navigator.share){await navigator.share({text});return;}
  try {
    await navigator.clipboard.writeText(text); toast(tr('copied'));
  } catch {
    const field=document.createElement('textarea');field.readOnly=true;field.value=text;field.setAttribute('aria-label',tr('copyLabel'));
    body.append(field);field.focus();field.select();toast(tr('copyHint'));
  }
}
function installInfo() {
  const installed=!!window.SPMAndroid||matchMedia('(display-mode: standalone)').matches;
  if(document.documentElement.hasAttribute('data-portable') || location.protocol==='file:'){
    openSheet('install',null,sheetTitle(lang('Pe telefon','On your phone'),tr('appName'))+
      '<p>'+lang('Aceasta este copia portabilă a site-ului. Pe Android, deschide fișierul APK al pilotului pentru instalare. Versiunea web găzduită pe HTTPS se poate instala din Chrome.','This is the portable copy of the website. On Android, open the pilot APK to install it. The HTTPS-hosted website can also be installed from Chrome.')+'</p><a class="primary" href="'+publicSite+'">'+lang('Deschide site-ul SPM','Open the SPM website')+icon('up')+'</a>');
    return;
  }
  openSheet('install',null,sheetTitle(tr('onPhone'),tr('appName'))+'<p class="lead">'+(installed?tr('alreadyApp'):tr('howInstall'))+'</p><p>'+tr('offline')+'</p>'+
  (installPrompt&&!installed?action('install-now',tr('install')+' '+icon('phone'),'primary'):''));
}
function privacy() {
  const base=document.documentElement.hasAttribute('data-portable')?publicSite:'./';
  const notice='<p><a class="policy-link" href="'+base+'privacy.html#'+locale+'">'+lang('Politica de confidențialitate','Privacy policy')+'</a></p>';
  openSheet('privacy',null,sheetTitle(tr('privacy'),tr('myData'))+'<p>'+tr('dataBody')+'</p><p>'+tr('dataShare')+'</p>'+notice+action('erase-confirm',tr('deleteData'),'outline'));
}
function handleError(err) {
  if(err.name==='AbortError')return;
  console.error(err);
  toast(tr('error'));
}
document.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-action]'); if(!btn)return;
  const a=btn.dataset.action, key=btn.dataset.day||today();
  try {
    switch(a) {
      case 'close':closeSheet();break;
      case 'start':begin(key);render();break;
      case 'outline':outline(key);break;
      case 'record':record(key);break;
      case 'undo-entry':{
        const s=session(key);if(!s||s.endedAt||!s.entries.length)break;
        const entry=s.entries.pop();write('session.'+key,s);training(key,entry.exercise);render();break;
      }
      case 'finish':{
        const s=session(key);if(!s?.entries.length||s.endedAt)break;
        s.endedAt=Date.now();write('session.'+key,s);record(key);render();toast(tr('sessionSaved'));break;
      }
      case 'recovery':checkIn();break;
      case 'minute':minuteSheet(key);break;
      case 'minute-toggle':write('minute.'+key,!read('minute.'+key,false));minuteSheet(key);render();break;
      case 'journal':location.hash='jurnal';break;
      case 'meal':recipe(btn.dataset.id);break;
      case 'bookmark':{
        const id=btn.dataset.id, saved=bookmarks();write('meals',saved.includes(id)?saved.filter(v=>v!==id):[...saved,id]);recipe(id);render();break;
      }
      case 'filter':filter=btn.dataset.filter;render();main.querySelector('[aria-pressed="true"]')?.focus();break;
      case 'week':{
        const delta=Number(btn.dataset.delta);
        if(btn.dataset.field==='plan')planOffset+=delta;else journalOffset=Math.min(0,journalOffset+delta);
        render();main.querySelector('[data-delta="'+delta+'"]:not(:disabled)')?.focus();break;
      }
      case 'share':sharePreview();break;
      case 'send-share':await sendShare();break;
      case 'privacy':privacy();break;
      case 'erase-confirm':openSheet('erase',null,sheetTitle(tr('localData'),tr('deleteQuestion'))+'<p>'+tr('eraseWarning')+'</p><div class="actions">'+action('close',tr('keep'),'primary')+action('erase',tr('erase'),'outline')+'</div>');break;
      case 'erase':Object.keys(localStorage).filter(k=>k.startsWith(prefix)).forEach(k=>localStorage.removeItem(k));closeSheet();render();toast(tr('erased'));break;
      case 'install':installInfo();break;
      case 'install-now':if(installPrompt){const prompt=installPrompt;installPrompt=null;await prompt.prompt();await prompt.userChoice;closeSheet();}break;
    }
  } catch(err){handleError(err);}
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
document.addEventListener('change',e=>{if(e.target.id==='exercise')setUnit();
  if(e.target.id==='language'){
    locale=e.target.value==='ro'?'ro':'en';
    try{write('language',locale);}catch(err){handleError(err);}
    render();
  }});
document.addEventListener('submit',e=>{
  e.preventDefault(); const f=e.target,key=viewing?.key;if(!key||!f.reportValidity())return;
  try {
    if(f.id==='set-form'){
      const s=session(key);if(!s||s.endedAt){record(key);return;}
      const exercise=f.elements.exercise.value, unit=unitFor(exercise), amount=Number(f.elements.amount.value);
      const kg=unit==='rep'&&f.elements.kg.value!==''?Number(f.elements.kg.value):null;
      s.entries.push({exercise,unit,amount,kg});write('session.'+key,s);training(key,exercise);render();toast(tr('effortSaved'));
      document.querySelector('[name="amount"]').focus();
    } else if(f.id==='recovery-form'){
      const sleep=f.elements.sleep.value;write('recovery.'+key,{energy:Number(f.elements.energy.value),sleep:sleep===''?null:Number(sleep)});
      closeSheet();render();toast(tr('checkSaved')+'.');
    }
  } catch(err){handleError(err);}
});
window.addEventListener('hashchange',()=>{closeSheet();render();window.scrollTo(0,0);main.focus({preventScroll:true});});
window.addEventListener('storage',e=>{
  if(e.key===null||e.key.startsWith(prefix)){
    if(e.key===prefix+'language'&&e.newValue&&['ro','en'].includes(JSON.parse(e.newValue))) {
      locale=JSON.parse(e.newValue);closeSheet();
    }
    render();if(viewing?.type==='training'&&session(viewing.key)?.endedAt)record(viewing.key);
  }
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast(tr('installed'));});
window.spmDismissDialog=()=>{if(!sheet.open)return false;closeSheet();return true;};
if('serviceWorker' in navigator && !document.documentElement.hasAttribute('data-portable') && !window.SPMAndroid && window.isSecureContext && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('./sw.js').catch(()=>toast(tr('offlineFail')));
}
try {render();} catch(err){main.textContent=tr('storageNeeded');handleError(err);}
