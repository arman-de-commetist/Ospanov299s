const themeToggle = document.getElementById('themeToggle');
function applyTheme(theme){
  document.body.classList.toggle('light', theme === 'light');
  themeToggle?.setAttribute('aria-pressed', theme === 'light');
  localStorage.setItem('qs-theme', theme);
}
const savedTheme = localStorage.getItem('qs-theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light':'dark');
applyTheme(savedTheme);
if(themeToggle){
  themeToggle.addEventListener('click', () => {
    const next = document.body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(next);
  });
}

const drawer = document.getElementById('drawer');
const menuBtn = document.getElementById('menuBtn');
if(menuBtn){
  menuBtn.addEventListener('click', ()=>{
    const isOpen = drawer.classList.toggle('open');
    drawer.setAttribute('aria-hidden', String(!isOpen));
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

let pomodoroTimer = null;
const startBtn = document.getElementById('startPomodoro');
const stopBtn = document.getElementById('stopPomodoro');
const minutesInput = document.getElementById('minutes');
const pomodoroStatus = document.getElementById('pomodoroStatus');
function notify(text){
  if(pomodoroStatus) pomodoroStatus.textContent = text;
  if(navigator.vibrate) navigator.vibrate([80, 40, 80]);
  document.title = '⏰ ' + text.replace(/\.+$/, '');
}
startBtn?.addEventListener('click', () => {
  const mins = Math.min(Math.max(parseInt(minutesInput.value || '25', 10), 1), 120);
  const target = Date.now() + mins * 60 * 1000;
  clearInterval(pomodoroTimer);
  if(pomodoroStatus) pomodoroStatus.textContent = `Таймер запущен на ${mins} мин…`;
  pomodoroTimer = setInterval(()=>{
    const left = Math.max(0, target - Date.now());
    const m = Math.floor(left/60000);
    const s = Math.floor((left%60000)/1000).toString().padStart(2,'0');
    if(pomodoroStatus) pomodoroStatus.textContent = `Осталось: ${m}:${s}`;
    if(left <= 0){
      clearInterval(pomodoroTimer);
      notify('Время вышло. Сделайте паузу.');
    }
  }, 250);
});
stopBtn?.addEventListener('click', ()=>{ clearInterval(pomodoroTimer); if(pomodoroStatus) pomodoroStatus.textContent = 'Остановлено.'; document.title = 'QuietSpace — пространство для интровертов'; });

const journalKey = 'qs-journal';
const journalText = document.getElementById('journalText');
const journalSaved = document.getElementById('journalSaved');
if(journalText) journalText.value = localStorage.getItem(journalKey) || '';
const saveJournalBtn = document.getElementById('saveJournal');
const clearJournalBtn = document.getElementById('clearJournal');
saveJournalBtn?.addEventListener('click', ()=>{
  localStorage.setItem(journalKey, journalText.value);
  if(journalSaved){ journalSaved.textContent = 'Сохранено локально.'; setTimeout(()=> journalSaved.textContent = '', 2500); }
});
clearJournalBtn?.addEventListener('click', ()=>{
  if(journalText) journalText.value=''; localStorage.removeItem(journalKey); if(journalSaved){ journalSaved.textContent='Очищено.'; setTimeout(()=> journalSaved.textContent = '', 2000); }
});

const energyItems = [
  { id:'walk', name:'Короткая прогулка', type:'plus' },
  { id:'music', name:'Фоновая музыка', type:'plus' },
  { id:'social', name:'Много сообщений', type:'minus' },
  { id:'noise', name:'Шумные места', type:'minus' },
  { id:'solo', name:'Время в одиночку', type:'plus' },
  { id:'calls', name:'Созвоны без повестки', type:'minus' },
];
const energyKey = 'qs-energy';
const energyList = document.getElementById('energyList');
const savedEnergy = JSON.parse(localStorage.getItem(energyKey) || '{}');
function renderEnergy(){
  if(!energyList) return;
  energyList.innerHTML = '';
  energyItems.forEach(it => {
    const item = document.createElement('div');
    item.className = 'item';
    const id = `energy-${it.id}`;
    item.innerHTML = `
      <input id="${id}" type="checkbox" ${savedEnergy[it.id]?'checked':''} aria-label="${it.name}"/>
      <label for="${id}" style="flex:1">${it.name}</label>
      <span class="badge" title="${it.type==='plus'?'Даёт энергию':'Забирает энергию'}">${it.type==='plus'?'＋':'－'}</span>
    `;
    item.querySelector('input').addEventListener('change', (e)=>{
      savedEnergy[it.id] = e.target.checked;
      localStorage.setItem(energyKey, JSON.stringify(savedEnergy));
    });
    energyList.appendChild(item);
  });
}
renderEnergy();

const subscribeForm = document.getElementById('subscribeForm');
const subscribeMsg = document.getElementById('subscribeMsg');
subscribeForm?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if(subscribeMsg) subscribeMsg.textContent='Проверьте e‑mail.'; return; }
  localStorage.setItem('qs-subscriber', email);
  if(subscribeMsg) subscribeMsg.textContent = 'Спасибо! Мы напишем редко и по делу.';
  subscribeForm.reset();
});

const contactForm = document.getElementById('contactForm');
const contactMsg = document.getElementById('contactMsg');
contactForm?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(contactForm));
  if(!data.name || !data.cemail || !data.message){ if(contactMsg) contactMsg.textContent = 'Заполните все поля.'; return; }
  if(contactMsg) contactMsg.textContent = 'Сообщение сохранено локально. Мы с вами!';
  localStorage.setItem('qs-last-contact', JSON.stringify({ ...data, at: new Date().toISOString() }));
  contactForm.reset();
});

document.querySelectorAll('[data-modal-open]').forEach(btn => {
  btn.addEventListener('click', ()=>{
    const dlg = document.querySelector(btn.getAttribute('data-modal-open'));
    if(dlg && typeof dlg.showModal === 'function') dlg.showModal();
  });
});

const exportLink = document.getElementById('exportData');
const clearAllLink = document.getElementById('clearAll');
exportLink?.addEventListener('click', (e)=>{
  e.preventDefault();
  const payload = {
    journal: localStorage.getItem(journalKey) || '',
    energy: JSON.parse(localStorage.getItem(energyKey) || '{}'),
    subscriber: localStorage.getItem('qs-subscriber') || null,
    lastContact: JSON.parse(localStorage.getItem('qs-last-contact') || 'null'),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'quietspace-data.json'; a.click();
  URL.revokeObjectURL(url);
});
clearAllLink?.addEventListener('click', (e)=>{
  e.preventDefault();
  if(confirm('Очистить локальные данные QuietSpace?')){
    [journalKey, energyKey, 'qs-subscriber', 'qs-last-contact'].forEach(k=> localStorage.removeItem(k));
    alert('Готово.');
  }
});

let deferredPrompt;
const installBtn = document.getElementById('installPWA');
window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); deferredPrompt = e; if(installBtn) installBtn.style.opacity = 1; });
installBtn?.addEventListener('click', (e)=>{ e.preventDefault(); if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt = null; }});
