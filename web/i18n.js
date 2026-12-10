'use strict';

const journalPrefix = 'spm.v1.';
let locale;
try { locale=JSON.parse(localStorage.getItem(journalPrefix+'language')); } catch { /* The page reports unavailable storage. */ }
if (!['ro','en'].includes(locale)) locale=(navigator.language||'en').toLowerCase().startsWith('ro')?'ro':'en';
const lang = (ro,en) => locale==='ro'?ro:en;

// Romanian exercise names are stable identifiers in the journal. Only their display changes.
const exerciseNames = {
  'Genuflexiuni':'Squats', 'Îndreptări românești':'Romanian deadlifts', 'Ridicări pe vârfuri':'Calf raises',
  'Împins cu gantere':'Dumbbell bench press', 'Fluturări':'Dumbbell flyes', 'Extensii triceps':'Triceps extensions',
  'Flexii biceps':'Biceps curls', 'Abdomene':'Crunches', 'Tracțiuni la helcometru':'Lat pulldowns',
  'Ramat cu gantera':'One-arm dumbbell row', 'Tracțiuni inverse':'Inverted rows', 'Ridicări laterale':'Lateral raises',
  'Fluturări din aplecat':'Reverse flyes', 'Împins deasupra capului':'Overhead press', 'Flexii alternate':'Alternating curls',
  'Dead bug':'Dead bug', 'Crunch controlat':'Controlled crunch', 'Alergare':'Running', 'Mers':'Walking',
  'Flotări':'Push-ups', 'Tracțiuni asistate':'Assisted pull-ups', 'Mobilitate':'Mobility work',
  'Plimbare':'Easy walk', 'Întinderi ușoare':'Gentle stretching'
};
const exerciseName = id => lang(id,exerciseNames[id]||id);
const categoryNames = {'Toate':'All','De post':'Plant-based','Vegetarian':'Vegetarian','Cu carne':'Meat','Cu pește':'Fish','Salvate':'Saved'};
const categoryName = id => lang(id,categoryNames[id]);
const englishPlans = {
  legs:{ title:'Legs & chest', lines:['Legs','& chest.'],type:'Strength',
    focus:'Control the lowering phase. Choose a weight that lets you maintain the same technique.',
    blocks:[
      ['Warm-up','15 min','Mobilise your joints, then walk or jog gently. Finish with unloaded movements.'],
      ['Legs','1–2 sets per exercise','Try squats, Romanian deadlifts and calf raises. Adjust the load and range of motion to suit you.'],
      ['Chest','1–3 sets per exercise','Warm up with a light weight, then choose dumbbell presses or flyes.'],
      ['Arms & core','1–3 sets per exercise','Triceps extensions, biceps curls and controlled abdominal exercises.'],
      ['Cool-down','5 min','Move slowly and stretch comfortably. Take breaks between blocks as needed.']
    ]},
  back:{title:'Back & shoulders',lines:['Back &','shoulders.'],type:'Strength',
    focus:'Keep your torso stable during rows. Finish each set while you can still control the movement.',
    blocks:[
      ['Warm-up','15 min','Start with joint mobility, followed by light jogging and controlled rotations.'],
      ['Back','1–2 sets per exercise','Choose lat pulldowns, one-arm dumbbell rows or inverted rows. Rest as needed.'],
      ['Shoulders','1–2 sets per exercise','Choose lateral raises, reverse flyes or overhead dumbbell presses.'],
      ['Biceps & core','1–3 sets per exercise','Alternating curls, dead bugs and controlled crunches. Stop when your technique starts to change.'],
      ['Cool-down','5 min','Finish with easy movement and comfortable stretches.']
    ]},
  circuit:{title:'Saturday circuit',lines:['Saturday','circuit.'],type:'Circuit',
    focus:'Choose a sustainable pace. Rest between efforts and use a movement range you can control.',
    blocks:[
      ['Warm-up','Your choice','Walk and gently mobilise your joints before running.'],
      ['Run','Up to 21 min','Choose a comfortable pace. You can alternate walking and running.'],
      ['Circuit','Rest as needed','Try squats, push-ups and assisted pull-ups. Choose versions you can control.'],
      ['Cool-down','5 min','Walk gently and stretch comfortably.']
    ]},
  easy:{title:'Easy movement',lines:['Easy','movement.'],type:'Recovery',
    focus:'Notice how you feel today. Choose gentle mobility, a short walk or a rest day.',
    blocks:[
      ['Mobility','Your choice','Start with slow rotations and comfortable movements.'],
      ['Easy movement','Up to 15 min','Take a walk or try a short round of bodyweight movement.'],
      ['Rest','As needed','You can take the day off. Return to your next session at your own pace.']
    ]}
};
function getPlan(id) { return locale==='ro'?plans[id]:{...plans[id],...englishPlans[id]}; }
const englishMeals = {
  ciorba:['Vegetable ciorbă','Romanian sour soup with beans','Cooked beans, carrot, celeriac, onion, tomatoes, borș (fermented sour broth) and lovage.','Dice the vegetables and simmer until tender. Add the cooked beans and tomatoes. Season with boiled borș to taste and finish with fresh lovage.'],
  ardei:['Stuffed peppers','With turkey and rice','Bell peppers, minced turkey, rice, onion, tomato juice and dill.','Mix the filling, spoon it into the peppers and place them in tomato sauce. Simmer until the rice softens and the turkey reaches 74 °C in the centre.'],
  mamaliga:['Mămăligă with cheese','Romanian polenta with yoghurt and dill','Cornmeal, water, cottage cheese, yoghurt and dill.','Slowly whisk the cornmeal into hot water and stir until cooked through. Serve with cheese, yoghurt and fresh dill.'],
  zacusca:['Zacuscă on toast','Roasted vegetable spread with white beans','Aubergine zacuscă, cooked white beans, bread and parsley.','Toast the bread lightly. Spread with zacuscă, add the beans and finish with parsley.'],
  peste:['Baked mackerel','With potatoes and lemon','Mackerel fillets, potatoes, lemon, olive oil and parsley.','Slice the potatoes thinly and start roasting them. Add the fish and lemon towards the end. Cook until the fish reaches 63 °C in the centre.'],
  omleta:['Spinach omelette','With spring onion','Eggs, spinach, spring onion and a little oil.','Soften the spinach and onion in a pan. Add the beaten eggs and cook until they are set throughout.']
};
function mealView(m) {
  if(locale==='ro')return m;
  const [title,desc,ingredients,cook]=englishMeals[m.id];
  return {...m,title,desc,ingredients,cook};
}

