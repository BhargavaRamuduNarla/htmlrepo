const TASKS = [
  { id: 'wake', title: 'Wake up', time: '6:00 AM', category: 'Morning', icon: '☀', detail: 'Start your day' },
  { id: 'gym', title: 'Gym', time: '6:30 – 7:30 AM', category: 'Morning', icon: '⌁', detail: '1 hour' },
  { id: 'fresh-morning', title: 'Fresh up', time: '7:30 – 8:00 AM', category: 'Morning', icon: '♧', detail: 'Get ready' },
  { id: 'cooking', title: 'Cooking', time: '8:00 – 9:00 AM', category: 'Morning', icon: '♨', detail: 'Prepare breakfast & meals' },
  { id: 'office-ready', title: 'Ready for office', time: '9:00 – 9:30 AM', category: 'Morning', icon: '◉', detail: 'Get set for work' },
  { id: 'office', title: 'Office', time: '9:30 AM – 7:30 PM', category: 'Work & learning', icon: '▤', detail: 'Includes lunch' },
  { id: 'powerapps', title: 'Learn Power Apps', time: '1 hour · anytime during office', category: 'Work & learning', icon: '⌘', detail: 'Can be split into smaller sessions', learning: true },
  { id: 'tuition', title: 'Tuition', time: '7:30 – 9:00 PM', category: 'Evening', icon: '▱', detail: 'Teaching time' },
  { id: 'fresh-evening', title: 'Fresh up', time: '9:00 – 9:30 PM', category: 'Evening', icon: '♧', detail: 'Reset after the day' },
  { id: 'dinner', title: 'Dinner', time: '9:30 – 10:00 PM', category: 'Evening', icon: '♨', detail: 'Evening meal' },
  { id: 'class', title: 'Class / learning', time: '10:00 – 11:00 PM', category: 'Evening', icon: '✳', detail: 'Your learning hour' },
  { id: 'sleep', title: 'Sleep', time: '11:00 PM – 6:00 AM', category: 'Evening', icon: '☾', detail: '7 hours of rest' },
];
const STORE_KEY = 'daymark-routine-v1';
const state = loadState();
let selectedDate = new Date();
const $ = (selector) => document.querySelector(selector);
const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const dayData = (date) => state[dateKey(date)] || { tasks: {}, note: '' };
const isWeekday = (date) => date.getDay() >= 1 && date.getDay() <= 5;
function loadState(){ try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; } }
function persist(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
function mondayOf(date){ const d = new Date(date); d.setHours(0,0,0,0); d.setDate(d.getDate() + (d.getDay() === 0 ? -6 : 1-d.getDay())); return d; }
function weekDates(date){ const m=mondayOf(date); return Array.from({length:5},(_,i)=>{const d=new Date(m); d.setDate(m.getDate()+i); return d;}); }
function formatLong(date){return new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(date);}
function formatShort(date, opts={weekday:'short',day:'numeric'}){return new Intl.DateTimeFormat('en',opts).format(date);}
function completion(date){ const t=dayData(date).tasks; const done=TASKS.filter(x=>t[x.id]?.done).length; return {done,total:TASKS.length,rate:Math.round(done/TASKS.length*100)}; }
function render(){
  $('#todayLabel').textContent = new Intl.DateTimeFormat('en',{weekday:'short',month:'short',day:'numeric'}).format(new Date());
  renderWeek(); renderDay();
}
function renderWeek(){
  const dates=weekDates(selectedDate); $('#weekRange').textContent=`${formatShort(dates[0],{month:'short',day:'numeric'})} — ${formatShort(dates[4],{month:'short',day:'numeric'})}`;
  $('#weekDays').innerHTML=dates.map((d,i)=>{const c=completion(d), key=dateKey(d), active=key===dateKey(selectedDate), today=key===dateKey(new Date());return `<button class="week-day ${active?'selected':''} ${today?'is-today':''}" data-date="${key}"><span class="weekday-name">${['MON','TUE','WED','THU','FRI'][i]}</span><span class="weekday-number">${d.getDate()}</span><span class="day-mini-track"><i style="width:${c.rate}%"></i></span><span class="weekday-rate">${c.rate}%</span></button>`;}).join('');
  $('#weekDays').querySelectorAll('[data-date]').forEach(btn=>btn.addEventListener('click',()=>{selectedDate=new Date(`${btn.dataset.date}T12:00:00`);render();}));
}
function renderDay(){
  const data=dayData(selectedDate), c=completion(selectedDate);
  $('#selectedDayLabel').textContent=dateKey(selectedDate)===dateKey(new Date())?'TODAY · '+formatShort(selectedDate,{month:'long',day:'numeric'}):formatShort(selectedDate,{weekday:'long'}).toUpperCase();
  $('#selectedDateLabel').textContent=formatLong(selectedDate);
  $('#progressPercent').textContent=`${c.rate}%`;$('#progressCount').textContent=`${c.done} of ${c.total} complete`;$('#progressRing').style.setProperty('--progress',`${c.rate*3.6}deg`);
  $('#taskCount').textContent=`${TASKS.length} TASKS`;
  $('#taskList').innerHTML=TASKS.map((task,index)=>{const entry=data.tasks[task.id]||{},done=!!entry.done;return `<article class="task-row ${done?'completed':''}"><div class="task-number">${String(index+1).padStart(2,'0')}</div><button class="task-check ${done?'checked':''}" data-toggle="${task.id}" aria-label="Mark ${task.title} ${done?'incomplete':'complete'}">${done?'✓':''}</button><div class="task-symbol">${task.icon}</div><div class="task-info"><div class="task-title-line"><h4>${task.title}</h4>${task.learning?`<span class="learning-chip">FLEXIBLE</span>`:''}</div><p>${task.time}<span> · </span>${task.detail}</p>${task.learning?`<div class="learning-input"><label for="learningMinutes">Time spent</label><input id="learningMinutes" type="number" min="0" max="300" step="5" value="${entry.minutes||''}" placeholder="0"/><span>min</span></div>`:''}<div class="reason-wrap ${done?'hidden':''}"><label for="reason-${task.id}">Reason <span>· if incomplete</span></label><input id="reason-${task.id}" data-reason="${task.id}" value="${escapeAttr(entry.reason||'')}" placeholder="What got in the way?" /></div></div><span class="task-status ${done?'done':''}">${done?'DONE':'PENDING'}</span></article>`;}).join('');
  $('#dailyNote').value=data.note||'';
  $('#taskList').querySelectorAll('[data-toggle]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.toggle;data.tasks[id] ||= {};data.tasks[id].done=!data.tasks[id].done;if(data.tasks[id].done)data.tasks[id].reason='';state[dateKey(selectedDate)]=data;persist();render();}));
  $('#taskList').querySelectorAll('[data-reason]').forEach(input=>input.addEventListener('input',()=>{data.tasks[input.dataset.reason] ||= {};data.tasks[input.dataset.reason].reason=input.value;state[dateKey(selectedDate)]=data;persist();renderWeek();}));
  const mins=$('#learningMinutes');mins.addEventListener('input',()=>{data.tasks.powerapps ||= {};data.tasks.powerapps.minutes=Math.max(0,Number(mins.value)||0);data.tasks.powerapps.done=data.tasks.powerapps.minutes>=60;state[dateKey(selectedDate)]=data;persist();renderWeek();const row=mins.closest('.task-row'),done=data.tasks.powerapps.done;row.classList.toggle('completed',done);row.querySelector('.task-check').classList.toggle('checked',done);row.querySelector('.task-check').textContent=done?'✓':'';row.querySelector('.task-status').classList.toggle('done',done);row.querySelector('.task-status').textContent=done?'DONE':'PENDING';row.querySelector('.reason-wrap').classList.toggle('hidden',done);updateProgressOnly();});
  $('#dailyNote').oninput=(e)=>{data.note=e.target.value;state[dateKey(selectedDate)]=data;persist();};
}
function updateProgressOnly(){const c=completion(selectedDate);$('#progressPercent').textContent=`${c.rate}%`;$('#progressCount').textContent=`${c.done} of ${c.total} complete`;$('#progressRing').style.setProperty('--progress',`${c.rate*3.6}deg`);}
function escapeAttr(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderDashboard(){
  const dates=weekDates(selectedDate), totals=dates.map(d=>completion(d)), done=totals.reduce((n,x)=>n+x.done,0), rate=Math.round(done/(TASKS.length*5)*100);const bestIndex=totals.reduce((best,x,i)=>x.rate>totals[best].rate?i:best,0);const learning=dates.reduce((n,d)=>n+(Number(dayData(d).tasks.powerapps?.minutes)||0),0);
  $('#weeklyRate').textContent=rate;$('#weeklyBar').style.width=`${rate}%`;$('#weeklyDone').textContent=`${done} of ${TASKS.length*5} tasks done`;$('#bestDay').textContent=totals.some(x=>x.done)?['Monday','Tuesday','Wednesday','Thursday','Friday'][bestIndex]:'—';$('#bestDayFoot').textContent=totals.some(x=>x.done)?`${totals[bestIndex].rate}% completion`:'Your top completion day';$('#learningTotal').textContent=learning;
  const ds=dates.map(d=>formatShort(d,{month:'short',day:'numeric'}));$('#dashboardWeekLabel').textContent=`${ds[0]} — ${ds[4]}  ›`;
  $('#barChart').innerHTML=dates.map((d,i)=>`<div class="bar-column"><div class="bar-value">${totals[i].rate}%</div><div class="bar-track"><i style="height:${totals[i].rate}%"></i></div><span>${['Mon','Tue','Wed','Thu','Fri'][i]}</span></div>`).join('');
  const cats=[...new Set(TASKS.map(t=>t.category))];$('#categoryList').innerHTML=cats.map(cat=>{const catTasks=TASKS.filter(t=>t.category===cat);let n=0;dates.forEach(d=>catTasks.forEach(t=>{if(dayData(d).tasks[t.id]?.done)n++;}));const total=catTasks.length*5,p=Math.round(n/total*100);return `<div class="category-row"><div class="category-label"><span>${cat}</span><b>${p}%</b></div><div class="category-track"><i style="width:${p}%"></i></div><small>${n} of ${total} tasks</small></div>`;}).join('');
  const reasons=[];dates.forEach(d=>TASKS.forEach(t=>{const r=dayData(d).tasks[t.id]?.reason;if(r?.trim())reasons.push({date:d,task:t.title,reason:r});}));$('#reasonCount').textContent=`${reasons.length} ${reasons.length===1?'NOTE':'NOTES'}`;
  $('#reasonList').innerHTML=reasons.length?reasons.map(x=>`<div class="reason-item"><span class="reason-date">${formatShort(x.date,{weekday:'short',month:'short',day:'numeric'})}</span><b>${x.task}</b><p>${escapeHtml(x.reason)}</p></div>`).join(''):`<div class="empty-state"><span>✎</span><div><b>No reflections yet</b><p>If a task is incomplete, add a reason in your daily tracker and it will show up here.</p></div></div>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function showView(name){const dash=name==='dashboard';$('#trackerView').classList.toggle('hidden',dash);$('#dashboardView').classList.toggle('hidden',!dash);document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===name));$('#crumbLabel').textContent=dash?'Dashboard':'Daily tracker';if(dash)renderDashboard();}
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>showView(btn.dataset.view)));
$('#todayButton').addEventListener('click',()=>{selectedDate=new Date();render();});
$('#dashboardWeekLabel').addEventListener('click',()=>{selectedDate=new Date();renderDashboard();});
document.addEventListener('click',e=>{if(e.target.closest('[data-view="dashboard"]'))renderDashboard();});
render();

