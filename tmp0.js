
/* ════════════════════════════════════════════
   DATA LAYER
════════════════════════════════════════════ */
const DB = {
  getUsers()       { try{return JSON.parse(localStorage.getItem('nm_users')||'[]')}catch{return[]} },
  saveUsers(u)     { localStorage.setItem('nm_users',JSON.stringify(u)); },
  getSession()     { try{return JSON.parse(localStorage.getItem('nm_session')||'null')}catch{return null} },
  setSession(s)    { localStorage.setItem('nm_session',JSON.stringify(s)); },
  clearSession()   { localStorage.removeItem('nm_session'); },
  getMessages()    { try{return JSON.parse(localStorage.getItem('nm_messages')||'[]')}catch{return[]} },
  saveMessages(m)  { localStorage.setItem('nm_messages',JSON.stringify(m)); },
  getUserById(id)  { return this.getUsers().find(u=>u.id===id); },
  getCurrentUser() { const s=this.getSession(); if(!s)return null; return this.getUserById(s.userId); },
  updateUser(upd)  {
    const users=this.getUsers();
    const i=users.findIndex(u=>u.id===upd.id);
    if(i!==-1){users[i]=upd; this.saveUsers(users);}
  }
};

/* ════════════════════════════════════════════
   DEMO SEED DATA
════════════════════════════════════════════ */
function seedDemoUsers() {
  const users = DB.getUsers();
  if (users.some(u=>u.isDemo)) return;
  const demos = [
    { id:'d1', isDemo:true, username:'sarah_j', email:'sarah@demo.com', password:'demo123',
      firstName:'Sarah', lastName:'Johnson', bio:'Clean, organized, loves cooking Italian. Early riser! Very easy to live with 🌞',
      budget:850, location:'Downtown', preferences:['non-smoker','quiet','cooking','early-bird'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=300&h=300&fit=crop&crop=face' },
    { id:'d2', isDemo:true, username:'mikec', email:'mike@demo.com', password:'demo123',
      firstName:'Mike', lastName:'Chen', bio:'UX designer & night owl. Love my cat 🐱 and late-night gaming sessions. Super tidy!',
      budget:650, location:'Midtown', preferences:['pet-friendly','social','night-owl','wfh','gaming'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face' },
    { id:'d3', isDemo:true, username:'emily_d', email:'emily@demo.com', password:'demo123',
      firstName:'Emily', lastName:'Davis', bio:'Yoga instructor & fitness enthusiast. Quiet mornings are sacred. Vegan chef on weekends 🥗',
      budget:700, location:'East Side', preferences:['non-smoker','quiet','fitness','early-bird','veg'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face' },
    { id:'d4', isDemo:true, username:'alex_r', email:'alex@demo.com', password:'demo123',
      firstName:'Alex', lastName:'Rodriguez', bio:'High school teacher by day, bookworm by night. Very responsible, tidy, and considerate.',
      budget:900, location:'Brooklyn', preferences:['quiet','non-smoker','early-bird','cooking'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face' },
    { id:'d5', isDemo:true, username:'lisa_k', email:'lisa@demo.com', password:'demo123',
      firstName:'Lisa', lastName:'Kim', bio:'Night-shift nurse. Love plants, baking, and a clean shared space. Super friendly! 🌿',
      budget:750, location:'Williamsburg', preferences:['non-smoker','night-owl','cooking','quiet'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=300&h=300&fit=crop&crop=face' },
    { id:'d6', isDemo:true, username:'james_w', email:'james@demo.com', password:'demo123',
      firstName:'James', lastName:'Wilson', bio:'Software dev, gamer, very chill. Just need a clean common area and good WiFi 🖥️',
      budget:800, location:'Downtown', preferences:['wfh','social','fitness','night-owl','gaming'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=face' },
    { id:'d7', isDemo:true, username:'priya_s', email:'priya@demo.com', password:'demo123',
      firstName:'Priya', lastName:'Sharma', bio:'Data scientist & music lover 🎵. Vegetarian, clean, early bird. Love cooking Indian food!',
      budget:720, location:'South Side', preferences:['non-smoker','quiet','veg','music','cooking','early-bird'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=face' },
    { id:'d8', isDemo:true, username:'jake_m', email:'jake@demo.com', password:'demo123',
      firstName:'Jake', lastName:'Martinez', bio:'Creative director, very social, loves hosting dinner parties. Great cook! 🍕',
      budget:950, location:'Uptown', preferences:['social','cooking','pet-friendly','music'],
      likes:[], likedBy:[], matches:[], profileCompleted:true,
      avatar:'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=300&h=300&fit=crop&crop=face' }
  ];
  DB.saveUsers([...users, ...demos]);
}

/* ════════════════════════════════════════════
   MATCHING ALGORITHM
════════════════════════════════════════════ */
function calcScore(u1, u2) {
  let score = 0;
  const diff = Math.abs((u1.budget||700)-(u2.budget||700));
  score += Math.max(0, 35 - diff/20);
  const p1=u1.preferences||[], p2=u2.preferences||[];
  const common=p1.filter(p=>p2.includes(p)).length;
  score += (common/Math.max(p1.length,p2.length,1))*50;
  const l1=(u1.location||'').toLowerCase(), l2=(u2.location||'').toLowerCase();
  if(l1&&l2&&(l1.includes(l2)||l2.includes(l1))) score+=15;
  else if(l1&&l2) score+=5;
  return Math.round(Math.min(100,score));
}

function getDiscoverPool(filters={}) {
  const me = DB.getCurrentUser(); if(!me) return [];
  const all = DB.getUsers();
  return all.filter(u => {
    if(u.id===me.id||!u.profileCompleted) return false;
    if((me.likes||[]).includes(u.id)) return false;
    if((me.passes||[]).includes(u.id)) return false;
    const score=calcScore(me,u);
    if(filters.minScore && score < filters.minScore) return false;
    if(filters.maxBudget && u.budget > filters.maxBudget) return false;
    if(filters.location && !(u.location||'').toLowerCase().includes(filters.location.toLowerCase())) return false;
    return true;
  }).map(u=>({...u, score:calcScore(me,u)})).sort((a,b)=>b.score-a.score);
}

/* ════════════════════════════════════════════
   AUTH
════════════════════════════════════════════ */
let currentAuthMode = 'login';
let celebrationTarget = null;
let activeFilters = {};
let currentExploreFilter = 'all';
let activeChatId = null;
let chatPollInterval = null;
const replyScheduled = {};

function switchAuth(mode) {
  currentAuthMode = mode;
  document.getElementById('loginForm').style.display = mode==='login'?'':'none';
  document.getElementById('registerForm').style.display = mode==='register'?'':'none';
  document.querySelectorAll('.seg-btn').forEach((b,i)=>{
    b.classList.toggle('active',(i===0&&mode==='login')||(i===1&&mode==='register'));
  });
  clearAuthErr();
}

function showAuthErr(m) {
  const e=document.getElementById('authError');
  e.textContent=m; e.style.display='block';
}
function clearAuthErr() { document.getElementById('authError').style.display='none'; }

function doLogin() {
  const email=document.getElementById('loginEmail').value.trim();
  const pass=document.getElementById('loginPassword').value;
  if(!email||!pass) return showAuthErr('Please fill in all fields.');
  const user=DB.getUsers().find(u=>u.email===email);
  if(!user||user.password!==pass) return showAuthErr('Invalid email or password.');
  DB.setSession({userId:user.id}); enterApp();
}

function doRegister() {
  const first=document.getElementById('regFirst').value.trim();
  const last=document.getElementById('regLast').value.trim();
  const username=document.getElementById('regUsername').value.trim();
  const email=document.getElementById('regEmail').value.trim();
  const pass=document.getElementById('regPassword').value;
  if(!first||!last||!username||!email||!pass) return showAuthErr('Please fill in all fields.');
  if(pass.length<6) return showAuthErr('Password must be at least 6 characters.');
  const users=DB.getUsers();
  if(users.some(u=>u.email===email)) return showAuthErr('Email already registered.');
  if(users.some(u=>u.username===username)) return showAuthErr('Username taken.');
  const newUser={
    id:'u'+Date.now(), isDemo:false, username, email, password:pass,
    firstName:first, lastName:last, bio:'', budget:700, location:'',
    preferences:[], likes:[], likedBy:[], matches:[], profileCompleted:true
  };
  users.push(newUser); DB.saveUsers(users);
  DB.setSession({userId:newUser.id}); enterApp();
}

function demoLogin() {
  let demoUser=DB.getUsers().find(u=>u.email==='demo@nestmate.app');
  if(!demoUser) {
    demoUser={
      id:'demo_main', isDemo:false, username:'you', email:'demo@nestmate.app', password:'demo',
      firstName:'You', lastName:'(Demo)',
      bio:'Exploring NestMate! Looking for a clean, friendly roommate.',
      budget:750, location:'Downtown',
      preferences:['non-smoker','quiet','cooking'],
      likes:[], likedBy:[], matches:[], profileCompleted:true
    };
    const users=DB.getUsers(); users.push(demoUser); DB.saveUsers(users);
  }
  DB.setSession({userId:demoUser.id}); enterApp();
}

function doLogout() {
  DB.clearSession();
  document.getElementById('appScreen').classList.remove('active');
  document.getElementById('authScreen').classList.add('active');
  toast('Signed out. See you soon! 👋');
}

/* ════════════════════════════════════════════
   APP INIT
════════════════════════════════════════════ */
function enterApp() {
  document.getElementById('authScreen').classList.remove('active');
  document.getElementById('appScreen').classList.add('active');
  clearAuthErr();
  goToTab('dashboard');
  renderCards();
  renderMatches();
  renderChatList();
  renderProfileForm();
}

function goToTab(tab) {
  document.querySelectorAll('.nav-item').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
  const tabEl=document.getElementById('tab-'+tab);
  if(tabEl) tabEl.classList.add('active');
  const panelEl=document.getElementById('panel-'+tab);
  if(panelEl) { panelEl.classList.add('active'); panelEl.classList.add('fade-in'); }
  if(tab!=='messages') closeChatView();
  if(tab==='dashboard') renderDashboard();
  if(tab==='matches') renderMatches();
  if(tab==='messages') { renderChatList(); document.getElementById('msgBadge').style.display='none'; }
  if(tab==='discover') renderCards();
  if(tab==='explore') renderExplore();
  if(tab==='profile') renderProfileForm();
}

/* ════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════ */
function renderDashboard() {
  const me=DB.getCurrentUser(); if(!me) return;
  const hour=new Date().getHours();
  const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  document.getElementById('dashGreeting').textContent=`${hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'}, ${me.firstName}! ${hour<12?'🌅':hour<18?'👋':'🌙'}`;

  const matches=me.matches||[];
  const likes=me.likes||[];
  const msgs=DB.getMessages();
  const views=(me.likedBy||[]).length*3+12;

  document.getElementById('dashMatches').textContent=matches.length;
  document.getElementById('dashViews').textContent=views;
  document.getElementById('dashLikes').textContent=likes.length;
  document.getElementById('dashMsgs').textContent=msgs.filter(m=>m.from===me.id||m.to===me.id).length;
  document.getElementById('matchCountBadge').textContent=matches.length;

  // Profile completion
  let pct=20;
  if(me.bio&&me.bio.length>10) pct+=30;
  if(me.preferences&&me.preferences.length>2) pct+=30;
  if(me.location) pct+=20;
  document.getElementById('dashPct').textContent=pct+'%';
  document.getElementById('dashBar').style.width=pct+'%';
  const tips=['Add your bio to attract matches.','Add preferences to find better matches!','Add your location for local matches.','Your profile is complete! 🎉'];
  document.getElementById('dashTips').textContent=pct<50?tips[0]:pct<70?tips[1]:pct<90?tips[2]:tips[3];

  // Recent matches
  const rm=document.getElementById('dashRecentMatches');
  if(matches.length===0) {
    rm.innerHTML='<div style="color:var(--c-muted);font-size:13px;padding:8px 0;">Swipe to find your first match!</div>';
  } else {
    rm.innerHTML=[...matches].reverse().slice(0,8).map(id=>{
      const u=DB.getUserById(id); if(!u) return '';
      const bg=u.avatar?`url('${u.avatar}') center/cover`:`var(--c-surface2)`;
      return `<div class="recent-avatar-item" onclick="openChat('${u.id}')">
        <div class="recent-avatar" style="background:${bg};"></div>
        <span class="recent-avatar-name">${u.firstName}</span>
      </div>`;
    }).join('');
  }

  // Activity
  const feed=document.getElementById('activityFeed');
  const items=[];
  if(matches.length>0) {
    const u=DB.getUserById(matches[matches.length-1]);
    if(u) items.push(`<div class="activity-item"><div class="activity-avatar-sm" style="background:${u.avatar?`url('${u.avatar}') center/cover`:'var(--c-surface3)'};background-size:cover;"></div><div class="activity-text"><strong>Matched with ${u.firstName}!</strong><p>You both liked each other 🎉</p></div><span class="activity-time">Today</span></div>`);
  }
  if(likes.length>0) items.push(`<div class="activity-item"><div class="activity-avatar-sm">👍</div><div class="activity-text"><strong>You liked ${likes.length} profile${likes.length>1?'s':''}</strong><p>Keep swiping!</p></div><span class="activity-time">Today</span></div>`);
  items.push(`<div class="activity-item"><div class="activity-avatar-sm">⭐</div><div class="activity-text"><strong>Profile active</strong><p>People can find and like you.</p></div><span class="activity-time">Now</span></div>`);
  feed.innerHTML=items.join('');
}

/* ════════════════════════════════════════════
   CARDS / SWIPE
════════════════════════════════════════════ */
let cards=[], currentIdx=0;

function renderCards() {
  cards=getDiscoverPool(activeFilters);
  currentIdx=0;
  const stack=document.getElementById('cardStack');
  const noMore=document.getElementById('noMoreCards');
  stack.innerHTML=''; stack.appendChild(noMore);
  if(cards.length===0){noMore.style.display='flex';return;}
  noMore.style.display='none';
  const show=Math.min(3,cards.length);
  for(let i=show-1;i>=0;i--) buildCard(cards[i],i);
}

function buildCard(user,idx,prepend=false) {
  const stack=document.getElementById('cardStack');
  const card=document.createElement('div');
  card.className='roommate-card';
  card.dataset.uid=user.id;
  card.style.zIndex=cards.length-idx;
  const visIdx=Math.min(2,idx);
  const scale=1-(visIdx*0.04); const ty=visIdx*10;
  card.style.transform=`scale(${scale}) translateY(${ty}px)`;
  card.style.transition='transform 0.3s ease';

  const prefs=(user.preferences||[]).slice(0,3).map(p=>{
    const map={
      'non-smoker':'🚭 Non-smoker','pet-friendly':'🐾 Pet Friendly','quiet':'🤫 Quiet',
      'social':'🎉 Social','early-bird':'🌅 Early Bird','night-owl':'🦉 Night Owl',
      'fitness':'🏋️ Fitness','cooking':'🍳 Cooking','wfh':'💻 WFH',
      'veg':'🥗 Vegetarian','music':'🎵 Music','gaming':'🎮 Gamer'
    };
    return `<span class="chip chip-p">${map[p]||p}</span>`;
  }).join('');

  const scoreColor=user.score>80?'var(--c-accent)':user.score>60?'var(--c-gold)':'var(--c-p3)';

  card.innerHTML=`
    <div class="card-photo-area">
      ${user.avatar
        ?`<img class="card-photo" src="${user.avatar}" alt="${user.firstName}" onerror="this.parentElement.innerHTML='<div class=\\'card-photo-placeholder\\'>👤</div>'">`
        :`<div class="card-photo-placeholder">👤</div>`}
      <div class="card-photo-overlay"></div>
      <div class="card-match-badge" style="border-color:rgba(${scoreColor===user.score>80?'6,214,160':'245,158,11'},0.4);">
        <i class="bi bi-stars"></i> ${user.score}% match
      </div>
      <div class="budget-pill">💰 $${user.budget}/mo</div>
    </div>
    <div class="swipe-stamp stamp-like">LIKE ✓</div>
    <div class="swipe-stamp stamp-nope">NOPE ✗</div>
    <div class="card-content">
      <div class="card-name">${user.firstName} ${user.lastName}</div>
      <div class="card-loc"><i class="bi bi-geo-alt-fill" style="color:var(--c-p3)"></i>${user.location||'Location not set'}</div>
      <div class="card-bio">${user.bio||'No bio yet.'}</div>
      <div>${prefs}</div>
    </div>`;

  attachDrag(card,user.id);
  if(prepend) stack.insertBefore(card,stack.firstChild);
  else stack.insertBefore(card,stack.querySelector('#noMoreCards'));
}

function attachDrag(card,uid) {
  let startX,startY,curX=0,curY=0,isDrag=false;
  const onStart=e=>{
    e.preventDefault();
    startX=e.touches?e.touches[0].clientX:e.clientX;
    startY=e.touches?e.touches[0].clientY:e.clientY;
    curX=0; curY=0; isDrag=false;
    card.classList.add('dragging');
  };
  const onMove=e=>{
    if(!card.classList.contains('dragging')) return;
    e.preventDefault();
    const nx=e.touches?e.touches[0].clientX:e.clientX;
    const ny=e.touches?e.touches[0].clientY:e.clientY;
    curX=nx-startX; curY=ny-startY;
    if(Math.abs(curX)>5) isDrag=true;
    const rot=curX/20; const threshold=0.35;
    card.style.transform=`translateX(${curX}px) translateY(${curY}px) rotate(${rot}deg)`;
    const likeEl=card.querySelector('.stamp-like');
    const nopeEl=card.querySelector('.stamp-nope');
    if(likeEl) likeEl.style.opacity=Math.min(1,curX/80*1.5);
    if(nopeEl) nopeEl.style.opacity=Math.min(1,-curX/80*1.5);
  };
  const onEnd=e=>{
    card.classList.remove('dragging');
    const likeEl=card.querySelector('.stamp-like');
    const nopeEl=card.querySelector('.stamp-nope');
    if(likeEl) likeEl.style.opacity=0;
    if(nopeEl) nopeEl.style.opacity=0;
    if(curX>100) { doSwipe(card,uid,'like'); return; }
    if(curX<-100) { doSwipe(card,uid,'nope'); return; }
    card.style.transition='transform 0.5s cubic-bezier(0.175,0.885,0.32,1.275)';
    card.style.transform='scale(1) translateY(0)';
    setTimeout(()=>card.style.transition='',500);
  };
  card.addEventListener('mousedown',onStart);
  card.addEventListener('touchstart',onStart,{passive:false});
  document.addEventListener('mousemove',onMove);
  document.addEventListener('touchmove',onMove,{passive:false});
  document.addEventListener('mouseup',onEnd);
  document.addEventListener('touchend',onEnd);
}

function swipeAction(direction) {
  const stack=document.getElementById('cardStack');
  const cardElements=Array.from(stack.querySelectorAll('.roommate-card')).filter(c=>c.style.pointerEvents!=='none');
  if(cardElements.length===0) return;
  const topCard=cardElements[cardElements.length-1];
  doSwipe(topCard,topCard.dataset.uid,direction);
}

function doSwipe(card,uid,direction) {
  const fly=direction==='like'?600:direction==='super'?0:-600;
  const flyY=direction==='super'?-600:0;
  card.style.transition='transform 0.45s cubic-bezier(0.55,0,1,0.45), opacity 0.45s ease';
  card.style.transform=`translateX(${fly}px) translateY(${flyY}px) rotate(${direction==='like'?30:direction==='super'?0:-30}deg)`;
  card.style.opacity='0';
  card.style.pointerEvents='none';
  setTimeout(()=>{card.remove(); updateStackStyles(); loadNextCard();}, 450);

  if(direction==='like'||direction==='super') handleLike(uid, direction==='super');
  else handlePass(uid);
}

function handlePass(uid) {
  const me=DB.getCurrentUser(); if(!me) return;
  const users=DB.getUsers();
  const meIdx=users.findIndex(u=>u.id===me.id);
  if(!users[meIdx].passes) users[meIdx].passes=[];
  if(!users[meIdx].passes.includes(uid)) users[meIdx].passes.push(uid);
  DB.saveUsers(users);
  toast('Passed 👋');
}

function handleLike(uid, isSuper=false) {
  const me=DB.getCurrentUser(); if(!me) return;
  const other=DB.getUserById(uid); if(!other) return;
  const users=DB.getUsers();
  const meIdx=users.findIndex(u=>u.id===me.id);
  const otherIdx=users.findIndex(u=>u.id===uid);
  if(!users[meIdx].likes) users[meIdx].likes=[];
  if(!users[meIdx].likes.includes(uid)) users[meIdx].likes.push(uid);
  if(!users[otherIdx].likedBy) users[otherIdx].likedBy=[];
  if(!users[otherIdx].likedBy.includes(me.id)) users[otherIdx].likedBy.push(me.id);

  let isMatch=(users[otherIdx].likes||[]).includes(me.id);
  if(!isMatch && users[otherIdx].isDemo) {
    if(isSuper || Math.random()>0.4) {
      if(!users[otherIdx].likes) users[otherIdx].likes=[];
      users[otherIdx].likes.push(me.id);
      isMatch=true;
    }
  }
  if(isMatch) {
    if(!users[meIdx].matches) users[meIdx].matches=[];
    if(!users[otherIdx].matches) users[otherIdx].matches=[];
    if(!users[meIdx].matches.includes(uid)) users[meIdx].matches.push(uid);
    if(!users[otherIdx].matches.includes(me.id)) users[otherIdx].matches.push(me.id);
    DB.saveUsers(users);
    celebrationTarget=uid;
    setTimeout(()=>showCelebration(other),500);
  } else {
    DB.saveUsers(users);
    toast(isSuper?`⭐ Super liked ${other.firstName}!`:`Liked ${other.firstName}! 💜`);
  }
}

function updateStackStyles() {
  const stack=document.getElementById('cardStack');
  const remaining=stack.querySelectorAll('.roommate-card');
  remaining.forEach((c,i)=>{
    const ri=remaining.length-1-i;
    const scale=1-(ri*0.04); const ty=ri*10;
    c.style.transition='transform 0.35s ease';
    c.style.transform=`scale(${scale}) translateY(${ty}px)`;
    setTimeout(()=>c.style.transition='',350);
  });
}

function loadNextCard() {
  const stack=document.getElementById('cardStack');
  currentIdx++;
  const nextLoadIdx=currentIdx+2;
  if(nextLoadIdx<cards.length) {
    buildCard(cards[nextLoadIdx],nextLoadIdx,true);
  }
  const remaining=stack.querySelectorAll('.roommate-card').length;
  if(remaining===0) { document.getElementById('noMoreCards').style.display='flex'; return; }
  document.getElementById('noMoreCards').style.display='none';
}

function resetCards() {
  const me=DB.getCurrentUser(); if(!me) return;
  const users=DB.getUsers();
  const idx=users.findIndex(u=>u.id===me.id);
  users[idx].likes=[]; users[idx].passes=[]; DB.saveUsers(users);
  activeFilters={}; renderCards();
  toast('Cards refreshed! ✨');
}

/* ════════════════════════════════════════════
   FILTER
════════════════════════════════════════════ */
function openFilter() { document.getElementById('filterModal').classList.add('show'); }
function closeFilter(e) { if(e.target.id==='filterModal') document.getElementById('filterModal').classList.remove('show'); }
function applyFilter() {
  activeFilters={
    maxBudget:parseInt(document.getElementById('filterBudget').value)||3000,
    minScore:parseInt(document.getElementById('filterScore').value)||0,
    location:document.getElementById('filterLocation').value.trim()||''
  };
  document.getElementById('filterModal').classList.remove('show');
  renderCards(); toast('Filters applied! 🎯');
}

/* ════════════════════════════════════════════
   MATCHES
════════════════════════════════════════════ */
function renderMatches() {
  const me=DB.getCurrentUser(); if(!me) return;
  const matches=me.matches||[];
  const list=document.getElementById('matchesList');
  document.getElementById('matchSubtitle').textContent=`${matches.length} mutual match${matches.length!==1?'es':''}`;
  if(matches.length===0){
    list.innerHTML=`<div class="empty-state"><i class="bi bi-heart" style="color:var(--c-p)"></i><h4>No matches yet</h4><p>Start swiping to find your perfect roommate!</p></div>`;
    return;
  }
  list.innerHTML=matches.map(id=>{
    const u=DB.getUserById(id); if(!u) return '';
    const score=calcScore(me,u);
    const prefs=(u.preferences||[]).slice(0,2).map(p=>`<span class="chip chip-p" style="font-size:10.5px;">${p}</span>`).join('');
    const r=28; const c=2*Math.PI*r; const fill=c*(score/100);
    return `<div class="match-card" onclick="openChat('${u.id}')">
      <div class="match-img" style="${u.avatar?`background:url('${u.avatar}') center/cover`:''}">
        ${u.avatar?'':`👤`}
        <div class="match-online"></div>
      </div>
      <div class="match-info">
        <div class="match-name">${u.firstName} ${u.lastName}</div>
        <div class="match-sub">💰 $${u.budget}/mo · 📍 ${u.location||'—'}</div>
        <div class="match-tags">${prefs}</div>
      </div>
      <div class="match-score-ring">
        <svg width="52" height="52" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="4"/>
          <circle cx="30" cy="30" r="${r}" fill="none" stroke="url(#rg${u.id})" stroke-width="4"
            stroke-dasharray="${fill} ${c-fill}" stroke-linecap="round"/>
          <defs><linearGradient id="rg${u.id}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#8b5cf6"/>
          </linearGradient></defs>
        </svg>
        <div class="ring-text">${score}%</div>
      </div>
    </div>`;
  }).join('');
}

/* ════════════════════════════════════════════
   CHAT
════════════════════════════════════════════ */
function renderChatList() {
  const me=DB.getCurrentUser(); if(!me) return;
  const matches=me.matches||[];
  const list=document.getElementById('chatList');
  if(matches.length===0){
    list.innerHTML=`<div class="empty-state"><i class="bi bi-chat-heart" style="color:var(--c-p)"></i><h4>No conversations yet</h4><p>Match with someone to start chatting!</p></div>`;
    return;
  }
  const allMsgs=DB.getMessages();
  list.innerHTML=matches.map(id=>{
    const u=DB.getUserById(id); if(!u) return '';
    const thread=allMsgs.filter(m=>(m.from===me.id&&m.to===id)||(m.from===id&&m.to===me.id));
    const last=thread[thread.length-1];
    const preview=last?(last.from===me.id?'You: ':'')+last.text:'Say hello! 👋';
    const time=last?formatTime(last.ts):'';
    const unread=thread.filter(m=>m.from===id&&m.to===me.id&&!m.read).length;
    return `<div class="chat-item" onclick="openChat('${u.id}')">
      <div class="chat-img" style="${u.avatar?`background:url('${u.avatar}') center/cover`:''}">
        ${u.avatar?'':`👤`}
      </div>
      <div class="chat-meta">
        <div class="chat-name">${u.firstName} ${u.lastName}</div>
        <div class="chat-preview">${escHtml(preview)}</div>
      </div>
      <div class="chat-right">
        <div class="chat-time">${time}</div>
        ${unread>0?`<div class="unread-pill">${unread}</div>`:''}
      </div>
    </div>`;
  }).join('');
}

function openChat(userId) {
  activeChatId=userId;
  const me=DB.getCurrentUser(); if(!me) return;
  const other=DB.getUserById(userId); if(!other) return;
  goToTab('messages');
  document.getElementById('chatListView').style.display='none';
  const cv=document.getElementById('chatView');
  cv.style.display='flex'; cv.classList.add('active');
  const hdAvatar=document.getElementById('chatHdrAvatar');
  hdAvatar.style.background=other.avatar?`url('${other.avatar}') center/cover`:'var(--c-surface2)';
  hdAvatar.textContent=other.avatar?'':'👤';
  document.getElementById('chatHdrName').textContent=`${other.firstName} ${other.lastName}`;
  renderMessages(); document.getElementById('msgInput').focus();
  clearInterval(chatPollInterval);
  chatPollInterval=setInterval(()=>{ if(activeChatId) renderMessages(); },2000);
  simulateDemoReply(userId);
}

function closeChatView() {
  document.getElementById('chatListView').style.display='';
  const cv=document.getElementById('chatView');
  cv.style.display='none'; cv.classList.remove('active');
  activeChatId=null; clearInterval(chatPollInterval);
}

function renderMessages() {
  const me=DB.getCurrentUser(); if(!me||!activeChatId) return;
  const all=DB.getMessages();
  let changed=false;
  const thread=all.filter(m=>(m.from===me.id&&m.to===activeChatId)||(m.from===activeChatId&&m.to===me.id))
    .sort((a,b)=>a.ts-b.ts);
  thread.forEach(m=>{
    if(m.from===activeChatId && m.to===me.id && !m.read){
      m.read = true; changed = true;
    }
  });
  if(changed) DB.saveMessages(all);
  const area=document.getElementById('msgsArea');
  const atBottom=area.scrollHeight-area.scrollTop<=area.clientHeight+60;
  area.innerHTML=thread.length===0
    ?`<div class="empty-state"><i class="bi bi-chat-heart"></i><h4>Start the conversation!</h4><p>Say hello 👋</p></div>`
    :thread.map(m=>{
        const mine=m.from===me.id;
        const t=new Date(m.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
        return `<div style="display:flex;flex-direction:column;align-items:${mine?'flex-end':'flex-start'};">
          <div class="bubble ${mine?'sent':'recv'}">${escHtml(m.text)}</div>
          <div class="msg-time">${t}</div>
        </div>`;
      }).join('');
  if(atBottom||thread.length<=1) area.scrollTop=area.scrollHeight;
}

function sendMsg() {
  const me=DB.getCurrentUser(); if(!me||!activeChatId) return;
  const input=document.getElementById('msgInput');
  const text=input.value.trim(); if(!text) return;
  input.value='';
  const msgs=DB.getMessages();
  msgs.push({id:'m'+Date.now(),from:me.id,to:activeChatId,text,ts:Date.now()});
  DB.saveMessages(msgs);
  renderMessages(); renderChatList();
  const panel=document.getElementById('panel-messages');
  if(!panel.classList.contains('active')) document.getElementById('msgBadge').style.display='flex';
}

function simulateDemoReply(userId) {
  const other=DB.getUserById(userId); if(!other||!other.isDemo) return;
  if(replyScheduled[userId]) return;
  const me=DB.getCurrentUser();
  const existing=DB.getMessages().filter(m=>m.from===userId&&m.to===me?.id);
  if(existing.length>0) return;
  replyScheduled[userId]=true;
  const replies=[
    `Hi! I saw you matched with me. I'm looking to move in next month — does that work?`,
    `Hey! Your profile looks amazing. Are you flexible on the budget?`,
    `Hello! We have so many common interests! Would you like to meet for coffee? ☕`,
    `Hi there! What's your timeline for finding a place?`,
    `Hey! I'm really excited about this match! Tell me more about yourself 😊`
  ];
  setTimeout(()=>{
    const msgs=DB.getMessages();
    const currentUser=DB.getCurrentUser(); if(!currentUser) return;
    const sent=msgs.filter(m=>m.from===currentUser.id&&m.to===userId);
    if(sent.length===0){replyScheduled[userId]=false;return;}
    msgs.push({id:'m'+Date.now(),from:userId,to:currentUser.id,text:replies[Math.floor(Math.random()*replies.length)],ts:Date.now()});
    DB.saveMessages(msgs);
    if(activeChatId===userId) renderMessages();
    else document.getElementById('msgBadge').style.display='flex';
    renderChatList();
  },3000+Math.random()*2000);
}

/* ════════════════════════════════════════════
   EXPLORE
════════════════════════════════════════════ */
function setExploreFilter(f, el) {
  currentExploreFilter=f;
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  renderExplore();
}

function renderExplore() {
  const me=DB.getCurrentUser(); if(!me) return;
  const q=(document.getElementById('exploreSearch')?.value||'').toLowerCase();
  const all=DB.getUsers().filter(u=>u.id!==me.id&&u.profileCompleted);
  const filtered=all.filter(u=>{
    if(q && !(`${u.firstName} ${u.lastName} ${u.location}`.toLowerCase().includes(q))) return false;
    if(currentExploreFilter!=='all' && !(u.preferences||[]).includes(currentExploreFilter)) return false;
    return true;
  });
  const grid=document.getElementById('exploreGrid');
  if(filtered.length===0){
    grid.innerHTML=`<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--c-muted);">No results found</div>`;
    return;
  }
  grid.innerHTML=filtered.map(u=>{
    const score=calcScore(me,u);
    const scoreColor=score>80?'var(--c-accent)':score>60?'var(--c-gold)':'var(--c-p3)';
    return `<div class="explore-card" onclick="openChat('${u.id}')">
      <div class="explore-img" style="${u.avatar?`background:url('${u.avatar}') center/cover`:''}">
        ${u.avatar?'':`👤`}
        <div class="explore-score" style="border-color:rgba(99,102,241,0.4);color:${scoreColor}">${score}%</div>
      </div>
      <div class="explore-info">
        <div class="explore-name">${u.firstName} ${u.lastName}</div>
        <div class="explore-sub">📍 ${u.location||'—'} · 💰 $${u.budget}/mo</div>
      </div>
    </div>`;
  }).join('');
}

/* ════════════════════════════════════════════
   PROFILE
════════════════════════════════════════════ */
function renderProfileForm() {
  const me=DB.getCurrentUser(); if(!me) return;
  document.getElementById('profileName').textContent=`${me.firstName} ${me.lastName}`;
  document.getElementById('profileUname').textContent=`@${me.username}`;
  document.getElementById('profileBio').value=me.bio||'';
  document.getElementById('profileLocation').value=me.location||'';
  document.getElementById('profileBudget').value=me.budget||700;
  document.getElementById('budgetVal').textContent='$'+(me.budget||700);

  const msgs=DB.getMessages();
  document.getElementById('pStatMatches').textContent=(me.matches||[]).length;
  document.getElementById('pStatLikes').textContent=(me.likes||[]).length;
  document.getElementById('pStatMsgs').textContent=msgs.filter(m=>m.from===me.id||m.to===me.id).length;

  document.querySelectorAll('#prefGrid .pref-tag').forEach(el=>{
    el.classList.toggle('sel',(me.preferences||[]).includes(el.dataset.p));
  });
}

document.addEventListener('click',e=>{
  if(e.target.classList.contains('pref-tag')) e.target.classList.toggle('sel');
});

function saveProfile() {
  const me=DB.getCurrentUser(); if(!me) return;
  me.bio=document.getElementById('profileBio').value.trim();
  me.location=document.getElementById('profileLocation').value.trim();
  me.budget=parseInt(document.getElementById('profileBudget').value);
  me.preferences=Array.from(document.querySelectorAll('#prefGrid .pref-tag.sel')).map(e=>e.dataset.p);
  DB.updateUser(me);
  toast('Profile saved! ✅');
  renderCards();
}

/* ════════════════════════════════════════════
   CELEBRATION
════════════════════════════════════════════ */
function showCelebration(other) {
  const me=DB.getCurrentUser();
  document.getElementById('celSub').textContent=`You and ${other.firstName} liked each other!`;
  const a1=document.getElementById('celAvatar1');
  const a2=document.getElementById('celAvatar2');
  if(me?.avatar) a1.style.background=`url('${me.avatar}') center/cover`;
  else a1.textContent='👤';
  if(other.avatar) { a2.style.background=`url('${other.avatar}') center/cover`; a2.textContent=''; }
  document.getElementById('celebration').classList.add('show');
  fireConfetti();
  renderMatches(); renderDashboard();
}

function closeCelebration() {
  document.getElementById('celebration').classList.remove('show');
  celebrationTarget=null;
}

function goToCelebrationChat() {
  const id=celebrationTarget; closeCelebration();
  if(id) openChat(id);
}

function fireConfetti() {
  const colors=['#6366f1','#8b5cf6','#06d6a0','#f72585','#f59e0b','#ffffff'];
  for(let i=0;i<60;i++) {
    const el=document.createElement('div');
    el.className='confetti-piece';
    el.style.cssText=`
      left:${Math.random()*100}vw;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      width:${6+Math.random()*8}px;
      height:${6+Math.random()*8}px;
      border-radius:${Math.random()>0.5?'50%':'2px'};
      animation-duration:${2+Math.random()*1.5}s;
      animation-delay:${Math.random()*0.5}s;
    `;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),3500);
  }
}

/* ════════════════════════════════════════════
   NOTIFICATIONS (new feature)
════════════════════════════════════════════ */
function showNotifications() {
  toast('🔔 3 new people liked your profile!');
  document.getElementById('notifDot').style.display='none';
}

/* ════════════════════════════════════════════
   UTILS
════════════════════════════════════════════ */
function toast(msg) {
  const wrap=document.getElementById('toastWrap');
  const el=document.createElement('div');
  el.className='toast'; el.textContent=msg;
  wrap.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),300); },3000);
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatTime(ts) {
  const now=Date.now(), diff=now-ts;
  if(diff<60000) return 'now';
  if(diff<3600000) return Math.floor(diff/60000)+'m';
  if(diff<86400000) return Math.floor(diff/3600000)+'h';
  return new Date(ts).toLocaleDateString();
}

function viewProfile(id) {
  const u = DB.getUserById(id);
  if(!u) return;
  const content = document.getElementById('profileModalContent');
  const prefs = (u.preferences||[]).map(p=>`<span class="chip chip-p">${p}</span>`).join('');
  content.innerHTML = `
    <div style="text-align:center;margin-bottom:20px;">
      <div style="width:90px;height:90px;border-radius:24px;background:${u.avatar?`url('${u.avatar}') center/cover`:'var(--c-surface3)'};margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:40px;">${u.avatar?'':'👤'}</div>
      <h3 style="color:white;font-size:22px;margin-bottom:4px;">${u.firstName} ${u.lastName}</h3>
      <div style="color:var(--c-muted2);font-size:14px;">📍 ${u.location||'—'} · 💰 $${u.budget}/mo</div>
    </div>
    <div style="background:var(--c-surface2);border-radius:16px;padding:16px;margin-bottom:16px;">
      <div style="font-size:13px;color:var(--c-muted);margin-bottom:6px;">Bio</div>
      <div style="font-size:14px;color:white;line-height:1.5;">${u.bio||'No bio available.'}</div>
    </div>
    <div style="background:var(--c-surface2);border-radius:16px;padding:16px;">
      <div style="font-size:13px;color:var(--c-muted);margin-bottom:10px;">Lifestyle Preferences</div>
      <div>${prefs||'<div style="font-size:14px;color:var(--c-muted2);">None specified</div>'}</div>
    </div>
  `;
  document.getElementById('profileModal').classList.add('show');
}

function closeProfile(e) {
  if(e.target.id==='profileModal') document.getElementById('profileModal').classList.remove('show');
}

/* ════════════════════════════════════════════
   STARTUP
════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', ()=>{
  seedDemoUsers();
  const session=DB.getSession();
  if(session) {
    const user=DB.getUserById(session.userId);
    if(user){ enterApp(); return; }
    DB.clearSession();
  }
  document.getElementById('notifDot').style.display='flex';
});