const copy = {
  navToday: ["Astăzi", "Today"],
  navPlan: ["Program", "Plan"],
  navMeals: ["La masă", "Kitchen"],
  navJournal: ["Jurnal", "Journal"],
  todayTitle: ["Planul de azi", "Today's plan"],
  mySummary: ["Rezumatul meu", "My summary"],
  sessionDay: ["Sesiunea zilei", "Today's session"],
  yourWeek: ["Săptămâna ta", "Your week"],
  routine: ["Din rutina ta", "Your routine"],
  recovery: ["Recuperare", "Recovery"],
  howFeel: ["Cum te simți?", "How are you feeling?"],
  viewCheck: ["Vezi sau actualizează răspunsul.", "View or update your check-in."],
  logSleepEnergy: ["Notează somnul și energia de azi.", "Log your sleep and energy."],
  checkSaved: ["Check-in salvat", "Check-in saved"],
  heroDish: ["Ciorbă de legume", "Vegetable ciorbă"],
  quickDish: ["Rețetă de post · 35 min", "Plant-based · 35 min"],
  finished: ["Încheiat", "Done"],
  active: ["În lucru", "In progress"],
  today: ["Azi", "Today"],
  viewSession: ["Vezi sesiunea", "View session"],
  continue: ["Continuă sesiunea", "Resume session"],
  start: ["Începe sesiunea", "Start session"],
  previous: ["Săptămâna anterioară", "Previous week"],
  next: ["Săptămâna următoare", "Next week"],
  calendar: ["Calendar de antrenament", "Training calendar"],
  yourPlan: ["Programul tău", "Your plan"],
  weeklyPlan: ["Plan săptămânal", "Weekly plan"],
  beforeFirst: ["Înainte de prima serie", "Before your first set"],
  warmAdvice: ["Începe cu încălzirea. Alege o greutate cu care poți controla atât ridicarea, cât și coborârea.", "Start with a warm-up. Choose a weight you can control on the way up and on the way down."],
  weekAdvice: ["Lunea și joia sunt zilele de forță. Circuitul apare o dată la două sâmbete. În zilele de recuperare poți alege și odihnă.", "Monday and Thursday are strength days. The circuit runs every other Saturday. Rest is always an option on recovery days."],
  romanianKitchen: ["Rețete din bucătăria românească", "Recipes from the Romanian kitchen"],
  filters: ["Filtre rețete", "Recipe filters"],
  saved: ["Salvată", "Saved"],
  noSaved: ["Încă nu ai rețete salvate. Deschide o rețetă și apasă „Salvează rețeta”.", "Your saved recipes will appear here. Open a recipe and choose “Save recipe”."],
  history: ["Istoricul tău", "Your history"],
  weekStats: ["Săptămâna în cifre", "Your week in numbers"],
  entries: ["înregistrări", "entries"],
  emptyJournal: ["Jurnalul tău începe cu prima serie sau cu un check-in de recuperare.", "Your first logged set or recovery check-in will appear here."],
  statCompleted: ["Sesiuni încheiate", "Completed sessions"],
  statLogged: ["Înregistrări de efort", "Training entries"],
  statChecks: ["Check-in-uri", "Check-ins"],
  totalMins: ["min în total", "min total"],
  inJournal: ["Vezi în jurnal", "View in journal"],
  future: ["Sesiunea se deschide în ziua programată.", "This session opens on its scheduled day."],
  reps: ["repetări", "reps"],
  firstEntry: ["Prima înregistrare va apărea aici.", "Your first entry will appear here."],
  exerciseOrder: ["Încălzire și ordinea exercițiilor", "Warm-up and exercise order"],
  exercise: ["Exercițiu", "Exercise"],
  repLabel: ["Repetări", "Reps"],
  load: ["Greutate (kg, opțional)", "Weight (kg, optional)"],
  addLog: ["Adaugă în jurnal", "Add to journal"],
  logged: ["Efort înregistrat", "Training entries"],
  finish: ["Încheie sesiunea", "Finish session"],
  minutes: ["Durată (minute)", "Duration (minutes)"],
  checkLead: ["Un reper scurt pentru următoarea sesiune.", "A quick reference for your next session."],
  energyNow: ["Energie acum", "Energy right now"],
  sleepInput: ["Somn noaptea trecută (ore, opțional)", "Sleep last night (hours, optional)"],
  saveCheck: ["Salvează check-in-ul", "Save check-in"],
  sessionDone: ["Sesiune încheiată", "Session completed"],
  sessionActive: ["Sesiune în lucru", "Session in progress"],
  energy: ["Energie", "Energy"],
  sleepHours: ["ore de somn", "hours of sleep"],
  dishAlt: ["Ciorbă de legume cu fasole și leuștean", "Romanian vegetable soup with beans and lovage"],
  ingredients: ["Ingrediente", "Ingredients"],
  cook: ["Preparare", "Method"],
  unsave: ["Elimină din salvate", "Remove from saved"],
  saveDish: ["Salvează rețeta", "Save recipe"],
  shareIntro: ["Săptămâna mea în SPM", "My week in SPM"],
  weekSummary: ["Rezumat săptămânal", "Weekly summary"],
  myWeek: ["Săptămâna mea", "My week"],
  trainingEntries: ["înregistrări de efort", "training entries"],
  sharePrivate: ["Rezumatul include doar perioada și totalurile de efort. Somnul și energia rămân private.", "Your summary includes the dates and training totals. Your sleep and energy stay private."],
  share: ["Distribuie rezumatul", "Share summary"],
  copied: ["Rezumat copiat.", "Summary copied."],
  copyLabel: ["Rezumat de copiat", "Summary to copy"],
  copyHint: ["Selectează textul pentru a-l copia.", "Select the text to copy it."],
  onPhone: ["Pe telefon", "On your phone"],
  appName: ["Aplicația SPM", "The SPM app"],
  alreadyApp: ["SPM este deja deschis ca aplicație.", "SPM is already running as an app."],
  howInstall: ["Pe Android, deschide site-ul în Chrome și alege „Instalează aplicația” sau „Adaugă pe ecranul de pornire” din meniu.", "On Android, open the site in Chrome and choose “Install app” or “Add to home screen” from the menu."],
  offline: ["După prima încărcare online, jurnalul web funcționează și offline. În aplicația Android descărcabilă, programul și rețetele sunt incluse la instalare. Fiecare instalare își păstrează propriul jurnal.", "After the first online load, the web journal also works offline. The downloadable Android app includes the plan and recipes at installation. Each installation keeps its own journal."],
  install: ["Instalează SPM", "Install SPM"],
  privacy: ["Confidențialitate", "Privacy"],
  myData: ["Datele mele", "My data"],
  dataBody: ["Jurnalul, rețetele salvate și check-in-urile rămân în această aplicație, pe dispozitiv. SPM funcționează fără cont, publicitate sau analiză de utilizare. Ștergerea datelor browserului sau dezinstalarea aplicației poate șterge jurnalul.", "Your journal, saved recipes and check-ins stay on this device. SPM runs without an account, advertising or usage analytics. Clearing browser data or uninstalling the app can erase your journal."],
  dataShare: ["Doar tu alegi dacă distribui un rezumat. Acesta conține perioada, numărul sesiunilor și totalul înregistrărilor de efort.", "You choose whether to share a summary. It contains the dates, number of completed sessions and total training entries."],
  deleteData: ["Șterge datele SPM", "Delete SPM data"],
  error: ["Operația a eșuat. Verifică dacă stocarea locală este disponibilă și încearcă din nou.", "This could not be saved. Check that local storage is available and try again."],
  sessionSaved: ["Sesiune salvată în jurnal.", "Session saved to your journal."],
  localData: ["Date locale", "Local data"],
  deleteQuestion: ["Ștergi jurnalul?", "Delete your journal?"],
  eraseWarning: ["Toate sesiunile, check-in-urile și rețetele salvate vor fi șterse definitiv de pe acest dispozitiv.", "All sessions, check-ins and saved recipes on this device will be permanently deleted."],
  keep: ["Păstrează datele", "Keep my data"],
  erase: ["Șterge definitiv", "Delete permanently"],
  erased: ["Datele SPM au fost șterse.", "SPM data deleted."],
  effortSaved: ["Efort adăugat în jurnal.", "Training entry saved."],
  installed: ["SPM a fost instalat.", "SPM installed."],
  offlineFail: ["Pentru acces offline, redeschide SPM când ai conexiune.", "For offline access, reopen SPM when you are connected."],
  storageNeeded: ["Jurnalul are nevoie de acces la stocarea locală a browserului.", "The journal needs access to local browser storage."],
};
function tr(key) { return copy[key][locale==='ro'?0:1]; }

