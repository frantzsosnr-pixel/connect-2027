const STORAGE_KEY = "connect2027_events";
const monthNames = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const weekdays = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const categoryLabels = {sport:"Sport",culture:"Culture et loisirs",community:"Communauté",formation:"Formation"};
let currentMonth = new Date(2027, 0, 1);
let selectedDate = new Date(2027, 0, 1);

function loadEvents() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
function formatDate(date) {
  return new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
}
function renderCalendar() {
  const grid = document.getElementById("calendarGrid");
  document.getElementById("monthTitle").textContent = `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
  grid.innerHTML = "";
  weekdays.forEach(day => {
    const el = document.createElement("div");
    el.className = "weekday"; el.textContent = day; grid.appendChild(el);
  });

  const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const offset = (first.getDay()+6)%7;
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth()+1, 0).getDate();
  const previousDays = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0).getDate();
  const totalCells = Math.ceil((offset+daysInMonth)/7)*7;
  const events = loadEvents();
  const todayKey = dateKey(new Date());

  for(let i=0;i<totalCells;i++){
    let dayNumber, date, muted=false;
    if(i<offset){ dayNumber=previousDays-offset+i+1; date=new Date(currentMonth.getFullYear(),currentMonth.getMonth()-1,dayNumber); muted=true; }
    else if(i>=offset+daysInMonth){ dayNumber=i-(offset+daysInMonth)+1; date=new Date(currentMonth.getFullYear(),currentMonth.getMonth()+1,dayNumber); muted=true; }
    else { dayNumber=i-offset+1; date=new Date(currentMonth.getFullYear(),currentMonth.getMonth(),dayNumber); }
    const key=dateKey(date);
    const dayEvents=events.filter(e=>e.date===key);
    const button=document.createElement("button");
    button.className="day"+(muted?" muted":"")+(key===dateKey(selectedDate)?" selected":"")+(key===todayKey?" today":"");
    button.type="button";
    button.innerHTML=`<span class="day-number">${dayNumber}</span><span class="day-dots">${dayEvents.slice(0,4).map(e=>`<i class="dot ${e.category}"></i>`).join("")}</span>`;
    button.setAttribute("aria-label",formatDate(date));
    button.addEventListener("click",()=>{selectedDate=date; if(muted)currentMonth=new Date(date.getFullYear(),date.getMonth(),1); renderCalendar(); renderSelectedEvents();});
    grid.appendChild(button);
  }
}
function renderSelectedEvents(){
  const key=dateKey(selectedDate);
  document.getElementById("selectedDateTitle").textContent=formatDate(selectedDate);
  const container=document.getElementById("selectedEvents");
  const events=loadEvents().filter(e=>e.date===key).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
  if(!events.length){container.innerHTML='<p class="empty-state">Aucune activité enregistrée pour cette date.</p>';return;}
  container.innerHTML="";
  events.forEach(event=>{
    const item=document.createElement("article"); item.className="event-item";
    const title=document.createElement("strong"); title.textContent=event.title;
    const meta=document.createElement("small");
    meta.textContent=`${event.time||"Heure à confirmer"} · ${categoryLabels[event.category]||"Autre"}`;
    const place=document.createElement("small"); place.textContent=`Lieu : ${event.place||"À confirmer"}`;
    const desc=document.createElement("p"); desc.textContent=event.description||"Aucune description.";
    item.append(title,meta,document.createElement("br"),place,desc); container.appendChild(item);
  });
}
document.getElementById("prevMonth").addEventListener("click",()=>{currentMonth.setMonth(currentMonth.getMonth()-1);renderCalendar();});
document.getElementById("nextMonth").addEventListener("click",()=>{currentMonth.setMonth(currentMonth.getMonth()+1);renderCalendar();});
document.getElementById("todayBtn").addEventListener("click",()=>{const now=new Date();currentMonth=new Date(now.getFullYear(),now.getMonth(),1);selectedDate=now;renderCalendar();renderSelectedEvents();});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
renderCalendar();
renderSelectedEvents();

/*
  GESTION DES ACTIVITÉS
  Pour ajouter une activité, ouvrez la console du navigateur (F12)
  et exécutez la fonction addConnectEvent(...) ci-dessous.
  Exemple :
  addConnectEvent({
    title: "Quiz Time",
    date: "2027-02-12",
    time: "15:00",
    place: "Espace des Filles",
    category: "culture",
    description: "Concours de culture générale."
  });
*/
window.addConnectEvent = function(event){
  const required=["title","date","place","category"];
  if(!event || required.some(key=>!event[key])) {
    console.error("Il faut fournir au minimum title, date, place et category."); return;
  }
  const events=loadEvents();
  events.push({...event,id:crypto.randomUUID()});
  saveEvents(events);
  renderCalendar();
  renderSelectedEvents();
  console.log("Activité ajoutée au calendrier.");
};
window.getConnectEvents = () => loadEvents();
window.deleteConnectEvent = function(id){
  saveEvents(loadEvents().filter(event=>event.id!==id));
  renderCalendar(); renderSelectedEvents();
};

// Formulaire de gestion local des activités
const eventForm = document.getElementById("eventForm");
const formMessage = document.getElementById("formMessage");
const adminEventList = document.getElementById("adminEventList");

function renderAdminEvents(){
  if(!adminEventList) return;
  const events=loadEvents().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  adminEventList.innerHTML="";
  if(events.length===0){
    adminEventList.innerHTML='<p class="empty-state">Aucune activité enregistrée.</p>';
    return;
  }
  events.forEach(event=>{
    const row=document.createElement("div");
    row.className="admin-row";
    const info=document.createElement("div");
    const title=document.createElement("strong");
    title.textContent=event.title;
    const details=document.createElement("small");
    details.textContent=`${event.date} · ${event.time||"Heure à confirmer"} · ${event.place}`;
    info.append(title,details);
    const remove=document.createElement("button");
    remove.className="delete-event";
    remove.type="button";
    remove.textContent="Supprimer";
    remove.addEventListener("click",()=>{
      if(confirm(`Supprimer l’activité « ${event.title} » ?`)){
        deleteConnectEvent(event.id);
        renderAdminEvents();
      }
    });
    row.append(info,remove);
    adminEventList.appendChild(row);
  });
}

if(eventForm){
  eventForm.addEventListener("submit",function(e){
    e.preventDefault();
    const data=new FormData(eventForm);
    const event={
      title:String(data.get("title")).trim(),
      date:String(data.get("date")),
      time:String(data.get("time")),
      place:String(data.get("place")).trim(),
      category:String(data.get("category")),
      description:String(data.get("description")).trim()
    };
    if(!event.title||!event.date||!event.place) return;
    addConnectEvent(event);
    selectedDate=new Date(event.date+"T12:00:00");
    currentMonth=new Date(selectedDate.getFullYear(),selectedDate.getMonth(),1);
    renderCalendar();
    renderSelectedEvents();
    renderAdminEvents();
    eventForm.reset();
    formMessage.textContent="Activité ajoutée au calendrier sur cet appareil.";
  });
}
renderAdminEvents();