// One small, optional action a day, rooted in the posters' focus, preparation and recovery practices.
const minuteActions = [
  [['Alege o prioritate','Pick one priority'],['Alege un lucru care contează pentru tine astăzi. Spune în câteva cuvinte care este primul pas.','Choose one thing that matters to you today. Name the first step in a few words.']],
  [['Pregătește încălzirea','Set up your warm-up'],['Fă puțin loc și alege prima mișcare de încălzire. La următoarea sesiune vei ști cu ce să începi.','Clear a little space and pick your first warm-up movement. You will know where to start when your next session begins.']],
  [['Pregătește un pahar cu apă','Pour a glass of water'],['Pune apă la îndemână pentru următoarea masă.','Put a glass of water within reach for your next meal.']],
  [['Închide o distragere','Remove one distraction'],['Pune telefonul cu fața în jos pentru un minut. Observă ce merită atenția ta acum.','Put your phone face down for a minute. Notice what deserves your attention right now.']],
  [['Alege un reper tehnic','Pick a form cue'],['Alege un reper pentru următoarea serie, cum ar fi o coborâre controlată. Urmărește-l la prima repetare.','Choose one cue for your next set, such as a controlled lowering phase. Notice it on the first rep.']],
  [['Pregătește seara','Make time to wind down'],['Alege când vei începe să te liniștești în seara aceasta. Pregătește un lucru care te ajută să te odihnești.','Choose when to start winding down tonight. Set out one thing that helps you rest.']],
  [['Alege o masă','Choose a meal'],['Alege o rețetă pentru următoarea masă și verifică primul ingredient pe care îl ai deja.','Pick a recipe for your next meal and check which ingredient you already have.']]
];
function dailyMinute(key) {
  const [title,instruction]=minuteActions[parseDay(key).getDay()];
  return {title:lang(...title),instruction:lang(...instruction)};
}
