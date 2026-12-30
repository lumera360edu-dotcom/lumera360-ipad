/* Lumera 360 student app. Views are plain template strings; Firebase paths and the
   window.Android bridge are shared with the mobile apps, so change those with care. */
const VERSION = '22.3';
const UI_VERSION = '22.4';
const $ = s => document.querySelector(s), main = $('#main'), nav = $('#nav'), drawer = $('#drawer'), overlay = $('#overlay');
const grades = ['9', '10', '11', '12'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const icons = {
  flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9"/>',
  videos: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  library: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  tests: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8.5 13l2.5 2.5 4.5-5"/>',
  profile: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>',
  history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  chart: '<path d="M3 3v18h18M7 16v-4M12 16V8M17 16V5"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  logout: '<path d="M10 4H4v16h6M10 12h11m-4-4 4 4-4 4"/>',
  book: '<path d="M12 5v16M12 5Q6 1 3 4v15q5-2 9 2 4-4 9-2V4q-5-3-9 1"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
  shield: '<path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  share: '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="5.5" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.4 10.8 7.2-4M8.4 13.2l7.2 4"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 8-8M16 7l3 3"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>', check: '<path d="m5 13 4.5 4.5L19 7"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.info}</svg>`;

/* Cell symbol, short name and branch for each chapter, in chapters.js order. Symbols avoid real elements. */
const META = {
  9: [['Sa', 'Atom', 'p'], ['Pe', 'Periodic table', 'i'], ['Cb', 'Bonding', 'i'], ['Rx', 'Redox', 'p'], ['Ki', 'Kinetics', 'p'], ['Sl', 'Solutions', 'p'], ['Nm', 'Non-metals', 'i'], ['Oc', 'Organic', 'o']],
  10: [['Nc', 'Nomen­clature', 'o'], ['Rr', 'Organic reactions', 'o'], ['Pe', 'Periodic table', 'i'], ['Gl', 'Gas laws, mole', 'p'], ['Ec', 'Electro­chemistry', 'p'], ['Me', 'Metals', 'i'], ['Ic', 'Industr­ial', 'i']],
  11: [['Bc', 'Basic concepts', 'p'], ['Sa', 'Atom', 'p'], ['Pe', 'Perio­dicity', 'i'], ['Cb', 'Bonding', 'i'], ['Td', 'Thermo­dynamics', 'p'], ['Eq', 'Equi­librium', 'p'], ['Rx', 'Redox', 'p'], ['Op', 'Organic basics', 'o'], ['Hc', 'Hydro­carbons', 'o']],
  12: [['Sl', 'Solutions', 'p'], ['Ec', 'Electro­chemistry', 'p'], ['Ki', 'Kinetics', 'p'], ['Df', 'd- and f-block', 'i'], ['Cx', 'Coordi­nation', 'i'], ['Hx', 'Halo­alkanes', 'o'], ['Ap', 'Alcohols, phenols', 'o'], ['Ak', 'Aldehydes, acids', 'o'], ['An', 'Amines', 'o'], ['Bm', 'Bio­molecules', 'o']]
};
const CHEM_BRANCH = { p: 'Physical', i: 'Inorganic', o: 'Organic' };
const MATH_BRANCH = { p: 'Algebra & number', i: 'Geometry & measurement', o: 'Calculus & data' };
const PHYSICS_BRANCH = { p: 'Mechanics & matter', i: 'Waves, optics & modern physics', o: 'Electricity, magnetism & heat' };
const SUBJECTS = [['chemistry','Chemistry'],['mathematics','Mathematics'],['physics','Physics']];
const SA=window.LumeraSubjectAccess, INDEX=window.LUMERA_CHAPTER_INDEX;
let subject = 'chemistry', BRANCH = CHEM_BRANCH, CHAPTERS = INDEX.chemistry, QUESTIONS = {};
const subjectLabel = () => SUBJECTS.find(([id])=>id===subject)?.[1] || 'Chemistry';
const isMath = () => subject === 'mathematics';
const isPhysics = () => subject === 'physics';
const isRevision = () => subject !== 'chemistry';
const subjectChips=()=>`<div class="chips subject-switch" role="group" aria-label="Subject" translate="no">${SUBJECTS.map(([k,l])=>`<button type="button" data-subject="${k}" aria-pressed="${subject===k}">${!subjectAllowed(k)?'🔒 ':''}${l}</button>`).join('')}<button type="button" data-go="subjects">My access</button></div>`;
const meta = (i, g = grade) => { const c = CHAPTERS[g]?.[i]; if (isRevision() && c) return {sym:c.symbol,short:c.short,branch:c.branch}; const m = META[g]?.[i] || [c?.title?.slice(0, 2) || '?', c?.title || '', 'p']; return { sym: m[0], short: m[1], branch: m[2] } };
const cell = (i, size = '') => { const m = meta(i); return `<span class="cell ${size}" data-branch="${m.branch}" aria-hidden="true"><i>${i + 1}</i><b>${esc(m.sym)}</b></span>` };

let theme = localStorage.theme || 'system', tab = 'home', grade = '9', auth, db, F, A, D, user = null, profile = null, policy = null, admin = false, online = true, allowed = false, attempts = [], learning = [], quiz = null, timer = null, accessSeq = 0, unsub = [];
const cfg = window.FIREBASE_CONFIG, C = window.LumeraCatalog;
let catalog = [], banks = new Map(), catalogError = '', bankError = '', bankReady = false, catalogReady = false, mediaItem = null, selectedChapter = -1;
let profilePhoto = '', photoRequest = null, photoRevision = 0, photoBusy = false, bannerIndex = 0;
let libraryFilter = '', libraryBranch = '', desktopQuery = '', reviewFilter = 'all';
let pyqYear = '', pyqKind = '', pyqChapter = '';
let PYQ = null, mathAttempts = [], mathLearning = [], physicsAttempts = [], physicsLearning = [];
let subjectSeq=0,subjectLoading=false,accountReady=false,contentUnsub=[],expiryWatcher=null,serverWatcher=null,checking=false,privateLabs='',labLoaded=false,privateLecture=null;
const imageCache=new Map();
const registeredGrade=p=>grades.includes(p?.grade)?p.grade:'9';
const subjectAllowed=(k,p=profile)=>!!user?.emailVerified&&!!p&&grade===registeredGrade(p)&&(admin||SA.hasSubject(p,k,grade));
const accountOpen=(p=profile)=>!!user?.emailVerified&&!!p&&(admin||SA.accountActive(p));
const contentAllowed=()=>allowed&&online&&subjectAllowed(subject);
function setSubject(next) {
  subject=Object.hasOwn(INDEX,next)?next:'chemistry';
  CHAPTERS=INDEX[subject]; QUESTIONS={};
  BRANCH=isPhysics()?PHYSICS_BRANCH:isMath()?MATH_BRANCH:CHEM_BRANCH;
  PYQ=window.makeLumeraPYQ(CHAPTERS);
}
function clearLecture(){
  if(privateLecture){privateLecture.remove();privateLecture=null;}
  document.body.classList.remove('private-lesson-open');
}
function clearSubject(){
  subjectSeq++;subjectLoading=false;allowed=false;clearLecture();
  window.LumeraLab?.close(true);window.LumeraPhysicsLab?.close?.();
  for(const id of ['#photoDialog','#appDialog','#classDialog','#examDialog']) if($(id)?.open)$(id).close();
  contentUnsub.forEach(f=>f());contentUnsub=[];
  clearInterval(timer);quiz=null;catalog=[];banks.clear();bankReady=catalogReady=false;bankError=catalogError='';mediaItem=null;selectedChapter=-1;
  libraryFilter=libraryBranch=desktopQuery=pyqYear=pyqKind=pyqChapter='';tab='home';
  QUESTIONS={};privateLabs='';imageCache.clear();CHAPTERS=INDEX[subject];
  // Remove subject data references when the subject closes. Data already delivered to
  // an approved device cannot be recalled, but no locked subject is downloaded.
  for(const k of ['QUESTIONS','MATH_QUESTIONS','PHYSICS_QUESTIONS','MATH_CHAPTERS','PHYSICS_CHAPTERS','LUMERA_PYQ','MATH_PYQ','PHYSICS_PYQ','ELEMENTS'])delete window[k];
  chrome(false);
}
const contentPath=c=>subject==='chemistry'?c:'subjects/'+subject+'/'+c;
async function resource(k,id,valid){
  if(!online||!subjectAllowed(k))throw Error('Class and subject access is locked.');
  const ref=i=>D.doc(db,'subjects',k,'classes',grade,'resources',id+'-'+i);
  const first=await D.getDocFromServer(ref(0));
  if(!valid())throw Error('Access changed.');
  const d=first.data();if(!first.exists()||d?.release!==VERSION||d.index!==0||!Number.isInteger(d.parts)||d.parts<1||d.parts>100||typeof d.payload!=='string')throw Error('Content has not been uploaded yet. Ask your administrator.');
  const rest=[];for(let start=1;start<d.parts;start+=8){
    const batch=await Promise.all(Array.from({length:Math.min(8,d.parts-start)},(_,i)=>D.getDocFromServer(ref(start+i))));
    if(!valid())throw Error('Access changed.');
    batch.forEach((snap,i)=>{const x=snap.data();if(!snap.exists()||x?.release!==VERSION||x.parts!==d.parts||x.index!==start+i||typeof x.payload!=='string')throw Error('Incomplete content upload. Ask your administrator.');rest.push(x.payload)});
  }
  return JSON.parse(d.payload+rest.join(''));
}
function installCode(code){
  if(typeof code!=='string')throw Error('Invalid content package.');
  const tag=document.createElement('script');tag.textContent=code;document.head.append(tag);tag.remove();
}
async function refreshProfile(){
  if(!user||!accountReady||checking||!online)return;
  const seq=accessSeq,uid=user.uid;checking=true;
  try{
    const [p,role]=await Promise.all([D.getDocFromServer(D.doc(db,'users',uid)),D.getDocFromServer(D.doc(db,'admins',uid))]);
    if(seq!==accessSeq||uid!==user?.uid)return;admin=role.exists();
    if(!p.exists())return blocked('Your account is unavailable');
    applyProfile(p.data());
  }catch(e){if(seq===accessSeq){clearSubject();subjectHub('Could not verify access with the server. Try again.');}}finally{checking=false}
}
function applyProfile(next){
  const nextGrade=registeredGrade(next),changed=nextGrade!==grade;profile=next;
  if(!admin&&profile.status!=='pending'&&!accountOpen()){return blocked('Your account access has ended')}
  if(changed){clearSubject();grade=nextGrade;return subjectHub('Your registered class has changed. Access is checked separately for this class.');}
  if((allowed||subjectLoading)&&!subjectAllowed(subject)){clearSubject();subjectHub('Your '+subjectLabel()+' access is locked or has expired.');}
  else if(!allowed&&!subjectLoading&&accountReady&&!hubProfileOpen){if(!paymentSession||paymentSession.uid!==user?.uid||subjectAllowed(paymentSession.k))subjectHub();}
}
let paymentSession=null,hubProfileOpen=false;
const LP=window.LumeraPayment;
async function paymentSettings(){
  const snap=await D.getDocFromServer(D.doc(db,'settings','payments'));
  return LP.settings(snap.exists()?snap.data():null);
}
async function requestSubject(k){
  if(!accountReady||!user||!online||grade!==registeredGrade(profile)||!Object.hasOwn(INDEX,k)||subjectAllowed(k)||paymentSession)return;
  const uid=user.uid,seq=accessSeq,g=grade,session={uid,seq,k,g};paymentSession=session;
  const valid=()=>paymentSession===session&&seq===accessSeq&&uid===user?.uid&&online&&grade===g&&registeredGrade(profile)===g&&!subjectAllowed(k);
  const b=main.querySelector('[data-request-subject="'+k+'"]');if(b)b.disabled=true;
  try{
    const ref=D.doc(db,'users',uid,'classRequests',SA.key(g,k));
    const [existing,settings]=await Promise.all([D.getDocFromServer(ref),paymentSettings()]);
    if(!valid())return;
    const legacy=await D.getDocFromServer(D.doc(db,'users',uid,'subjectRequests',k));if(!valid())return;if(legacy.exists()&&LP.isPayment(legacy.data()))return subjectHub('An earlier payment for this subject is awaiting review. Contact your administrator to assign it to a class; do not pay again.');
    if(existing.exists()&&LP.isPayment(existing.data()))return subjectHub('Payment request already submitted. Your administrator will verify it.');
    if(!settings.enabled){
      return subjectHub('Payments are not set up yet. The starting fee is '+LP.money(settings.prices[k])+'; contact your administrator before making any payment.');
    }
    const amount=settings.prices[k],label='Class '+g+' '+SA.subjects[k];
    main.innerHTML=gatePage(`<div class="payment-heading"><button class="quiet" id="payBack">← Subjects</button><h2>${esc(label)} access</h2><p>One-time fee for this class and subject only. Access is unlocked only after the administrator verifies your payment.</p></div>
      <section class="payment-summary"><span>Class + subject fee</span><strong>${esc(LP.money(amount))}</strong><p>Pay to <b>${esc(settings.payee)}</b></p><div class="pay-vpa"><code id="upiValue">${esc(settings.upiId)}</code><button type="button" id="copyUpi">Copy UPI ID</button></div>
      <div class="subject-qr"><canvas id="subjectQr" role="img" aria-label="UPI payment QR code"></canvas><p id="qrHint">Scan with a UPI app on another device. Check the amount and recipient before paying.</p></div><p>On the same device, open your UPI app or copy the UPI ID and pay the exact amount.</p><a class="pay-link" href="${esc(LP.upiLink(settings,k,g))}">Open UPI app</a>${settings.instructions?'<p class="pay-instructions">'+esc(settings.instructions)+'</p>':''}</section>
      <form id="payForm" class="payment-form"><label>UPI transaction reference / UTR<input id="payRef" autocomplete="off" spellcheck="false" maxlength="40" required placeholder="Enter your transaction reference"></label><p>Enter the reference from your successful payment receipt. Never enter your UPI PIN, OTP, or bank password.</p><label class="pay-check"><input type="checkbox" id="payConfirm" required> I have paid the amount shown to the recipient above.</label><button class="primary wide" type="submit" id="submitPayment">Submit payment request</button></form><p id="payMessage" role="status" class="msg"></p>`);
    try{window.LumeraQR.draw($('#subjectQr'),LP.upiLink(settings,k,g));}
    catch{$('#subjectQr').hidden=true;$('#qrHint').textContent='QR unavailable. Use the UPI app link or copy the UPI ID.';}
    $('#payBack').onclick=()=>subjectHub();
    $('#copyUpi').onclick=async()=>{try{await navigator.clipboard.writeText(settings.upiId);if(valid())$('#payMessage').textContent='UPI ID copied.'}catch{if(valid())$('#payMessage').textContent='Select and copy the UPI ID manually.'}};
    $('#payForm').onsubmit=async e=>{
      e.preventDefault();if(!valid())return;
      const reference=LP.normalizeReference($('#payRef').value);
      if(!LP.validReference(reference)){ $('#payMessage').textContent='Enter a valid transaction reference (6–40 letters or digits).';return}
      const submit=$('#submitPayment');submit.disabled=true;
      try{
        const latest=await paymentSettings();if(!valid())return;
        if(!latest.enabled||latest.prices[k]!==amount||latest.upiId!==settings.upiId)return subjectHub('Payment settings changed. If you already paid, contact your administrator before paying again.');
        await D.setDoc(ref,{grade:g,subject:k,status:'pending',requestedAt:D.serverTimestamp(),amount,reference,upiId:settings.upiId});
        if(valid())subjectHub('Payment reference submitted for '+label+'. Your administrator must confirm the payment before access is granted.');
      }catch(e){if(valid()){submit.disabled=false;$('#payMessage').textContent='Could not submit payment details. Refresh access or contact your administrator. Do not pay again.'}}
    };
  }catch(e){if(valid())subjectHub('Could not open payment request. Refresh access and try again.');}
  finally{if(b?.isConnected)b.disabled=false;}
}
function subjectHub(notice=''){
  paymentSession=null;hubProfileOpen=false;
  if(!accountReady||!user)return;
  if(allowed||subjectLoading)clearSubject();
  grade=registeredGrade(profile);
  const pending=profile.status==='pending'&&!admin;
  main.innerHTML=gatePage(`<h2>Choose your subject</h2><p>Hi, ${esc(name().split(' ')[0])}. Choose a subject for the class registered in your profile.</p><div class="registered-class"><strong>Class ${grade}</strong><span>Registered class</span></div>${pending?'<p class="msg">Your account is awaiting approval. You can request subject access below.</p>':''}<div class="access-subject-grid">${SUBJECTS.map(([k,label])=>{const ok=subjectAllowed(k);const state=ok?'Approved':SA.grantState(profile,k,grade)==='Expired'?'Expired':'Locked';return `<section class="access-subject"><div class="access-subject-icon">${k==='chemistry'?'⚗':k==='mathematics'?'∑':'⚛'}</div><div><h3>${label}</h3><p>Class ${grade} · ${state}</p>${ok?'':`<b class="subject-price" data-price="${k}">₹199</b>`}</div><button class="${ok?'primary':'quiet'}" ${ok?'data-enter-subject':'data-request-subject'}="${k}">${ok?'Open subject':'Request & pay'}</button></section>`}).join('')}</div><p id="hubNotice" class="msg" role="status">${esc(notice)}</p><div class="stack"><button id="reloadAccess">Refresh access</button>${accountOpen()?'<button class="quiet" id="hubEditProfile">Edit profile</button>':'<p class="hint">Need to change your registered class? Contact your administrator before paying.</p>'}<button class="quiet" id="hubLogout">Sign out</button></div>`);
  $('#reloadAccess').onclick=()=>refreshProfile();$('#hubLogout').onclick=logout;if($('#hubEditProfile'))$('#hubEditProfile').onclick=editHubProfile;
  main.querySelectorAll('[data-enter-subject]').forEach(b=>b.onclick=()=>switchSubject(b.dataset.enterSubject,true));
  main.querySelectorAll('[data-request-subject]').forEach(b=>b.onclick=()=>requestSubject(b.dataset.requestSubject));
  const seq=accessSeq,uid=user.uid,g=grade;
  paymentSettings().then(s=>{if(seq!==accessSeq||uid!==user?.uid||grade!==g)return;for(const el of main.querySelectorAll('[data-price]'))el.textContent=LP.money(s.prices[el.dataset.price]);}).catch(()=>{});
  for(const b of main.querySelectorAll('[data-request-subject]'))D.getDocFromServer(D.doc(db,'users',uid,'classRequests',SA.key(g,b.dataset.requestSubject))).then(x=>{if(seq===accessSeq&&b.isConnected&&x.exists()){if(LP.isPayment(x.data())){b.textContent='Payment pending';b.disabled=true;}else b.textContent='Add payment details';}}).catch(()=>{});
}
function editHubProfile(){
  if(!accountReady||!online||!accountOpen()||!profile)return;
  paymentSession=null;hubProfileOpen=true;
  const uid=user.uid,seq=accessSeq;
  main.innerHTML=gatePage(`<button type="button" class="quiet" id="profileBack">← Subjects</button><h2>Edit profile</h2><p>Your registered class determines which subjects are shown. Changing class does not transfer approvals or payments.</p><form id="hubProfileForm" class="stack"><label>Name<input id="hubName" required maxlength="80" value="${esc(profile.name||'')}"></label><label>Registered class<select id="hubGrade" required>${grades.map(g=>`<option value="${g}" ${g===registeredGrade(profile)?'selected':''}>Class ${g}</option>`).join('')}</select></label><label>Mobile number (optional)<input id="hubMobile" type="tel" maxlength="16" value="${esc(profile.mobile||'')}"></label><button class="primary" type="submit">Save profile</button><p id="hubProfileStatus" role="status" class="msg"></p></form>`);
  $('#profileBack').onclick=()=>subjectHub();
  const form=$('#hubProfileForm');
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!hubProfileOpen||seq!==accessSeq||uid!==user?.uid||!accountOpen())return;
    const data={name:$('#hubName').value.trim(),grade:$('#hubGrade').value,mobile:$('#hubMobile').value.trim()};
    if(!data.name||!grades.includes(data.grade)||!validMobile(data.mobile)){$('#hubProfileStatus').textContent='Please enter a valid name, class and mobile number.';return;}
    const submit=form.querySelector('button[type=submit]');submit.disabled=true;
    try{await saveProfile(data);if(seq===accessSeq&&uid===user?.uid&&accountOpen())subjectHub('Profile saved. Your class permissions are unchanged.');}
    catch(e){if(form.isConnected){submit.disabled=false;$('#hubProfileStatus').textContent=friendly(e);}}
  };
}
async function switchSubject(next,confirmed=false){
  if(!accountReady||!online||grade!==registeredGrade(profile)||!Object.hasOwn(INDEX,next)||subjectLoading)return;
  if(quiz&&!quiz.finished&&!confirmed)return confirmLeave(()=>switchSubject(next,true));
  if(!subjectAllowed(next)){clearSubject();return subjectHub(SA.subjects[next]+' is locked. Request approval below.')}
  clearSubject();setSubject(next);subjectLoading=true;const seq=accessSeq,ss=subjectSeq,uid=user.uid;
  const g=grade;const valid=()=>seq===accessSeq&&ss===subjectSeq&&uid===user?.uid&&online&&grade===g&&subjectAllowed(next);
  main.innerHTML=loading('Opening '+SA.subjects[next]+' securely…');
  try{
    const snap=await D.getDocFromServer(D.doc(db,'users',uid));
    if(!valid())return;
    if(!snap.exists()||!subjectAllowed(next,snap.data())){clearSubject();if(snap.exists())profile=snap.data();return subjectHub('Subject access has changed.')}
    profile=snap.data();
    const payload=await resource(next,'core',valid);if(!valid())return;
    installCode(payload.code);
    if(next==='chemistry'){privateLabs=payload.labs;if(!labLoaded){installCode(privateLabs);labLoaded=true;}}
    CHAPTERS=next==='chemistry'?window.CHAPTERS:next==='mathematics'?window.MATH_CHAPTERS:window.PHYSICS_CHAPTERS;
    QUESTIONS=next==='chemistry'?window.QUESTIONS:next==='mathematics'?window.MATH_QUESTIONS:window.PHYSICS_QUESTIONS;
    if(!CHAPTERS||!QUESTIONS||!grades.every(g=>Array.isArray(CHAPTERS[g]))||!CHAPTERS[grade].length)throw Error('The subject package is incomplete.');
    PYQ=window.makeLumeraPYQ(CHAPTERS);subjectLoading=false;allowed=true;tab='home';
    try{localStorage.setItem(key('subject'),subject)}catch{}
    chrome(true);syncRoute();render();subscribeContent(seq,ss);loadPhoto(seq,uid);
    syncHistory();
  }catch(e){if(seq===accessSeq&&ss===subjectSeq){clearSubject();subjectHub(friendly(e));}}
}
const subjectAttempts = () => isPhysics() ? physicsAttempts : isMath() ? mathAttempts : attempts;
const subjectLearning = () => isPhysics() ? physicsLearning : isMath() ? mathLearning : learning;
const quizReturn = (q = quiz) => q?.source?.startsWith('pyq:') ? 'pyq' : 'tests';

/* ---------- Language ----------
   Views are written in English. In Malayalam mode every matching text node is swapped as it appears,
   using i18n.js. Lesson titles, questions and teacher posts are left as written. */
const ML = window.LUMERA_ML || { text: {}, patterns: [] };
let lang = localStorage.getItem('lum18:lang') === 'ml' ? 'ml' : 'en';
const KEEP = '.question,.options,.review h3,.review .right-answer,.reading,.media b,.fact,[translate=no]', swapped = new WeakMap();
function toMl(t) { if (Object.hasOwn(ML.text, t)) return ML.text[t]; for (const [re, out] of ML.patterns) if (re.test(t)) return t.replace(re, out); return null }
function swapText(node) {
  const was = swapped.get(node);
  if (lang === 'en') { if (was && node.data === was[1]) node.data = was[0]; return }
  const t = node.data.trim(); if (!t || node.parentElement?.closest(KEEP)) return;
  const m = toMl(t); if (m && m !== t) { const out = node.data.replace(t, () => m); swapped.set(node, [node.data, out]); node.data = out }
}
function translate(root) {
  if (root.nodeType === 3) return swapText(root); if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) swapText(w.currentNode);
  if (lang === 'ml') for (const el of [root, ...root.querySelectorAll('[placeholder]')]) { const m = el.placeholder && toMl(el.placeholder); if (m) el.placeholder = m }
}
new MutationObserver(list => { if (lang === 'ml') for (const m of list) m.type === 'characterData' ? swapText(m.target) : m.addedNodes.forEach(translate) }).observe(document.body, { childList: true, subtree: true, characterData: true });
function setLang(l) { lang = l; localStorage.setItem('lum18:lang', l); document.documentElement.lang = l; translate(document.body); if (allowed) nav.innerHTML = navHTML() }
document.documentElement.lang = lang; translate(document.body);
const langToggle = () => `<div class="lang" role="group" aria-label="Language" translate="no"><button type="button" data-lang="en" aria-pressed="${lang === 'en'}">English</button><button type="button" data-lang="ml" lang="ml" aria-pressed="${lang === 'ml'}">മലയാളം</button></div>`;
main.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; setLang(b.dataset.lang); main.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', x === b)) });

/* ---------- Atom explorer ---------- */
const shells = z => { const out = []; for (const cap of [2, 8, 8, 2]) { if (z <= 0) break; out.push(Math.min(z, cap)); z -= cap } return out };
function atomSVG(z) {
  const rings = shells(z), step = 25, edge = Math.max(76, 52 + (rings.length - 1) * step);
  return `<svg class="atom" viewBox="${-edge} ${-edge} ${edge * 2} ${edge * 2}" role="img" aria-label="${ELEMENTS[z - 1][1]} atom, electrons ${rings.join(', ')}">${rings.map((n, k) => { const rad = 40 + k * step; return `<circle class="orbit" r="${rad}"/><g class="spin" style="--t:${9 + k * 5}s">${Array.from({ length: n }, (_, e) => { const a = e / n * 2 * Math.PI; return `<circle class="electron" r="6" cx="${(rad * Math.cos(a)).toFixed(1)}" cy="${(rad * Math.sin(a)).toFixed(1)}"/>` }).join('')}</g>` }).join('')}<circle class="nucleus" r="25"/><text y="8" text-anchor="middle">${ELEMENTS[z - 1][0]}</text></svg>`;
}
function mountAtom(el, z) {
  const draw = () => {
    const [, n, fact] = ELEMENTS[z - 1];
    el.innerHTML = `${atomSVG(z)}<div class="atom-text"><p class="atom-name" translate="no"><b>${n}</b> <span>${z} proton${z > 1 ? 's' : ''} · ${shells(z).join(', ')}</span></p><p class="fact">${fact}</p><div class="atom-step"><button type="button" data-z="-1" aria-label="Remove a proton" ${z === 1 ? 'disabled' : ''}>${icon('minus')}</button><button type="button" data-z="1" aria-label="Add a proton" ${z === ELEMENTS.length ? 'disabled' : ''}>${icon('plus')}</button></div></div>`;
  };
  el.onclick = e => { const b = e.target.closest('[data-z]'), up = e.target.closest('.atom'); if (!b && !up) return; const d = b ? Number(b.dataset.z) : 1; z = up && z === ELEMENTS.length ? 1 : Math.max(1, Math.min(ELEMENTS.length, z + d)); draw(); el.querySelector(`[data-z="${d}"]:not(:disabled)`)?.focus({ preventScroll: true }) };
  draw();
}

/* ---------- Shell ---------- */
function setTheme() {
  const t = theme === 'system' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = t;
  $('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#142438' : '#ffffff');
  try { window.Android?.theme(t) } catch (e) { }
}
setTheme();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', setTheme);

const FRIENDLY = {
  'auth/invalid-credential': 'That email and password don’t match. Check both and try again.',
  'auth/wrong-password': 'That email and password don’t match. Check both and try again.',
  'auth/user-not-found': 'No account uses that email. Check it, or create an account.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-email': 'Enter your email first, then choose “Forgot password”.',
  'auth/email-already-in-use': 'An account already uses that email. Sign in instead.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'Can’t reach the server. Check your internet connection.',
  'auth/popup-blocked': 'The Google window was blocked. Allow pop-ups for this site, or use email and password.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
  'auth/cancelled-popup-request': 'Google sign-in was closed before it finished.',
  'permission-denied': 'You don’t have permission to do that. Contact your administrator.',
  'unavailable': 'Can’t reach the server. Check your internet connection.'
};
const friendly = e => FRIENDLY[e?.code] || e?.message || String(e);
function message(s, ok = false) { const el = $('#error'); if (!el) return; el.textContent = s ? friendly(s) : ''; el.classList.toggle('ok', ok) }
let toastTimer;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600) }

function showDialog(title, body, action = 'OK', onYes = null, cancel = 'Cancel') {
  const d = $('#appDialog'); if (d.open) d.close();
  $('#dialogTitle').textContent = title; $('#dialogBody').textContent = body; $('#dialogAction').textContent = action;
  $('#dialogCancel').textContent = cancel; $('#dialogCancel').hidden = !onYes; d.returnValue = '';
  $('#dialogAction').onclick = () => { d.close(); if (onYes) onYes() };
  $('#dialogCancel').onclick = () => d.close(); d.showModal();
}

/* Browser back/forward. The Android app handles its own back button through appBack. */
const route = () => ({ tab, subject, grade, chapter: selectedChapter, media: mediaItem?.id || '', q: desktopQuery, pyqYear, pyqKind, pyqChapter, quizReturn: quizReturn() });
function restorePYQRoute(s) { pyqYear = String(s?.pyqYear || ''); pyqKind = ['paper','practice'].includes(s?.pyqKind) ? s.pyqKind : ''; pyqChapter = String(s?.pyqChapter ?? ''); }
function pushRoute() { if (!window.Android) window.history.pushState(route(), '') }
function syncRoute() {
  if (window.Android) return;
  const s = window.history.state;
  if (tab === 'home' && ((s?.subject||'chemistry')===subject) && (!s?.grade || s.grade===grade) && s?.tab && !['quiz', 'detail', 'home'].includes(s.tab) && VIEWS[s.tab]) {
    if (!['chapter','mathLesson'].includes(s.tab) || (CHAPTERS[grade][s.chapter] && (s.tab!=='mathLesson'||isRevision()))) { tab = s.tab; selectedChapter = s.chapter ?? -1; desktopQuery = s.q || ''; restorePYQRoute(s) }
  }
  window.history.replaceState(route(), '');
}
addEventListener('popstate', e => {
  if(privateLecture){clearLecture();return;}
  if (!contentAllowed() || window.Android) return;
  const s = e.state || { tab: 'home', subject };
  if ($('#appDialog').open) $('#appDialog').close();
  if ($('#classDialog').open) $('#classDialog').close();
  closeDrawer();
  if (quiz && !quiz.finished) { pushRoute(); confirmLeave(() => go(quizReturn(), true)); return }
  clearInterval(timer); quiz = null;
  if((s.subject||'chemistry')!==subject){syncRoute();return switchSubject(s.subject||'chemistry',true)}
  if(s.grade && s.grade!==grade){tab='home';selectedChapter=-1;render();return;}
  tab = s.tab === 'quiz' ? (s.quizReturn === 'pyq' ? 'pyq' : 'tests') : s.tab; selectedChapter = s.chapter ?? -1; desktopQuery = s.q || ''; restorePYQRoute(s);
  mediaItem = catalog.find(x => x.id === s.media) || null; render(); window.scrollTo(0, 0);
});
function confirmLeave(onYes) {
  const current = quiz;
  showDialog('Leave this test?', 'Your answers so far will be lost.', 'Leave test', () => { if (quiz === current) onYes() }, 'Keep going');
}
function go(t, confirmed = false) {
  if (!contentAllowed()) return; closeDrawer();
  if(t==='subjects'){if(quiz&&!quiz.finished&&!confirmed)return confirmLeave(()=>go(t,true));clearSubject();return subjectHub();}
  if (quiz && t !== 'quiz' && !quiz.finished && !confirmed) return confirmLeave(() => go(t, true));
  clearInterval(timer); if (t !== 'quiz') quiz = null;
  tab = t; pushRoute(); render(); window.scrollTo(0, 0); main.focus({ preventScroll: true });
}

const key = k => `lum9:${user?.uid || 'none'}:${isRevision() && ['bookmarks','days','exam'].includes(k)?(isPhysics()?'physics:':'math:'):''}${k}`;
function local(k) { try { return JSON.parse(localStorage.getItem(key(k)) || '[]') } catch (e) { return [] } }
function save(k, arr) { try { localStorage.setItem(key(k), JSON.stringify(arr)) } catch (e) { } }
const name = () => profile?.name || user?.displayName || 'Learner';
const initials = () => name().trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase() || '').join('') || 'L';
const photoOK = x => typeof x === 'string' && x.length <= 120000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x);
const avatarContent = () => photoOK(profilePhoto) ? `<img src="${esc(profilePhoto)}" alt="">` : esc(initials());
const avatar = () => `<span class="avatar">${avatarContent()}</span>`;

function chrome(show) {
  try { if (show) sessionStorage.setItem('lumipad:access', 'yes'); else sessionStorage.removeItem('lumipad:access') } catch (e) { }
  nav.hidden = !show; document.body.classList.toggle('workspace', show);
  for (const id of ['#desktopSearch', '#searchBtn', '#classBtn', '#avatar']) $(id).hidden = !show;
  if (!show) { closeDrawer(); document.body.classList.remove('in-quiz') } else $('#avatar').innerHTML = avatarContent();
  try { window.Android?.access(show) } catch (e) { }
}

const NAV = [
  ['', [['home', 'home', 'Home'], ['library', 'library', 'Chapters'], ['labs', 'flask', 'Labs'], ['tests', 'tests', 'Practice'], ['pyq', 'book', 'PYQ'], ['performance', 'chart', 'Progress'], ['videos', 'videos', 'Videos'], ['materials', 'book', 'Study materials'], ['bookmarks', 'bookmark', 'Bookmarks']]],
  ['Your results', [['history', 'history', 'Test history'], ['plan', 'key', 'Your access'], ['subjects','shield','Subjects']]],
  ['Teaching', [['classroom', 'screen', 'Classroom mode']]]
];
const activeTab = t => tab === t || (t === 'library' && ['chapter','mathLesson'].includes(tab)) || (t === 'videos' && tab === 'detail' && mediaItem?.type === 'video') || (t === 'materials' && tab === 'detail' && ['material', 'lesson'].includes(mediaItem?.type)) || (tab === 'quiz' && t === quizReturn());
const navButton = ([t, i, l]) => `<button data-tab="${t}" ${activeTab(t) ? 'class="active" aria-current="page"' : ''}>${icon(i)}<span>${lang === 'ml' && t === 'tests' ? 'ടെസ്റ്റ്' : l}</span></button>`;
const navGroups = () => isRevision() ? NAV.map(([h,items])=>[h,items.filter(([t])=>!['classroom',...(isMath()?['labs']:[])].includes(t))]).filter(([,items])=>items.length) : NAV;
function navHTML() {
  const groups=navGroups(), primary = groups[0][1].slice(0, 5), inMore = !primary.some(([t]) => activeTab(t));
  return `<div class="tabbar">${primary.map(navButton).join('')}<button data-more ${inMore ? 'class="active"' : ''} aria-haspopup="dialog">${icon('more')}<span>More</span></button></div>
  <div class="rail">${groups.map(([h, items]) => (h ? `<p>${h}</p>` : '') + items.map(navButton).join('')).join('')}<div class="rail-end">${navButton(['settings', 'settings', 'Settings'])}</div></div>`;
}
function closeDrawer() { drawer.hidden = true; overlay.hidden = true }
function openDrawer() {
  if (!allowed) return;
  const groups=navGroups(); const items = [...groups[0][1].slice(5), ...groups.slice(1).flatMap(([,items])=>items), ['settings', 'settings', 'Settings'],  ['about', 'info', 'About']];
  drawer.innerHTML = `<div class="sheet-head"><button class="who" data-go="profile">${avatar()}<span><b>${esc(name())}</b><small>View profile</small></span></button><button class="icon-btn" data-close aria-label="Close menu">${icon('close')}</button></div>
  <div class="sheet-grid">${items.map(([t, i, l]) => `<button data-go="${t}">${icon(i)}<span>${l}</span></button>`).join('')}</div>
  <button class="quiet danger wide" id="drawerLogout">${icon('logout')}Sign out</button>`;
  drawer.hidden = false; overlay.hidden = false; $('#drawerLogout').onclick = logout; drawer.querySelector('[data-close]').focus();
}
$('#avatar').onclick = () => go('profile');
$('#searchBtn').innerHTML = icon('search'); $('#searchBtn').onclick = () => go('search');
overlay.onclick = closeDrawer;
drawer.onclick = e => { if (e.target.closest('[data-close]')) closeDrawer(); const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go) };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer() });
window.appBack = () => {
  if(privateLecture){clearLecture();return true;}
  if (window.LumeraLab?.close()) return true;
  if ($('#photoDialog')?.open) { if (!photoBusy) $('#photoDialog').close(); return true }
  if ($('#classDialog').open) { $('#classDialog').close(); return true }
  if ($('#examDialog').open) { $('#examDialog').close(); return true }
  if ($('#appDialog').open) { $('#appDialog').close(); return true }
  if (!drawer.hidden) { closeDrawer(); return true }
  if(!allowed&&accountReady){subjectHub();return true;}
  if (!allowed && signedOut && signedOut !== 'landing') { landing(); return true }
  if (allowed && tab !== 'home') { go(tab === 'mathLesson' ? 'chapter' : tab === 'chapter' ? 'library' : tab === 'quiz' ? quizReturn() : 'home'); return true }
  return false
};

/* Subject picker: class is determined by the registered profile. */
function openClassPicker() {
  if(!contentAllowed())return;
  const d=$('#classDialog');
  if($('#subjectOptions')){$('#subjectOptions').innerHTML=subjectChips();$('#subjectOptions').onclick=e=>{const b=e.target.closest('[data-subject]');if(b)switchSubject(b.dataset.subject);else if(e.target.closest('[data-go="subjects"]'))go('subjects');};}
  $('#classOptions').innerHTML=`<div class="registered-class"><strong>Class ${grade}</strong><span>Registered class</span></div>`;
  $('#classOptions').onclick=null;
  $('#classError').textContent='';
  d.showModal();
}
$('#classBtn').onclick=openClassPicker;$('#classClose').onclick=()=>$('#classDialog').close();
async function saveProfile(data){
  const uid=user.uid,seq=accessSeq;await D.updateDoc(D.doc(db,'users',uid),data);if(seq!==accessSeq||uid!==user?.uid)return;applyProfile({...profile,...data});if(contentAllowed())chrome(true);
}

/* ---------- Signed-out screens ---------- */
function lock(){
  paymentSession=null;hubProfileOpen=false;
  accountReady=false;checking=false;clearSubject();setSubject('chemistry');tab='home';mathAttempts=[];mathLearning=[];physicsAttempts=[];physicsLearning=[];attempts=[];learning=[];
  clearInterval(expiryWatcher);clearInterval(serverWatcher);unsub.forEach(f=>f());unsub=[];
  photoRevision++;profilePhoto='';photoRequest=null;photoBusy=false;
  document.body.classList.remove('math-mode');
}
const CONTACT = String(window.LUMERA_CONTACT?.whatsapp || '').replace(/\D/g, '');
const openUrl = url => { if (window.Android?.openExternal) { Android.access(true); Android.openExternal(url); if (!allowed) setTimeout(() => { if (!allowed && !sampling) Android.access(false) }, 1500) } else window.open(url, '_blank', 'noopener,noreferrer') };
const contactButton = (cls = 'wide') => CONTACT ? `<button type="button" class="${cls}" data-contact>Message us on WhatsApp</button>` : '';
document.addEventListener('click', e => { if (e.target.closest('[data-contact]')) openUrl('https://wa.me/' + CONTACT + '?text=' + encodeURIComponent('Hello, I would like to know about Lumera 360 access.')) });
const total = Object.values(INDEX.chemistry).reduce((n, c) => n + c.length, 0);
const benefits = () => `<ul class="ticks">${[`Chemistry, Mathematics and Physics for Classes 9 to 12 (${total+55+43} chapters)`, 'Hands-on experiments you control with your finger', 'Practice with an explanation after every answer', 'A plan that counts down to your exam', 'Progress you can share with a parent'].map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>`;
const welcome = () => `<div class="welcome-art small"><h1>Explore Chemistry, Mathematics & Physics.</h1></div>`;

let sampling=false,practiseNext=null;
function landing(){
  lock();signedOut='landing';
  main.innerHTML=gatePage(`<div class="landing">${langToggle()}<h1>Learn with Lumera 360</h1><p>Chemistry, Mathematics and Physics for Classes 9–12.</p><div class="stack"><button class="primary" id="toLogin">Sign in</button><button id="toRegister">Create account</button></div><p>Your administrator approves each subject individually.</p><section><h2>What you get</h2>${benefits()}</section></div>`);
  $('#toLogin').onclick=()=>login(false);$('#toRegister').onclick=()=>login(true);
}
const gatePage = body => `<div class="welcome">${welcome()}<div class="welcome-form">${body}</div></div>`;
function offline() {
  lock();
  main.innerHTML = gatePage(`<h2>You’re offline</h2><p>Lumera 360 needs internet to open your lessons.</p><button class="primary wide" id="retry">Try again</button><p id="error" class="msg" role="status"></p>`);
  $('#retry').onclick = () => { const connected = window.Android?.online ? Android.online() : navigator.onLine; if (connected) window.connectionChanged(true); else message('Still offline. Check your Wi-Fi or mobile data.') };
}
let reconnectTimer = null, initializing = false, signedOut = '';
const loading = text => `<section class="startup" role="status"><img src="logo.png" alt=""><p>${text}</p><span class="loading-line"></span></section>`;
window.connectionChanged = v => {
  if (online === v) return; online = v; clearTimeout(reconnectTimer);
  if (!v) { accessSeq++; offline() }
  else { main.innerHTML = loading('Reconnecting…'); reconnectTimer = setTimeout(() => { if (!online) return; if (auth && db) gate(auth.currentUser); else init() }, 350) }
};
// Android's validated network monitor is authoritative; WebView online events can flicker during external activities.
if (!window.Android) { addEventListener('offline', () => window.connectionChanged(false)); addEventListener('online', () => window.connectionChanged(true)); }
async function logout(){++accessSeq;lock();quiz=null;tab='home';if(!window.Android)window.history.replaceState(null,'');await A.signOut(auth);location.reload()}

function login(register = false) {
  lock(); signedOut = 'login'; const guess = localStorage.getItem('lum18:grade') || '10';
  main.innerHTML = gatePage(`<button type="button" class="back" id="gateBack">${icon('back')}<span>Back</span></button><h2>${register ? 'Create your account' : 'Sign in'}</h2>
  <form id="login">
    ${register ? `<label>Full name<input id="name" required maxlength="80" autocomplete="name"></label>
    <fieldset class="class-radio"><legend>Your class</legend>${grades.map(g => `<label><input type="radio" name="grade" value="${g}" ${g === guess ? 'checked' : ''}><span>${g}</span></label>`).join('')}</fieldset>` : ''}
    <label>Email<input id="email" type="email" required autocomplete="email"></label>
    <label for="password">Password</label><div class="with-btn"><input id="password" type="password" minlength="6" required autocomplete="${register ? 'new-password' : 'current-password'}"><button type="button" id="showPass" aria-pressed="false">Show</button></div>
    ${register ? '<label>Mobile number <small>(optional)</small><input id="mobile" type="tel" maxlength="16" autocomplete="tel"></label>' : '<button type="button" id="reset" class="link">Forgot password?</button>'}
    <button class="primary wide" id="submit">${register ? 'Create account' : 'Sign in'}</button>
    <p id="error" class="msg" role="alert"></p>
  </form>
  <div class="or"><span>or</span></div>
  <button id="google" class="wide">Continue with Google</button>
  <p class="swap">${register ? 'Already have an account?' : 'New to Lumera 360?'} <button id="switch" class="link">${register ? 'Sign in' : 'Create an account'}</button></p>`);
  $('#gateBack').onclick = () => landing(); $('#switch').onclick = () => login(!register); window.scrollTo(0, 0);
  $('#showPass').onclick = e => { const p = $('#password'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; e.target.textContent = on ? 'Hide' : 'Show'; e.target.setAttribute('aria-pressed', on) };
  if ($('#reset')) $('#reset').onclick = async () => { const email = $('#email').value.trim(); if (!email) { $('#email').focus(); return message({ code: 'auth/missing-email' }) } try { await A.sendPasswordResetEmail(auth, email); message('Check your inbox for a link to reset your password.', true) } catch (e) { message(e) } };
  $('#google').onclick = () => { if (window.Android) Android.google(); else A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(message) };
  $('#login').onsubmit = async e => {
    e.preventDefault(); const b = $('#submit'), label = b.textContent; b.disabled = true; b.textContent = register ? 'Creating account…' : 'Signing in…'; message('');
    try {
      const email = $('#email').value.trim(), password = $('#password').value;
      if (register) {
        const mode = (await D.getDocFromServer(D.doc(db, 'settings', 'access'))).data()?.mode;
        if (mode === 'manual') throw Error('Registration is closed. Contact your administrator.');
        const pending = { name: $('#name').value.trim(), mobile: $('#mobile').value.trim(), grade: $('input[name=grade]:checked').value };
        if (!validMobile(pending.mobile)) throw Error('Enter a valid mobile number, or leave it empty.');
        const r = await A.createUserWithEmailAndPassword(auth, email, password);
        localStorage.setItem('pending:' + r.user.uid, JSON.stringify(pending)); await A.sendEmailVerification(r.user); await gate(r.user);
      } else await A.signInWithEmailAndPassword(auth, email, password);
    } catch (err) { message(err) } finally { b.disabled = false; b.textContent = label }
  };
}
window.googleResult = async (token, error) => { try { if (error) throw Error(error); await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(token)) } catch (e) { message(e) } };
function blocked(text, verify = false) {
  ++accessSeq;lock(); signedOut = '';
  main.innerHTML = gatePage(`<h2>${esc(text)}</h2>${verify ? `<p>We sent a link to <b>${esc(user?.email)}</b>. Open it, then come back here.</p>` : ''}<div class="stack"><button id="refresh" class="primary">${verify ? 'I’ve verified my email' : 'Check again'}</button>${verify ? '<button id="resend">Send the link again</button>' : ''}${verify ? '' : contactButton('')}<button id="logout" class="quiet">Sign out</button></div><p id="error" class="msg" role="status"></p>${verify ? '' : `<section class="get"><h2>What you get</h2>${benefits()}</section>`}`);
  $('#refresh').onclick = async () => { try { await A.reload(user); await gate(user) } catch (e) { message(e) } };
  $('#logout').onclick = logout;
  if (verify) $('#resend').onclick = async () => { try { await A.sendEmailVerification(user); message('Link sent. It can take a minute to arrive.', true) } catch (e) { message(e) } };
}
const validMobile=m=>m===''||/^\+?[0-9]{7,15}$/.test(m);
async function gate(u){
  const seq=++accessSeq;lock();user=u;profile=null;admin=false;
  if(!online)return offline();if(!u)return landing();signedOut='';
  if(!u.emailVerified)return blocked('Check your email',true);
  main.innerHTML=loading('Checking access…');
  try{
    await u.getIdToken(true);
    const settings=await D.getDocFromServer(D.doc(db,'settings','access'));
    if(seq!==accessSeq)return;
    policy=settings.data();if(!policy)throw Error('Access settings not configured.');
    admin=(await D.getDocFromServer(D.doc(db,'admins',u.uid))).exists();
    const ref=D.doc(db,'users',u.uid);let snap=await D.getDocFromServer(ref);
    if(seq!==accessSeq)return;
    if(!snap.exists()){
      if(policy.mode==='manual'&&!admin)return blocked('Ask your administrator for access');
      const pending=JSON.parse(localStorage.getItem('pending:'+u.uid)||'{}');
      const data={name:pending.name||u.displayName||'Learner',email:u.email,grade:grades.includes(pending.grade)?pending.grade:'9',status:admin||policy.mode==='open'?'active':'pending',mobile:validMobile(pending.mobile||'')?(pending.mobile||''):''};
      await D.setDoc(ref,data);snap=await D.getDocFromServer(ref);localStorage.removeItem('pending:'+u.uid);
    }
    if(seq!==accessSeq)return;
    profile=snap.data();if(!profile)return blocked('Account profile unavailable');
    if(!admin&&profile.status!=='pending'&&!accountOpen())return blocked('Your account access has ended');
    grade=registeredGrade(profile);
    attempts=local('attempts');learning=local('learning');mathAttempts=local('mathAttempts');mathLearning=local('mathLearning');physicsAttempts=local('physicsAttempts');physicsLearning=local('physicsLearning');
    accountReady=true;subjectHub();
    unsub.push(D.onSnapshot(ref,{includeMetadataChanges:true},s=>{
      if(seq!==accessSeq)return;
      if(s.metadata.fromCache){if(allowed||subjectLoading){clearSubject();subjectHub('Waiting for a verified server connection.');}return;}
      if(!s.exists())return blocked('Your account is unavailable');applyProfile(s.data());
    },()=>{if(seq===accessSeq){clearSubject();subjectHub('Could not verify access. Refresh to try again.')}}));
    expiryWatcher=setInterval(()=>{if(seq!==accessSeq||!accountReady)return;if((allowed||subjectLoading)&&!subjectAllowed(subject)){clearSubject();subjectHub('Subject access has expired.');}if(!admin&&profile.status!=='pending'&&!accountOpen())blocked('Your account access has ended');},1000);
    serverWatcher=setInterval(refreshProfile,45000);
  }catch(e){if(seq===accessSeq){blocked('Couldn’t check your access');message(e)}}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&accountReady)refreshProfile()});
async function syncHistory(){const uid=user?.uid;try{let s=await D.getDocs(D.collection(db,'users',uid,'attempts'));if(uid!==user?.uid||!allowed)return;let merged=new Map(attempts.map(a=>[a.id,a]));s.forEach(d=>merged.set(d.id,{...d.data(),id:d.id}));attempts=[...merged.values()].sort((a,b)=>b.at-a.at).slice(0,100);save('attempts',attempts);let l=await D.getDocs(D.collection(db,'users',uid,'learning'));if(uid!==user?.uid||!allowed)return;let lm=new Map(learning.map(a=>[a.id,a]));l.forEach(d=>{let a={...d.data(),id:d.id};if(!lm.has(a.id)||lm.get(a.id).at<a.at)lm.set(a.id,a)});learning=[...lm.values()].sort((a,b)=>b.at-a.at);save('learning',learning);if(['home','history','performance'].includes(tab))render()}catch(e){/* device history remains available with old rules */}}

/* ---------- Learning data ---------- */
const records = (g = grade) => subjectAttempts().filter(a => a.grade === g);
const pct = a => { const n = a.reduce((s, x) => s + x.total, 0); return n ? Math.round(a.reduce((s, x) => s + x.score, 0) / n * 100) : null };
const chapterPct = i => pct(records().filter(x => x.chapter === i));
const opened = i => subjectLearning().some(l => l.id === grade + '-' + i);
/* Written by lesson-pwa.js on this device: current topic, furthest topic, total. */
const progressKey = i => (isPhysics()?'lum21:physics:progress:':isMath()?'lum20:math:progress:':'lum18:progress:') + user.uid + '-' + grade + '-' + i;
function progress(i) { try { const p = JSON.parse(localStorage.getItem(progressKey(i))); return p && p.total > 0 ? p : null } catch (e) { return null } }
const finished = i => { const p = progress(i); return !!p && p.max >= p.total };
const share = i => { const p = progress(i); return p ? Math.min(100, Math.round(p.max / p.total * 100)) : 0 };
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
const daysBack = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return dayKey(d) };
function studyDays() { return new Set([...local('days'), ...subjectAttempts().map(a => dayKey(a.at)), ...subjectLearning().map(l => dayKey(l.at))]) }
function markDay() { const d = local('days'), t = dayKey(Date.now()); if (!d.includes(t)) save('days', [...d, t].slice(-400)) }
function streak() { const d = studyDays(); let n = 0, k = d.has(daysBack(0)) ? 0 : 1; while (d.has(daysBack(k))) { n++; k++ } return n }
function weekStrip() {
  const d = studyDays(), n = streak(), fmt = new Intl.DateTimeFormat(lang === 'ml' ? 'ml-IN' : 'en-IN', { weekday: 'narrow' });
  return `<div class="week"><p><b>${n ? plural(n, 'day') + ' in a row' : 'This week'}</b>${n ? '' : '<small>Study today to start a streak.</small>'}</p><ol aria-hidden="true">${[6, 5, 4, 3, 2, 1, 0].map(k => `<li class="${d.has(daysBack(k)) ? 'on' : ''}${k ? '' : ' today'}"><i>${d.has(daysBack(k)) ? icon('check') : ''}</i>${fmt.format(new Date(daysBack(k) + 'T12:00'))}</li>`).join('')}</ol></div>`;
}
const isBookmarked = i => local('bookmarks').includes(grade + '-' + i);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function ago(t) { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? plural(Math.round(m / 60), 'hour') + ' ago' : m < 10080 ? plural(Math.round(m / 1440), 'day') + ' ago' : new Date(t).toLocaleDateString() }
const meter = v => `<span class="meter" data-level="${v === null ? '' : v >= 75 ? 'good' : v >= 50 ? 'mid' : 'low'}"><i style="width:${v || 0}%"></i></span>`;
function stats() {
  const a = records(), v = pct(a), done = CHAPTERS[grade].filter((_, i) => finished(i)).length;
  return `<dl class="stats"><div><dt>Chapters finished</dt><dd>${done}<small> of ${CHAPTERS[grade].length}</small></dd></div><div><dt>Tests taken</dt><dd>${a.length}</dd></div><div><dt>Accuracy</dt><dd>${v === null ? '–' : v + '<small>%</small>'}</dd></div></dl>`;
}
const row = (attrs, lead, title, sub, end = icon('arrow')) => `<button class="row-card" ${attrs}>${lead}<span class="grow"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end}</button>`;
const empty = (title, text, action = '') => `<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const chapterSub = i => { const v = chapterPct(i), p = progress(i); return finished(i) ? 'Finished' : p ? `Topic ${p.n} of ${p.total}` : v !== null ? `Practice accuracy ${v}%` : opened(i) ? 'Opened' : 'Not started' };
const chapterRow = (c, attr = 'data-chapter') => row(`${attr}="${c.i}"`, cell(c.i), `<span translate="no">${esc(c.title)}</span>`, attr === 'data-chapter' ? chapterSub(c.i) : '');
const chaptersList = () => CHAPTERS[grade].map((c, i) => ({ ...c, i }));

async function privateChemistryLesson(g,i,request){
 const valid=()=>contentAllowed()&&request.seq===accessSeq&&request.ss===subjectSeq&&request.uid===user?.uid&&subject==='chemistry'&&grade===g;
 const pack=await resource('chemistry','lesson-'+g+'-'+i,valid);if(!valid())return;
 if(typeof pack.html!=='string'||typeof pack.path!=='string'||!Array.isArray(pack.assets))throw Error('Lesson upload is incomplete.');
 const images={};
 for(const id of pack.assets){
   if(!imageCache.has(id)){const data=await resource('chemistry',id,valid);if(!valid())return;imageCache.set(id,data);}
   Object.assign(images,imageCache.get(id));
 }
 if(!valid())return;
 // Keep the page and Firebase permission monitor alive under the lesson.
 const escapeScript=t=>t.replace(/<\/script/gi,'<\\/script');
 const q='?'+new URLSearchParams({theme:document.documentElement.dataset.theme,resumeKey:user.uid+'-'+g+'-'+i,webRelease:VERSION});
 const bridge=`(()=>{window.LUMERA_LESSON_SEARCH=${JSON.stringify(q)};window.LUMERA_LESSON_PATH=${JSON.stringify(pack.path)};
 window.LumeraPrivateBack=()=>parent.postMessage({type:'lumera-private-back'},'*');
 const media=${JSON.stringify(images)};
 function assetPath(ref){try{const x=new URL(ref,'https://private.invalid'+window.LUMERA_LESSON_PATH);return x.origin==='https://private.invalid'?media[x.pathname.slice('/lessons/'.length)]:null}catch{return null}}
 function updateMedia(node){if(!(node instanceof Element))return;const all=[node,...node.querySelectorAll('img,image')];for(const el of all){for(const k of ['src','href','xlink:href']){const v=el.getAttribute(k);if(v&&!v.startsWith('data:')){const u=assetPath(v);if(u)el.setAttribute(k,u)}}}}
 new MutationObserver(list=>{for(const m of list){if(m.type==='attributes')updateMedia(m.target);else m.addedNodes.forEach(updateMedia)}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','xlink:href']});
 addEventListener('DOMContentLoaded',()=>updateMedia(document.documentElement));
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!a.getAttribute('href').startsWith('#')&&!a.href.startsWith('https:')){e.preventDefault();window.LumeraPrivateBack()}},true);
 })();`;
 const payload='<script>'+escapeScript(bridge)+'</script><script>'+escapeScript(privateLabs)+'</script>';
 const doc=pack.html.replace(/<head(?:\s[^>]*)?>/i,m=>m+payload);
 sessionStorage.removeItem('lum18:sample');sessionStorage.setItem('lumipad:access','yes');
 clearLecture();const outer=document.createElement('div');outer.className='private-lecture';outer.innerHTML='<div class="private-lecture-bar"><button id="privateLessonBack">← Back to chapters</button><strong>'+esc(CHAPTERS[g][i].title)+'</strong></div>';
 const frame=document.createElement('iframe');frame.title=CHAPTERS[g][i].title;frame.setAttribute('allowfullscreen','');frame.setAttribute('allow','fullscreen');frame.srcdoc=doc;outer.append(frame);
 privateLecture=outer;document.body.append(outer);document.body.classList.add('private-lesson-open');
 outer.querySelector('#privateLessonBack').onclick=()=>{clearLecture();if(contentAllowed()){selectedChapter=i;go('chapter',true)}};
}
addEventListener('message',e=>{if(!privateLecture||e.source!==privateLecture.querySelector('iframe').contentWindow||e.data?.type!=='lumera-private-back')return;const practice=sessionStorage.getItem('lum18:practise');sessionStorage.removeItem('lum18:practise');clearLecture();if(contentAllowed()){go('chapter',true);if(practice&&selectedChapter>=0)startTest(String(selectedChapter))}});
async function openLesson(i, g = grade) {
  const c = CHAPTERS[g]?.[i]; if (!c || !contentAllowed() || g !== grade || document.body.classList.contains('opening')) return;
  const request={uid:user.uid, grade:g, subject, seq:accessSeq,ss:subjectSeq};
  document.body.classList.add('opening');
  try {
    const s = await D.getDocFromServer(D.doc(db, 'users', user.uid));
    if(!contentAllowed()||request.ss!==subjectSeq||request.seq!==accessSeq||request.uid!==user?.uid||request.grade!==grade||request.subject!==subject)return;
    if(!s.exists()||!subjectAllowed(subject,s.data())){clearSubject();if(s.exists())profile=s.data();return subjectHub('Your subject access has ended.');}
    const id = g + '-' + i, a = { id, grade: g, chapter: i, at: Date.now() };
    if(isRevision()){
      if(isPhysics()){physicsLearning=[a,...physicsLearning.filter(x=>x.id!==id)];save('physicsLearning',physicsLearning)}else{mathLearning=[a,...mathLearning.filter(x=>x.id!==id)];save('mathLearning',mathLearning)}markDay();selectedChapter=i;go('mathLesson'); return;
    }
    learning = [a, ...learning.filter(x => x.id !== id)]; save('learning', learning);
    D.setDoc(D.doc(db, 'users', user.uid, 'learning', id), { grade: g, chapter: i, at: a.at }).catch(() => { });
    sessionStorage.setItem('lum12:return', JSON.stringify({ uid: user.uid, grade: g, chapter: i }));
    markDay(); selectedChapter=i; await privateChemistryLesson(g,i,request);
  } catch (e) { if(request.seq===accessSeq&&request.ss===subjectSeq&&contentAllowed())showDialog('Couldn’t open the lesson', friendly(e)) }
  finally { document.body.classList.remove('opening') }
}
addEventListener('pageshow', () => document.body.classList.remove('opening'));

/* ---------- Pages ---------- */
function home() {
  const last = subjectLearning().find(x => x.grade === grade && CHAPTERS[grade][x.chapter]), i = last ? last.chapter : 0;
  const today = records().find(a => a.label === 'Daily practice' && new Date(a.at).toDateString() === new Date().toDateString());
  const weak = chaptersList().map(c => ({ ...c, v: chapterPct(c.i) })).filter(c => c.v !== null && c.v < 75).sort((a, b) => a.v - b.v)[0];
  const p = progress(i), z = isRevision()?1:Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) % ELEMENTS.length + 1;
  labCache.length = 0;
  main.innerHTML = `<h1>Hi, ${esc(name().split(' ')[0])}</h1>${subjectChips()}${weekStrip()}
  <div class="home-top">
    <section class="continue">${cell(i, 'xl')}<div><p>${last ? (p ? chapterSub(i) : 'Opened') : 'Start with the first chapter'}</p><h2 translate="no">${esc(CHAPTERS[grade][i].title)}</h2>${p ? `<span class="meter"><i style="width:${share(i)}%"></i></span>` : ''}<div class="actions"><button class="primary" data-openlesson="${i}">${last ? 'Resume lesson' : 'Start lesson'}</button><button class="on-brand" data-test="${i}">Practise it</button></div></div></section>
    <section class="daily"><h2>Today’s practice</h2>${today ? `<p>Done for today: ${today.score} out of ${today.total}.</p><button data-test="daily">Practise again</button>` : '<p>Five quick questions. New ones every day.</p><button class="primary" data-test="daily">Start 5 questions</button>'}</section>
  </div>
  ${isPhysics()?`<section>${row('data-go="labs"',`<span class="lead">${icon('flask')}</span>`,'Physics explorers','Interactive motion, circuits, lenses and waves')}</section>`:isMath()? `<section>${row('data-go="tests"',`<span class="lead">${icon('tests')}</span>`,'Mathematics mock test','10 mixed questions · 10 minutes')}</section>` : `<section><div class="head"><h2>Today’s experiment</h2><button class="link" data-go="labs">All labs</button></div><div class="lab-day">${labCard(labOfDay())}</div></section>`}
  <section>${row('data-go="pyq"', `<span class="lead pyq-lead">${icon('book')}</span>`, 'Previous Year Questions', 'Find question papers by exam year')}</section>
  ${examCard()}${weak ? `<section>${row(`data-test="${weak.i}"`, cell(weak.i), 'Give this another go', `<span translate="no">${esc(weak.title)}</span> · ${weak.v}%`)}</section>` : ''}
  <section><div class="head"><h2>Class ${grade} ${subjectLabel()} chapters</h2><button class="link" data-go="library">View as list</button></div>
    <div class="table" style="--n:${CHAPTERS[grade].length}">${chaptersList().map(c => { const m = meta(c.i); return `<button class="cell big" data-branch="${m.branch}" data-chapter="${c.i}" aria-label="Chapter ${c.i + 1}, ${esc(c.title)}, ${chapterSub(c.i)}"><i>${c.i + 1}</i>${finished(c.i) ? `<em>${icon('check')}</em>` : ''}<b>${esc(m.sym)}</b><span translate="no">${esc(m.short)}</span>${progress(c.i) && !finished(c.i) ? `<u style="width:${share(c.i)}%"></u>` : ''}</button>` }).join('')}</div>
    <p class="legend">${Object.entries(BRANCH).map(([k, l]) => `<span data-branch="${k}">${l}</span>`).join('')}<span class="tick">${icon('check')}<span>Finished</span></span></p>
  </section>
  ${isRevision()?`<section id="liveHome">${homeFeed()}</section>`:`<div class="home-lower"><section><h2>Atom of the day</h2><div id="atom" class="atom-box card"></div></section><section id="liveHome">${homeFeed()}</section></div>`}`;
  if(!isRevision())mountAtom($('#atom'), z); bindExam(); bindLabs();
}

/* ---------- Exam plan ---------- */
const examDate = () => { const d = local('exam')[0]; return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) ? d : '' };
const daysTo = d => Math.round((new Date(d + 'T12:00') - new Date(daysBack(0) + 'T12:00')) / 86400000);
function examCard() {
  const d = examDate(), n = d ? daysTo(d) : -1;
  if (n < 0) return `<section class="exam"><div class="grow"><h2>When is your exam?</h2><p>Set the date and get a simple plan to finish every chapter in time.</p></div><button data-exam>${icon('calendar')}<span>Set exam date</span></button></section>`;
  const left = chaptersList().filter(c => !finished(c.i)).length, every = left ? Math.floor(n / left) : 0;
  const plan = !n ? 'Your exam is today. All the best!' : !left ? 'Every chapter is finished. Use the time to practise.' : every >= 1 ? `${plural(left, 'chapter')} left. Finish one every ${plural(every, 'day')}.` : `${plural(left, 'chapter')} left. Finish about ${Math.ceil(left / n)} a day.`;
  return `<section class="exam set"><b class="count" aria-hidden="true">${n}</b><div class="grow"><h2>${plural(n, 'day')} to your exam</h2><p>${plan}</p></div><button class="link" data-exam>Change date</button></section>`;
}
function bindExam() {
  const b = main.querySelector('[data-exam]'); if (!b) return;
  b.onclick = () => { const d = $('#examDialog'); $('#examInput').min = daysBack(0); $('#examInput').value = examDate(); $('#examRemove').hidden = !examDate(); d.showModal() };
}
$('#examCancel').onclick = () => $('#examDialog').close();
$('#examRemove').onclick = () => { save('exam', []); $('#examDialog').close(); if (tab === 'home') render() };
$('#examForm').onsubmit = e => { e.preventDefault(); const v = $('#examInput').value; if (!v || daysTo(v) < 0) return; save('exam', [v]); $('#examDialog').close(); if (tab === 'home') render() };

function libraryResults() {
  const q = libraryFilter.trim().toLowerCase(), found = chaptersList().filter(c => c.title.toLowerCase().includes(q) && (!libraryBranch || meta(c.i).branch === libraryBranch));
  return found.map(c => chapterRow(c)).join('') || empty('No chapters match', 'Try a different word, or show all branches.');
}
function library() {
  main.innerHTML = `<div class="head"><h1>Chapters</h1></div>
  <div class="filters"><label class="search-field">${icon('search')}<span class="sr-only">Find a chapter</span><input type="search" id="search" placeholder="Find a chapter" value="${esc(libraryFilter)}"></label>
  <div class="chips" role="group" aria-label="Branch">${[['', 'All'], ...Object.entries(BRANCH)].filter(([k]) => !k || chaptersList().some(c => meta(c.i).branch === k)).map(([k, l]) => `<button data-filter="${k}" aria-pressed="${libraryBranch === k}">${l}</button>`).join('')}</div></div>
  <div id="chapters" class="cards">${libraryResults()}</div>`;
  $('#search').oninput = e => { libraryFilter = e.target.value; $('#chapters').innerHTML = libraryResults() };
  main.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { libraryBranch = b.dataset.filter; main.querySelectorAll('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#chapters').innerHTML = libraryResults() });
}

/* ---------- Labs ---------- */
const labCache = [];
const labCard = l => { const i = labCache.push(l) - 1, sort = l[0] === 'sort', n = LumeraMap.name(l); return sort ? `<button class="lab-quick" data-lab="${i}" translate="no">${icon('tests')}<span>${esc(n)}</span></button>` : `<button class="lab-card" data-lab="${i}"><canvas data-thumb="${i}" aria-hidden="true"></canvas><b translate="no">${esc(n)}</b><small translate="no">${esc(LumeraLab.labs[l[0]].blurb)}</small><em hidden></em></button>` };
const labGroup = list => { const a = list.filter(l => l[0] !== 'sort'), b = list.filter(l => l[0] === 'sort'); return `${a.length ? `<div class="lab-grid">${a.map(labCard).join('')}</div>` : ''}${b.length ? `<div class="lab-quicks">${b.map(labCard).join('')}</div>` : ''}` };
/* Previews are drawn by the experiment itself, only when they scroll into view. */
const thumbs = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { thumbs.unobserve(e.target); const l = labCache[e.target.dataset.thumb]; try { const goals = LumeraLab.thumb(e.target, l[0], l[1]), n = LumeraLab.done(l[0], goals), em = e.target.parentElement.querySelector('em'); if (n) { em.hidden = false; em.textContent = n === goals.length ? 'Done' : `${n} of ${goals.length} goals` } } catch (err) { e.target.remove() } } }, { rootMargin: '200px' });
const bindLabs = () => main.querySelectorAll('[data-thumb]').forEach(c => thumbs.observe(c));
main.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (!b || !contentAllowed() || isRevision()) return; const l = labCache[b.dataset.lab]; LumeraMap.open(l, { onClose: () => { const c = b.querySelector('canvas'); if (c) thumbs.observe(c) } }) });
function labsView() {
  if(isPhysics()){
    main.innerHTML='<h1>Physics explorers</h1><p class="hint">Change the variables and observe how the values and diagrams respond. Idealised models, not real equipment.</p><div id="physicsExplorer"></div>';
    window.LumeraPhysicsLab?.mount($('#physicsExplorer'),grade);
    return;
  }
  labCache.length = 0;
  main.innerHTML = `<h1>Labs</h1><p class="hint">Try things out. Nothing breaks, and you can start again any time.</p>${chaptersList().map(c => { const list = LumeraMap.chapter(CHAPTERS[grade][c.i].path); return list.length ? `<section><h2 translate="no">${c.i + 1}. ${esc(c.title)}</h2>${labGroup(list)}</section>` : '' }).join('')}`;
  bindLabs();
}
/* One hands-on experiment a day on the home page. */
const labOfDay = () => { const all = chaptersList().flatMap(c => LumeraMap.chapter(CHAPTERS[grade][c.i].path)).filter(l => l[0] !== 'sort'); return all[Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) * 7 % all.length] };

function chapterView() {
  const i = selectedChapter, c = CHAPTERS[grade]?.[i]; if (!c) return library();
  labCache.length = 0; const labs = isRevision()?[]:LumeraMap.chapter(c.path);
  const arr = visible('lesson', 'video', 'material').filter(x => x.chapter === i), v = chapterPct(i), n = poolFor(grade, i).length, tries = records().filter(x => x.chapter === i).length, marked = isBookmarked(i);
  main.innerHTML = `<button class="back" data-go="library">${icon('back')}Chapters</button>
  <section class="chapter-head">${cell(i, 'xl')}<div><h1>${esc(c.title)}</h1><p>Class ${grade}, chapter ${i + 1} · ${isRevision()?subjectLabel()+' · '+BRANCH[meta(i).branch]:BRANCH[meta(i).branch]+' chemistry'}</p>
  <div class="actions"><button class="primary" data-openlesson="${i}">${finished(i) ? 'Open lesson' : opened(i) ? 'Resume lesson' : 'Start lesson'}</button><button data-test="${i}" ${n ? '' : 'disabled'}>${n ? `Practise ${plural(n, 'question')}` : 'No questions yet'}</button><button id="bookmarkToggle" class="mark" aria-pressed="${marked}">${icon('bookmark')}${marked ? 'Bookmarked' : 'Bookmark'}</button></div></div></section>
  ${progress(i) ? `<section class="chapter-score"><div class="head"><b>${chapterSub(i)}</b><span>${share(i)}% finished</span></div><span class="meter gold"><i style="width:${share(i)}%"></i></span></section>` : ''}
  ${tries ? `<section class="chapter-score"><div class="head"><b>Practice accuracy</b><span>${v}% over ${plural(tries, 'test')}</span></div>${meter(v)}</section>` : ''}
  ${labs.length ? `<section><h2>Experiments</h2>${labGroup(labs)}</section>` : ''}
  ${isPhysics() && window.LumeraPhysicsLab?.forChapter(grade,i)?`<section>${row('data-physics-lab="'+esc(window.LumeraPhysicsLab.forChapter(grade,i))+'"', `<span class="lead">${icon('flask')}</span>`, 'Explore this concept', 'Change variables in an interactive model')}</section>`:''}
  ${isRevision()?`<section class="math-preview"><h2>In this revision lesson</h2><ol>${c.topics.map(t=>`<li>${esc(t.title)}</li>`).join('')}<li>Worked example</li></ol></section>`:`<section><h2>Videos and notes</h2>${statusText()}${arr.length ? `<div class="media-grid">${arr.map(mediaCard).join('')}</div>` : catalogReady ? empty('Nothing extra here yet', 'Videos and notes your teacher publishes for this chapter will show up here.') : ''}</section>`}
  <div class="pager">${i > 0 ? `<button data-chapter="${i - 1}">${icon('back')}<span><small>Previous</small>${esc(CHAPTERS[grade][i - 1].title)}</span></button>` : '<span></span>'}${CHAPTERS[grade][i + 1] ? `<button data-chapter="${i + 1}" class="next"><span><small>Next</small>${esc(CHAPTERS[grade][i + 1].title)}</span>${icon('arrow')}</button>` : ''}</div>`;
  bindLabs(); $('#bookmarkToggle').onclick = () => { let a = local('bookmarks'); const id = grade + '-' + i; a = marked ? a.filter(x => x !== id) : [...a, id]; save('bookmarks', a); chapterView(); toast(marked ? 'Bookmark removed' : 'Bookmark saved on this device') };
}

function mathLesson() {
  const i=selectedChapter,c=CHAPTERS[grade]?.[i];if(!isRevision()||!c)return chapterView();
  const topics=[...c.topics,{title:'Worked example',body:c.example.problem,solution:c.example.solution}];
  const old=progress(i), current=Math.max(1,Math.min(topics.length,old?.n||1)); const topic=topics[current-1], completed=new Set(old?.completed||[]);
  main.innerHTML=`<button class="back" data-go="chapter">${icon('back')}Chapter overview</button><div class="chapter-head">${cell(i,'xl')}<div><h1>${esc(c.title)}</h1><p>Class ${grade} · ${subjectLabel()} revision</p></div></div>
  <section class="math-reader"><div class="head"><b>Topic ${current} of ${topics.length}</b><span class="hint">${share(i)}% completed</span></div><span class="meter gold"><i style="width:${share(i)}%"></i></span>
  <div class="math-topics" role="group" aria-label="Lesson topics">${topics.map((t,j)=>`<button data-math-topic="${j+1}" aria-pressed="${j+1===current}">${j+1}. ${esc(t.title)}</button>`).join('')}</div>
  <article class="math-content" translate="no"><h2>${esc(topic.title)}</h2><p>${esc(topic.body)}</p>${topic.solution?`<div class="math-solution"><h3>Solution</h3><p>${esc(topic.solution)}</p></div>`:''}</article>
  <div class="actions">${current>1?`<button id="mathPrev">Previous topic</button>`:''}<button id="mathNext" class="primary">${current===topics.length?'Complete topic':'Complete & continue'}</button></div></section>
  ${finished(i)?`<section class="chapter-score"><b>Lesson complete</b><div class="actions"><button class="primary" data-test="${i}">Practise this chapter</button></div></section>`:''}`;
  const update=n=>{try{localStorage.setItem(progressKey(i),JSON.stringify({n,max:completed.size,total:topics.length,completed:[...completed]}))}catch(e){return toast('Could not save lesson progress')}markDay();mathLesson();window.scrollTo(0,0)};
  main.querySelectorAll('[data-math-topic]').forEach(b=>b.onclick=()=>update(Number(b.dataset.mathTopic)));
  if($('#mathPrev'))$('#mathPrev').onclick=()=>update(current-1);
  $('#mathNext').onclick=()=>{completed.add(current);const next=topics.findIndex((_,j)=>!completed.has(j+1));update(next===-1?current:next+1);if(next===-1)toast('Lesson completed')};
}
function tests() {
  main.innerHTML = `<h1>${isRevision()?subjectLabel()+' practice':'Practice'}</h1>
  <div class="duo"><section class="mock"><h2>Mock test</h2><p>10 mixed questions in 10 minutes, across all Class ${grade} chapters.</p><button class="primary" data-test="mixed">Start mock test</button></section>
  <section class="daily"><h2>Daily practice</h2><p>Five questions, no timer. New ones every day.</p><button data-test="daily">Start 5 questions</button></section></div>
  ${testFeed()}
  <section><div class="head"><h2>Practise by chapter</h2><button class="link" data-go="history">Test history</button></div><p class="hint">No timer. You see the explanation after each answer.</p>
  <div class="cards">${chaptersList().map(c => { const v = chapterPct(c.i), n = poolFor(grade, c.i).length; return row(`data-test="${c.i}"`, cell(c.i), esc(c.title), n ? plural(n, 'question') : 'No questions yet', v === null ? icon('arrow') : `<span class="score" data-level="${v >= 75 ? 'good' : v >= 50 ? 'mid' : 'low'}">${v}%</span>`) }).join('')}</div></section>`;
}
function testFeed() {
  const ts = visible('test');
  return (!isRevision() && bankError ? `<p class="msg">${esc(bankError)}</p>` : '') + (ts.length ? `<section><h2>Tests from your teacher</h2><div class="cards">${ts.map(x => row(`data-test="pub:${esc(x.id)}"`, `<span class="lead">${icon('clock')}</span>`, esc(x.title), `${plural(x.count, 'question')} in ${plural(x.minutes, 'minute')}${x.body ? ' · ' + esc(x.body.slice(0, 120)) : ''}`)).join('')}</div></section>` : '');
}

/* ---------- Tests ---------- */
function dailyPool(a){let d=new Date(),seed=Number(`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`)>>>0;let arr=[...a];for(let i=arr.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const fmtTime = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const secondsLeft = () => Math.max(0, Math.ceil((quiz.end - Date.now()) / 1000));
function startTest(c) {
  if (typeof c !== 'string' || !contentAllowed()) return;
  if (c.startsWith('pyq:')) {
    const yearMatch=c.match(/^pyq:year:(\d{4})$/);
    const item=yearMatch?{year:Number(yearMatch[1]),chapter:-1,title:'Year practice (adapted)',questions:PYQ.filter(pyqEntries(),grade,{year:yearMatch[1],kind:'practice'}).filter(x=>x.adapted).flatMap(x=>x.questions).slice(0,100)}:pyqEntries().find(x => x.id === c.slice(4) && x.grade === grade);
    if (!item?.questions.length) return showDialog('No PYQ practice yet', 'Choose a published practice set.');
    quiz = { grade, chapter: item.chapter, label: ('PYQ ' + item.year + ' · ' + item.title).slice(0,150), timed: false, source: c, qs: item.questions.slice(), answers: [], pos: 0, end: 0, finished: false };
    return runQuiz();
  }
  const custom = c.startsWith('pub:') ? catalog.find(x => x.id === c.slice(4) && x.type === 'test' && (x.grade === grade || x.grade === 'all')) : null;
  if (c.startsWith('pub:') && !custom) return;
  const daily = c === 'daily', timed = !!custom || c === 'mixed', chapter = custom ? custom.chapter : (timed || daily) ? -1 : Number(c);
  const pool = chapter === -1 ? CHAPTERS[grade].flatMap((_, i) => poolFor(grade, i)) : poolFor(grade, chapter);
  if (!bankReady || bankError) return showDialog('Questions are still loading', 'Check your connection and try again in a moment.');
  if (!pool.length) return showDialog('No questions yet', 'This chapter doesn’t have practice questions yet. Try another one.');
  if (custom && pool.length < custom.count) return showDialog('Test not ready', 'This test doesn’t have enough questions yet. Tell your teacher.');
  quiz = { grade, chapter, label: custom ? custom.title : daily ? 'Daily practice' : timed ? 'Mixed mock test' : CHAPTERS[grade][chapter].title, timed, source: c, qs: (daily ? dailyPool(pool) : shuffle(pool)).slice(0, custom ? custom.count : daily ? 5 : timed ? 10 : pool.length), answers: [], pos: 0, end: Date.now() + (custom ? custom.minutes : 10) * 60000, finished: false };
  runQuiz();
}
function retryMissed() {
  const q = quiz, missed = q.qs.filter((x, i) => q.answers[i] !== x.correct);
  quiz = { ...q, timed: false, unsaved: true, label: q.label, qs: missed, answers: [], pos: 0, finished: false }; runQuiz();
}
function runQuiz() {
  clearInterval(timer); if (tab !== 'quiz') { tab = 'quiz'; pushRoute() } reviewFilter = 'all'; render(); window.scrollTo(0, 0);
  if (quiz.timed) timer = setInterval(() => { if (!quiz || quiz.finished) return; const s = secondsLeft(), el = $('#clock'); if (el) { el.lastChild.textContent = fmtTime(s); el.classList.toggle('low', s <= 60) } if (!s) finish() }, 250);
}
function quizView(focus) {
  const q = quiz; if (!q) return go('tests'); if (q.finished) return resultView();
  document.body.classList.add('in-quiz');
  const item = q.qs[q.pos], chosen = q.answers[q.pos], answered = chosen !== undefined, last = q.pos === q.qs.length - 1, reveal = answered && !q.timed;
  main.innerHTML = `<div class="quiz"><div class="quiz-bar"><button class="icon-btn" id="exitQ" aria-label="Leave test">${icon('close')}</button><div class="grow"><b>${esc(q.label)}</b><small>Question ${q.pos + 1} of ${q.qs.length}</small></div>${q.timed ? `<span class="clock ${secondsLeft() <= 60 ? 'low' : ''}" id="clock" role="timer">${icon('clock')}<span>${fmtTime(secondsLeft())}</span></span>` : ''}</div>
  <span class="meter"><i style="width:${(q.pos + (answered ? 1 : 0)) / q.qs.length * 100}%"></i></span>
  <h1 class="question" tabindex="-1">${esc(item.q)}</h1>
  <div class="options">${item.opts.map((o, i) => { const s = reveal ? (i === item.correct ? 'correct' : i === chosen ? 'wrong' : '') : chosen === i ? 'selected' : ''; return `<button class="option ${s}" data-answer="${i}" ${q.timed ? `aria-pressed="${chosen === i}"` : ''} ${reveal ? 'disabled' : ''}><span class="letter">${s === 'correct' ? icon('check') : s === 'wrong' ? icon('close') : 'ABCD'[i]}</span><span>${esc(o)}</span></button>` }).join('')}</div>
  <div role="status">${reveal ? `<div class="explain ${chosen === item.correct ? 'good' : 'bad'}"><b>${chosen === item.correct ? 'Correct' : 'Not quite. The answer is ' + 'ABCD'[item.correct]}</b><p>${esc(item.why)}</p></div>` : ''}</div>
  <div class="quiz-foot">${q.timed && q.pos > 0 ? '<button id="prevQ">Previous</button>' : ''}<button class="primary" id="nextQ" ${!q.timed && !answered ? 'disabled' : ''}>${last ? (q.timed ? 'Submit test' : 'See result') : q.timed && !answered ? 'Skip' : 'Next question'}</button></div>
  ${q.timed ? `<div class="jump" role="group" aria-label="Go to question">${q.qs.map((_, i) => `<button data-jump="${i}" class="${q.answers[i] !== undefined ? 'done' : ''}" ${q.pos === i ? 'aria-current="true"' : ''} aria-label="Question ${i + 1}${q.answers[i] !== undefined ? ', answered' : ''}">${i + 1}</button>`).join('')}</div>${last ? '' : '<button class="link" id="early">Submit now</button>'}` : ''}</div>`;
  if ($('#prevQ')) $('#prevQ').onclick = () => { q.pos--; quizView('question') };
  $('#exitQ').onclick = () => go(quizReturn(q));
  $('#nextQ').onclick = () => { if (last) { if (!q.timed) finish(); else submitDialog(q) } else { q.pos++; quizView('question') } };
  if ($('#early')) $('#early').onclick = () => submitDialog(q);
  main.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { q.pos = Number(b.dataset.jump); quizView('question') });
  if (focus === 'question') { $('.question').focus({ preventScroll: true }); window.scrollTo(0, 0) } else if (focus === 'next') { $('#nextQ').focus({ preventScroll: true }); $('#nextQ').scrollIntoView({ block: 'nearest' }) } else if (typeof focus === 'number') main.querySelector(`[data-answer="${focus}"]`)?.focus({ preventScroll: true });
}
function answer(i) { if (!quiz || quiz.finished || i >= quiz.qs[quiz.pos].opts.length || (!quiz.timed && quiz.answers[quiz.pos] !== undefined)) return; quiz.answers[quiz.pos] = i; quizView(quiz.timed ? i : 'next') }
document.addEventListener('keydown', e => {
  if (!quiz || quiz.finished || tab !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const n = 'abcd'.indexOf(e.key.toLowerCase()), d = '1234'.indexOf(e.key), i = e.key.length === 1 ? Math.max(n, d) : -1; if (i >= 0) { e.preventDefault(); answer(i) }
});
function submitDialog(q) {
  const left = q.qs.length - q.answers.filter(x => x !== undefined).length;
  showDialog('Submit your test?', left ? `${plural(left, 'question')} not answered yet.` : 'You’ve answered every question.', 'Submit test', () => { if (quiz === q && !q.finished) finish() }, 'Keep going');
}
function finish() {
  const q = quiz; if (!q || q.finished) return; q.finished = true; if ($('#appDialog').open) $('#appDialog').close(); clearInterval(timer);
  q.score = q.qs.reduce((n, x, i) => n + (q.answers[i] === x.correct ? 1 : 0), 0);
  if (q.unsaved) { resultView(); return window.scrollTo(0, 0) }
  const id = Date.now() + '-' + Math.random().toString(36).slice(2, 10), a = { id, grade: q.grade, chapter: q.chapter, label: q.label, score: q.score, total: q.qs.length, at: Date.now(), timed: q.timed };
  markDay(); if(isRevision()){if(isPhysics()){physicsAttempts=[a,...physicsAttempts].slice(0,100);save('physicsAttempts',physicsAttempts)}else{mathAttempts=[a,...mathAttempts].slice(0,100);save('mathAttempts',mathAttempts)}q.sync='Saved on this device.';resultView();window.scrollTo(0,0);return} attempts = [a, ...attempts].slice(0, 100); save('attempts', attempts); resultView(); window.scrollTo(0, 0);
  const { id: _, ...data } = a;
  D.setDoc(D.doc(db, 'users', user.uid, 'attempts', id), data).then(() => { q.sync = 'Saved to your account.'; if (quiz===q && $('#syncState')) $('#syncState').textContent = q.sync }).catch(() => { q.sync = 'Saved on this device only. It couldn’t reach your account.'; if (quiz===q && $('#syncState')) $('#syncState').textContent = q.sync });
}
function resultView() {
  const q = quiz, total = q.qs.length, tried = q.answers.filter(x => x !== undefined).length, v = Math.round(q.score / total * 100), wrong = tried - q.score, skipped = total - tried;
  document.body.classList.remove('in-quiz');
  const state = i => q.answers[i] === undefined ? 'skipped' : q.answers[i] === q.qs[i].correct ? 'right' : 'wrong';
  const shown = q.qs.map((x, i) => ({ x, i, s: state(i) })).filter(r => reviewFilter === 'all' || r.s !== 'right');
  main.innerHTML = `<section class="result"><div class="ring" style="--v:${v}"><span><b>${q.score}</b> of ${total}</span></div><div><h1>${v === 100 ? 'Full marks' : v >= 75 ? 'Strong result' : v >= 50 ? 'Good progress' : 'Worth another look'}</h1><p>${esc(q.label)}</p><p class="tally"><span class="good">${q.score} correct</span><span class="bad">${wrong} incorrect</span>${skipped ? `<span>${skipped} skipped</span>` : ''}</p>
  <div class="actions">${q.score < total ? `<button class="primary" id="missed">Practise the ${plural(total - q.score, 'question')} you missed</button>` : ''}<button id="retryTest" ${q.score === total ? 'class="primary"' : ''}>Try the full set again</button><button class="quiet" data-go="${quizReturn(q)}">Done</button></div><small id="syncState">${q.unsaved ? 'Extra practice. This doesn’t change your results.' : q.sync || 'Saving…'}</small></div></section>
  <section><div class="head"><h2>Review answers</h2>${q.score < total && q.score > 0 ? `<div class="chips"><button data-review="all" aria-pressed="${reviewFilter === 'all'}">All</button><button data-review="missed" aria-pressed="${reviewFilter !== 'all'}">Missed</button></div>` : ''}</div>
  ${shown.map(({ x, i, s }) => `<article class="review ${s}"><h3><span>${i + 1}</span>${esc(x.q)}</h3>${s === 'right' ? '' : `<p class="yours">${s === 'skipped' ? 'You skipped this one.' : 'You chose: ' + esc(x.opts[q.answers[i]])}</p>`}<p class="right-answer">${icon('check')}${esc(x.opts[x.correct])}</p><p>${esc(x.why)}</p></article>`).join('')}</section>`;
  if ($('#missed')) $('#missed').onclick = retryMissed;
  $('#retryTest').onclick = () => startTest(q.source || (q.timed ? 'mixed' : String(q.chapter)));
  main.querySelectorAll('[data-review]').forEach(b => b.onclick = () => { reviewFilter = b.dataset.review; resultView() });
}

/* ---------- Results ---------- */
function history() {
  const a = records();
  main.innerHTML = `<h1>Test history</h1>${a.length ? `<div class="list">${a.map(x => { const v = Math.round(x.score / x.total * 100); return `<div class="row-card">${x.chapter >= 0 && CHAPTERS[grade][x.chapter] ? cell(x.chapter) : `<span class="lead">${icon(x.timed ? 'clock' : 'tests')}</span>`}<span class="grow"><b>${esc(x.label)}</b><small>${x.timed ? 'Timed test' : 'Practice'} · ${ago(x.at)}</small></span><span class="score" data-level="${v >= 75 ? 'good' : v >= 50 ? 'mid' : 'low'}">${x.score}/${x.total}</span></div>` }).join('')}</div>` : empty('No tests yet', 'Your scores appear here after your first practice.', '<button class="primary" data-go="tests">Go to practice</button>')}`;
}
function performance() {
  main.innerHTML = `<h1>${isRevision()?subjectLabel()+' progress':'Progress'}</h1>${stats()}${weekStrip()}${row('id="shareParent"', `<span class="lead">${icon('share')}</span>`, 'Share with a parent', 'Sends this summary on WhatsApp')}<section><h2>By chapter</h2><div class="list">${chaptersList().map(c => { const n = records().filter(x => x.chapter === c.i).length, v = chapterPct(c.i); return `<button class="row-card" data-chapter="${c.i}">${cell(c.i)}<span class="grow"><b>${esc(c.title)}</b><span class="meter gold"><i style="width:${share(c.i)}%"></i></span><small>${chapterSub(c.i)}</small></span>${n ? `<span class="score" data-level="${v >= 75 ? 'good' : v >= 50 ? 'mid' : 'low'}">${v}%</span>` : icon('arrow')}</button>` }).join('')}</div></section>`;
  $('#shareParent').onclick = () => openUrl('https://wa.me/?text=' + encodeURIComponent(parentSummary()));
}
function parentSummary() {
  const a = records(), v = pct(a), done = chaptersList().filter(c => finished(c.i)), d = examDate(), week = [0, 1, 2, 3, 4, 5, 6].filter(k => studyDays().has(daysBack(k))).length;
  return [`${name()}: Class ${grade} ${subjectLabel()} on Lumera 360`, `Studied on ${week} of the last 7 days`, `Chapters finished: ${done.length} of ${CHAPTERS[grade].length}`, a.length ? `Practice: ${plural(a.length, 'test')}, ${v}% correct` : 'Practice: not started yet', d && daysTo(d) >= 0 ? `Days to exam: ${daysTo(d)}` : ''].filter(Boolean).join('\n');
}
function planView() {
  const end = profile.classSubjectAccess?.[SA.key(grade,subject)]?.expiresAt?.toMillis?.();
  main.innerHTML = `<h1>Your access</h1><section class="panel access"><h2>${subjectLabel()} access is active</h2>${end ? `<p>Until ${new Date(end-1).toLocaleDateString('en-IN', { timeZone:'Asia/Kolkata',day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}</section><section class="get"><h2>What you get</h2>${benefits()}</section>${contactButton('')}`;
}

/* ---------- Account ---------- */
function profileView() {
  main.innerHTML = `<h1>Profile</h1><div class="profile"><section class="id-card"><div id="profileAvatar">${avatar()}</div><h2>${esc(name())}</h2><p>${esc(user.email)}</p><p>${admin ? 'Administrator · ' : ''}Class ${grade}</p>
  <div class="actions"><button type="button" id="addPhoto">${profilePhoto ? 'Change photo' : 'Add photo'}</button><button type="button" class="quiet" id="removePhoto" ${profilePhoto ? '' : 'hidden'}>Remove</button></div><input id="photoFile" type="file" accept="image/*" hidden><p id="photoStatus" role="status" class="hint"></p></section>
  <form id="editProfile"><h2>Your details</h2><label>Full name<input id="pname" required maxlength="80" autocomplete="name" value="${esc(name())}"></label>
  <fieldset class="class-radio"><legend>Registered class (approvals stay with the original class)</legend>${grades.map(g => `<label><input type="radio" name="pgrade" value="${g}" ${profile.grade === g ? 'checked' : ''}><span>${g}</span></label>`).join('')}</fieldset>
  <label>Mobile number <small>(optional)</small><input id="pmobile" type="tel" maxlength="16" autocomplete="tel" value="${esc(profile.mobile || '')}"></label><button class="primary" id="saveProfile">Save changes</button><p id="error" class="msg" role="alert"></p></form></div>
  <div class="list">${row('data-go="settings"', `<span class="lead">${icon('settings')}</span>`, 'Settings', '')}</div>`;
  bindPhoto();
  $('#editProfile').onsubmit = async e => {
    e.preventDefault(); const data = { name: $('#pname').value.trim(), mobile: $('#pmobile').value.trim(), grade: $('input[name=pgrade]:checked').value };
    if (!data.name) return message('Enter your name.'); if (!validMobile(data.mobile)) return message('Enter a valid mobile number, or leave it empty.');
    const b = $('#saveProfile'); b.disabled = true;
    try { await saveProfile(data); render(); toast('Profile saved') } catch (err) { b.disabled = false; message('Couldn’t save your profile. Check your connection and try again.') }
  };
}
function settings() {
  main.innerHTML = `<h1>Settings</h1><section><h2>Language</h2><p class="hint">Menus and buttons change. Lessons and questions stay in English.</p>${langToggle()}</section><section><h2>Appearance</h2><p class="hint">Applies to the app and to lessons.</p><div class="themes" role="group" aria-label="Appearance">${[['light', 'Light'], ['dark', 'Dark'], ['system', 'Match device']].map(([t, l]) => `<button type="button" data-theme-choice="${t}" aria-pressed="${theme === t}"><span class="swatch ${t}" aria-hidden="true"><i></i><i></i><i></i></span>${l}</button>`).join('')}</div></section>
  <section><h2>Account</h2><div class="list">${row('data-go="profile"', `<span class="lead">${icon('profile')}</span>`, 'Profile', esc(user.email))}${row('data-go="about"', `<span class="lead">${icon('info')}</span>`, 'About Lumera 360', 'Version ' + UI_VERSION)}</div><button class="quiet danger" id="logout">${icon('logout')}Sign out</button></section>`;
  main.querySelectorAll('[data-theme-choice]').forEach(b => b.onclick = () => { theme = b.dataset.themeChoice; localStorage.theme = theme; setTheme(); settings(); main.querySelector(`[data-theme-choice="${theme}"]`).focus() });
  $('#logout').onclick = () => showDialog('Sign out?', 'Chemistry account progress is synced where available. Mathematics and Physics progress stay on this device.', 'Sign out', logout);
}
function adminView(){return go('subjects',true)}
function about() { main.innerHTML = `<h1>About Lumera 360</h1><section class="panel"><p>Interactive Chemistry lessons, and Mathematics and Physics revision lessons, practice and year-wise question papers for Classes 9 to 12. Mathematics and Physics learning and test history are stored on this device.</p><p>Practice scores are for self-study. They aren’t official exam results.</p><p class="hint">Version ${UI_VERSION}</p></section>` }

/* ---------- Previous Year Questions ---------- */
const pyqEntries = () => PYQ.collect(isPhysics()?window.PHYSICS_PYQ:isMath()?window.MATH_PYQ:window.LUMERA_PYQ,catalog);
function pyqCard(x) {
  const where = x.chapter >= 0 ? CHAPTERS[x.grade][x.chapter]?.title : '';
  return `<article class="pyq-card"><div class="pyq-card-head"><span class="lead pyq-lead" aria-hidden="true">${icon('book')}</span><div class="grow">
    <h3 translate="no">${esc(x.title)}</h3><p class="hint">${where ? `<span translate="no">${esc(where)}</span>` : 'Full paper / mixed chapters'}</p>
    ${x.source ? `<small class="pyq-source" translate="no">${esc(x.source)}</small>` : ''}
  </div></div><div class="pyq-actions">
    ${x.paper ? `<button class="primary" data-pyq-open="paper" data-pyq-id="${esc(x.id)}">${icon('book')}${esc(x.paperLabel||'Question paper')}</button>` : ''}
    ${x.answerKey ? `<button data-pyq-open="answerKey" data-pyq-id="${esc(x.id)}">${icon('check')}${esc(x.keyLabel||'Answer key')}</button>` : ''}
    ${x.questions.length ? `<button data-test="pyq:${esc(x.id)}">${icon('tests')}<span>${x.adapted?'Adapted MCQs':'Practice questions'}</span><span class="pyq-n" translate="no">${x.questions.length}</span></button>` : ''}
    ${x.sourceUrl ? `<button class="quiet" data-pyq-open="sourceUrl" data-pyq-id="${esc(x.id)}">${icon('book')}Exam source</button>` : ''}
  </div></article>`;
}
function pyqGroups(records, showYearPractice=false) {
  const years = [...new Set(records.map(x=>x.year))];
  return years.map(y=>{
    const group=records.filter(x=>x.year===y), n=group.filter(x=>x.adapted).reduce((sum,x)=>sum+x.questions.length,0);
    return `<section class="pyq-year"><div class="head"><h2 translate="no">${y}</h2><small>${plural(group.length, 'resource')}</small></div>${showYearPractice&&n?`<button class="primary pyq-year-practice" data-test="pyq:year:${y}">${icon('tests')}<span>Practice this year (adapted)</span><span class="pyq-n" translate="no">${n}</span></button>`:''}<div class="pyq-grid">${group.map(pyqCard).join('')}</div></section>`;
  }).join('');
}
function pyqView() {
  const entries=pyqEntries(), own=PYQ.filter(entries,grade), years=PYQ.years(entries,grade);
  if(pyqYear&&!years.includes(Number(pyqYear)))pyqYear='';
  if(pyqChapter!==''&&!CHAPTERS[grade][Number(pyqChapter)]&&pyqChapter!=='-1')pyqChapter='';
  const records=PYQ.filter(entries,grade,{year:pyqYear,kind:pyqKind,chapter:pyqChapter});
  main.innerHTML=`<div class="head"><div><h1>Previous Year Questions</h1><p class="hint">Class ${esc(grade)} ${subjectLabel()}</p></div></div>
    <p class="hint">Actual exam-paper links and separately labelled adapted practice MCQs. Use the original paper for exact questions and marks.</p>
    ${grade==='9'?(isRevision()?'<p class="hint">Annual papers available from 2022 to 2026. Older papers may follow a different syllabus.</p>':'<p class="hint">Class 9: 2020 paper not verified; 2021 annual exam cancelled. 2026 source page only.</p>'):''}
    <div class="pyq-filters"><label>Exam year<select id="pyqYear"><option value="">All years</option>${years.map(y=>`<option value="${y}" ${String(y)===pyqYear?'selected':''}>${y}</option>`).join('')}</select></label>
    <label>Chapter<select id="pyqChapter"><option value="">All chapters</option><option value="-1" ${pyqChapter==='-1'?'selected':''}>Full paper / mixed chapters</option>${CHAPTERS[grade].map((c,i)=>`<option value="${i}" ${String(i)===pyqChapter?'selected':''} translate="no">${esc(c.title)}</option>`).join('')}</select></label></div>
    <div class="chips pyq-types" role="group" aria-label="PYQ type">${[['','All'],['paper','Question papers'],['practice','Practice sets']].map(([k,t])=>`<button data-pyq-kind="${k}" aria-pressed="${pyqKind===k}">${t}</button>`).join('')}</div>
    ${statusText()}${records.length ? pyqGroups(records,pyqChapter===''&&pyqKind!=='paper') : (isRevision() || catalogReady || catalogError || own.length) ? empty(own.length?'No PYQs match these filters':'No PYQs published yet',own.length?'Choose another year, chapter or resource type.':'Question papers and practice sets will appear here when your teacher adds them.',own.length?'<button id="pyqReset" class="primary">Clear filters</button>':'') : ''}
  `;
  const update=()=>{ if(!window.Android)window.history.replaceState(route(),''); pyqView() };
  $('#pyqYear').onchange=e=>{pyqYear=e.target.value;update();$('#pyqYear').focus()};
  $('#pyqChapter').onchange=e=>{pyqChapter=e.target.value;update();$('#pyqChapter').focus()};
  main.querySelectorAll('[data-pyq-kind]').forEach(b=>b.onclick=()=>{pyqKind=b.dataset.pyqKind;update();main.querySelector(`[data-pyq-kind="${pyqKind}"]`)?.focus()});
  if($('#pyqReset'))$('#pyqReset').onclick=()=>{pyqKind=pyqYear=pyqChapter='';update();$('#pyqYear').focus()};
}
function openPYQ(id, kind) {
  if(!contentAllowed()||!['paper','answerKey','sourceUrl'].includes(kind))return;
  const item=pyqEntries().find(x=>x.id===id&&x.grade===grade);
  const url=PYQ.link(item?.[kind]);
  if(!url)return showDialog('This file is no longer available','Ask your teacher for an updated link.');
  if(/^https:\/\//i.test(url))return openUrl(url);
  if(window.Android)return showDialog('PDF link needed','Ask your teacher to publish an HTTPS link to open this PDF in the app.');
  window.open(new URL(url,location.href).href,'_blank','noopener,noreferrer');
}

/* ---------- Published content ---------- */
function subscribeContent(seq,ss){
 const valid=()=>seq===accessSeq&&ss===subjectSeq&&contentAllowed();
 const refresh=()=>{if(!valid()||privateLecture)return;if(tab==='search'&&$('#results')){$('#results').innerHTML=searchResults();return}if(['home','videos','tests','chapter','detail','materials','pyq'].includes(tab))render()};
 contentUnsub.push(D.onSnapshot(D.query(D.collection(db,contentPath('publishedContent')),D.where('grade','in',[grade,'all'])),{includeMetadataChanges:true},s=>{if(!valid()||s.metadata.fromCache)return;catalog=s.docs.map(d=>({...d.data(),id:d.id})).filter(x=>C.item(x,CHAPTERS)).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));catalogReady=true;catalogError='';if(mediaItem)mediaItem=catalog.find(x=>x.id===mediaItem.id)||null;refresh()},()=>{if(!valid())return;catalog=[];catalogError='Couldn’t load updates. Check your connection.';catalogReady=false;mediaItem=null;refresh()}));
 contentUnsub.push(D.onSnapshot(D.query(D.collection(db,contentPath('questionBanks')),D.where('grade','==',grade)),{includeMetadataChanges:true},s=>{if(!valid()||s.metadata.fromCache)return;banks=new Map(s.docs.map(d=>[d.id,d.data()]));bankReady=true;bankError='';if(!isRevision()&&practiseNext!==null){const c=practiseNext;practiseNext=null;if(tab==='chapter'&&String(selectedChapter)===c)return startTest(c)}if(['tests','chapter'].includes(tab))render()},()=>{if(!valid())return;banks.clear();bankReady=false;bankError='Couldn’t load the questions. Check your connection.';if(['tests','chapter'].includes(tab))render()}));
}
function poolFor(g,i){let id=g+'_'+i;if(banks.has(id)){let b=banks.get(id);return C.bank(b,CHAPTERS)&&b.enabled?b.questions:[]}return QUESTIONS[g]?.[i]||[]}
const visible = (...types) => catalog.filter(x => types.includes(x.type) && (x.grade === 'all' || x.grade === grade) && !PYQ.liveRecord(x));
const statusText = () => catalogError ? `<p class="msg">${esc(catalogError)}</p>` : !catalogReady ? '<div class="skeleton" role="status"><span class="sr-only">Loading updates</span></div>' : '';
const TYPE = { post: 'Announcement', banner: 'Featured', video: 'Video', material: 'Study material', lesson: 'Chapter notes', test: 'Test' };
function mediaCard(x) {
  const yt = x.type === 'video' && C.youtube(x.url), img = C.https(x.image) || (yt ? 'https://i.ytimg.com/vi/' + yt + '/hqdefault.jpg' : '');
  const art = img || x.type === 'video' ? `<span class="thumb">${img ? `<img loading="lazy" referrerpolicy="no-referrer" src="${esc(img)}" alt="">` : ''}${x.type === 'video' ? `<span class="play">${icon('videos')}</span>` : ''}</span>` : '';
  const where = x.chapter >= 0 && CHAPTERS[x.grade]?.[x.chapter] ? CHAPTERS[x.grade][x.chapter].title : '';
  return `<button class="media" data-kind="${esc(x.type)}" data-content="${esc(x.id)}">${art}<span class="media-text"><small>${TYPE[x.type]}${where ? ' · ' + esc(where) : ''}</small><b>${esc(x.title)}</b><span>${esc(x.body.slice(0, 110))}${x.body.length > 110 ? '…' : ''}</span></span></button>`;
}
function homeFeed() {
  const banners = visible('banner'), posts = visible('post').slice(0, 4), vids = visible('video').slice(0, 2);
  return `<div class="head"><h2>From your teacher</h2>${vids.length ? '<button class="link" data-go="videos">All videos</button>' : ''}</div>${statusText()}${banners.length ? `<div class="banner"><div id="bannerSlide"></div>${banners.length > 1 ? `<div class="banner-nav"><button class="icon-btn" id="bannerPrev" aria-label="Previous">${icon('back')}</button><span id="bannerCount"></span><button class="icon-btn" id="bannerNext" aria-label="Next">${icon('arrow')}</button></div>` : ''}</div>` : ''}${[...posts, ...vids].map(mediaCard).join('')}${catalogReady && !banners.length && !posts.length && !vids.length ? empty('Nothing new right now', 'Announcements and videos will show up here.') : ''}`;
}
function setupBanners() {
  const arr = visible('banner').slice(0, 8), slot = $('#bannerSlide'); if (!slot || !arr.length) return;
  const show = n => { bannerIndex = (bannerIndex + n + arr.length) % arr.length; slot.innerHTML = mediaCard(arr[bannerIndex]); if ($('#bannerCount')) $('#bannerCount').textContent = (bannerIndex + 1) + ' of ' + arr.length }; show(0);
  if ($('#bannerPrev')) $('#bannerPrev').onclick = () => show(-1); if ($('#bannerNext')) $('#bannerNext').onclick = () => show(1);
}
function videosView() { main.innerHTML = `<h1>Videos</h1>${statusText()}<div class="media-grid">${visible('video').map(mediaCard).join('')}</div>${catalogReady && !visible('video').length ? empty('No videos yet', `Video classes for Class ${grade} will show up here. Until then, the lessons have animations to explore.`, '<button class="primary" data-go="library">Browse chapters</button>') : ''}` }
function materialsView() { const arr = visible('material', 'lesson'); main.innerHTML = `<h1>Study materials</h1>${statusText()}<div class="media-grid">${arr.map(mediaCard).join('')}</div>${catalogReady && !arr.length ? empty('No materials yet', 'Notes and worksheets your teacher publishes will show up here.') : ''}` }
function bookmarksView() { const arr = chaptersList().filter(c => isBookmarked(c.i)); main.innerHTML = `<h1>Bookmarks</h1>${arr.length ? `<p class="hint">Saved on this device.</p><div class="cards">${arr.map(c => chapterRow(c)).join('')}</div>` : empty('No bookmarks yet', 'Open a chapter and choose Bookmark to keep it here.', '<button class="primary" data-go="library">Browse chapters</button>')}` }
function classroomView() { main.innerHTML = `<h1>Classroom mode</h1><p class="lede">Pick a lesson to teach on a projector or smart board. Inside the lesson, use Classroom Mode for a clean view, the pen tools to write on it, and F for full screen.</p><div class="cards">${chaptersList().map(c => chapterRow(c, 'data-openlesson')).join('')}</div>` }
function detailView() {
  const x = mediaItem; if (!x || (x.grade !== 'all' && x.grade !== grade)) { main.innerHTML = empty('This item is no longer available', 'It may have been removed or moved to another class.', '<button class="primary" data-go="home">Back to home</button>'); return }
  const url = x.type === 'video' ? 'https://www.youtube.com/watch?v=' + C.youtube(x.url) : C.https(x.url), back = x.type === 'video' ? ['videos', 'Videos'] : x.type === 'lesson' || x.type === 'material' ? ['materials', 'Study materials'] : ['home', 'Home'];
  const img = C.https(x.image) || (x.type === 'video' ? 'https://i.ytimg.com/vi/' + C.youtube(x.url) + '/hqdefault.jpg' : '');
  main.innerHTML = `<button class="back" data-go="${back[0]}">${icon('back')}${back[1]}</button><article class="detail"><h1>${esc(x.title)}</h1><p class="hint">${TYPE[x.type]} · ${x.grade === 'all' ? 'All classes' : 'Class ' + esc(x.grade)}</p>${img ? `<span class="thumb"><img src="${esc(img)}" referrerpolicy="no-referrer" alt=""></span>` : ''}${url ? `<button class="primary" data-external="${esc(url)}">${x.type === 'video' ? 'Watch on YouTube' : 'Open file'}${icon('external')}</button>` : ''}<div class="reading">${esc(x.body)}</div>${x.chapter >= 0 && x.grade === grade ? chapterRow({ ...CHAPTERS[grade][x.chapter], i: x.chapter }) : ''}</article>`;
}
function searchResults() {
  const q = desktopQuery.trim().toLowerCase(); if (!q) return '<p class="hint">Search chapters, videos, notes, PYQs and announcements.</p>';
  const ch = chaptersList().filter(c => (c.title + ' ' + BRANCH[meta(c.i).branch]).toLowerCase().includes(q)), res = visible('post', 'video', 'material', 'lesson', 'banner').filter(c => (c.title + ' ' + c.body).toLowerCase().includes(q));
  const pyqs = PYQ.filter(pyqEntries(),grade,{query:q});
  if (!ch.length && !res.length && !pyqs.length) return empty('Nothing found', `No Class ${grade} chapters or resources match “${esc(desktopQuery.trim())}”.`);
  return (ch.length ? `<section><h2>Chapters</h2><div class="cards">${ch.map(c => chapterRow(c)).join('')}</div></section>` : '') + (res.length ? `<section><h2>Videos, notes and updates</h2><div class="media-grid">${res.map(mediaCard).join('')}</div></section>` : '') + (pyqs.length ? `<section><h2>Previous Year Questions</h2>${pyqGroups(pyqs)}</section>` : '');
}
function searchView() {
  main.innerHTML = `<h1>Search</h1><label class="search-field">${icon('search')}<span class="sr-only">Search</span><input type="search" id="searchPage" placeholder="Search Class ${grade}" value="${esc(desktopQuery)}"></label><div id="results">${searchResults()}</div>`;
  $('#searchPage').oninput = e => { desktopQuery = e.target.value; $('#results').innerHTML = searchResults() };
}
$('#desktopSearch').addEventListener('submit', e => { e.preventDefault(); if (!allowed) return; desktopQuery = $('#globalQuery').value.trim(); if (desktopQuery) { go('search'); $('#globalQuery').value = '' } });

/* ---------- Render ---------- */
const VIEWS = { home, library, labs: labsView, pyq: pyqView, materials: materialsView, bookmarks: bookmarksView, classroom: classroomView, search: searchView, videos: videosView, detail: detailView, chapter: chapterView, mathLesson, tests, quiz: quizView, history, performance, profile: profileView, settings, plan: planView, admin: adminView, about };
function render() {
  if (!contentAllowed()||privateLecture) return;
  if(isRevision() && ['classroom',...(isMath()?['labs']:[])].includes(tab))tab='home';
  if(tab==='mathLesson' && !isRevision())tab='chapter';
  document.body.classList.toggle('math-mode',isRevision()); main.dataset.page = tab; $('#classBtn').querySelector('span').textContent = 'Class ' + grade + (isPhysics()?' · Physics':isMath()?' · Maths':' · Chem'); $('#classBtn').setAttribute('aria-label','Class '+grade+' '+subjectLabel()+'. Change subject'); nav.innerHTML = navHTML();
  document.body.classList.toggle('in-quiz', tab === 'quiz' && !!quiz && !quiz.finished);
  (VIEWS[tab] || home)(); if (tab === 'home') setupBanners();
  if (tab === 'search' && !desktopQuery) $('#searchPage').focus();
  document.title = (tab === 'home' ? '' : ((tab === 'quiz' ? quiz?.label : main.querySelector('h1')?.textContent) || '') + ' | ') + 'Lumera 360';
}
main.addEventListener('error', e => { if (e.target instanceof HTMLImageElement && e.target.closest('.thumb')) e.target.remove() }, true);
nav.onclick = e => { if (e.target.closest('[data-more]')) return openDrawer(); const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab) };
main.onclick = e => {
  const b = e.target.closest('[data-physics-lab],[data-subject],[data-go],[data-chapter],[data-test],[data-answer],[data-content],[data-openlesson],[data-external],[data-pyq-open]'); if (!b || !contentAllowed()) return;
  if(b.dataset.physicsLab && isPhysics()){window.LumeraPhysicsLab?.choose(b.dataset.physicsLab);go('labs')}
  else if (b.dataset.subject) switchSubject(b.dataset.subject);
  else if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.chapter !== undefined) { selectedChapter = Number(b.dataset.chapter); go('chapter') }
  else if (b.dataset.openlesson !== undefined) openLesson(Number(b.dataset.openlesson));
  else if (b.dataset.content) { mediaItem = catalog.find(x => x.id === b.dataset.content); if (mediaItem && (mediaItem.grade === 'all' || mediaItem.grade === grade)) go('detail') }
  else if (b.dataset.pyqOpen) openPYQ(b.dataset.pyqId, b.dataset.pyqOpen);
  else if (b.dataset.external) { const url = C.https(b.dataset.external); if (url) openUrl(url) }
  else if (b.dataset.test !== undefined) startTest(b.dataset.test);
  else if (b.dataset.answer !== undefined) answer(Number(b.dataset.answer));
};

/* ---------- Profile photo ---------- */
function refreshPhoto(){if(!allowed)return;$('#avatar').innerHTML=avatarContent();if($('#profileAvatar'))$('#profileAvatar').innerHTML=avatar();if($('#addPhoto'))$('#addPhoto').textContent=profilePhoto?'Change photo':'Add photo';if($('#removePhoto'))$('#removePhoto').hidden=!profilePhoto}
const photoMsg=t=>{if($('#photoStatus'))$('#photoStatus').textContent=t};
async function loadPhoto(seq,uid){let rev=photoRevision;try{let snap=await D.getDocFromServer(D.doc(db,'users',uid,'private','photo'));if(seq!==accessSeq||rev!==photoRevision||!allowed||user?.uid!==uid)return;let data=snap.data()?.jpeg;profilePhoto=photoOK(data)?data:'';refreshPhoto()}catch(e){if(seq===accessSeq&&rev===photoRevision&&allowed)photoMsg('Couldn’t load your photo.')}}
const photoActive=req=>!!req&&req.uid===user?.uid&&req.seq===accessSeq&&allowed&&online;
function showCrop(src,req){if(!photoActive(req))return;let d=$('#photoDialog'),img=new Image();photoMsg('Preparing preview…');img.onload=()=>{if(!photoActive(req))return;let c=$('#cropCanvas'),ctx=c.getContext('2d'),z=$('#cropZoom'),x=$('#cropX'),y=$('#cropY');z.value=1;x.value=50;y.value=50;const draw=()=>{const side=Math.min(img.width,img.height)/Number(z.value);const left=(img.width-side)*Number(x.value)/100,top=(img.height-side)*Number(y.value)/100;ctx.fillStyle='#fff';ctx.fillRect(0,0,256,256);ctx.drawImage(img,left,top,side,side,0,0,256,256)};for(let el of [z,x,y])el.oninput=draw;draw();$('#cropStatus').textContent='Adjust zoom and position, then save.';$('#cropSave').disabled=false;$('#cropCancel').disabled=false;$('#cropCancel').onclick=()=>d.close();$('#cropSave').onclick=async()=>{if(!photoActive(req)||photoBusy)return;let data=c.toDataURL('image/jpeg',.78);if(!photoOK(data)){data=c.toDataURL('image/jpeg',.58);if(!photoOK(data)){$('#cropStatus').textContent='Photo is too large. Try another image.';return}}photoBusy=true;photoRevision++;$('#cropSave').disabled=true;$('#cropCancel').disabled=true;$('#cropStatus').textContent='Saving…';d.classList.add('saving');const rev=photoRevision;let slow=setTimeout(()=>{if(photoBusy&&rev===photoRevision)$('#cropStatus').textContent='Still saving. Check your internet connection.'},8000);try{await D.setDoc(D.doc(db,'users',req.uid,'private','photo'),{jpeg:data});if(!photoActive(req)||rev!==photoRevision)return;profilePhoto=data;refreshPhoto();d.close();photoMsg('Profile photo saved.')}catch(e){if(photoActive(req)&&rev===photoRevision)$('#cropStatus').textContent='Couldn’t save the photo. Check your connection and try again.'}finally{clearTimeout(slow);if(rev===photoRevision){photoBusy=false;d.classList.remove('saving');$('#cropSave').disabled=false;$('#cropCancel').disabled=false}}};d.oncancel=e=>{if(photoBusy)e.preventDefault()};d.onclose=()=>{img.onload=null;ctx.clearRect(0,0,256,256);d.classList.remove('saving');if(!photoBusy&&photoActive(req)&&$('#photoStatus')?.textContent==='Preparing preview…')photoMsg('')};if(!d.open)d.showModal()};img.onerror=()=>photoMsg('Unable to decode this photo.');img.src=src}
window.profilePhotoResult=(data,error)=>{let req=photoRequest;photoRequest=null;if(!photoActive(req))return;if(error)return photoMsg(error);if(data&&typeof data==='string'&&data.length<=1800000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data))showCrop(data,req);else photoMsg(data?'Unable to read photo.':'Photo selection cancelled.')};
function bindPhoto(){let file=$('#photoFile');$('#addPhoto').onclick=()=>{if(photoBusy||photoRequest)return;photoRequest={uid:user.uid,seq:accessSeq};photoMsg('Opening gallery…');if(window.Android?.choosePhoto)Android.choosePhoto();else file.click()};file.oncancel=()=>{photoRequest=null;photoMsg('Photo selection cancelled.')};file.onchange=async()=>{let f=file.files?.[0],req=photoRequest;photoRequest=null;if(!f||!photoActive(req))return;try{if(f.size>25000000)throw Error('Choose an image below 25 MB.');let b=await decodePhoto(f),c=document.createElement('canvas'),scale=Math.min(1,768/Math.max(b.width,b.height));c.width=Math.max(1,Math.round(b.width*scale));c.height=Math.max(1,Math.round(b.height*scale));let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(b,0,0,c.width,c.height);b.close?.();if(photoActive(req))showCrop(c.toDataURL('image/jpeg',.85),req)}catch(e){photoMsg(e.message||'Unable to open photo.')}finally{file.value=''}};$('#removePhoto').onclick=()=>showDialog('Remove profile photo?','Your initials will be shown instead.','Remove photo',async()=>{let uid=user.uid,rev=++photoRevision;try{await D.deleteDoc(D.doc(db,'users',uid,'private','photo'));if(user?.uid===uid&&allowed&&rev===photoRevision){profilePhoto='';refreshPhoto();photoMsg('Photo removed.')}}catch(e){photoMsg('Could not remove photo.')}})}
async function decodePhoto(f){if(typeof createImageBitmap==='function'){try{return await createImageBitmap(f)}catch(e){}}return new Promise((resolve,reject)=>{let url=URL.createObjectURL(f),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Choose a supported photo, such as JPEG or PNG.'))};img.src=url})}

async function init() {
  if (initializing) return;
  if (window.Android?.online ? !Android.online() : !navigator.onLine) { online = false; return offline() }
  initializing = true;
  try {
    const base = 'https://www.gstatic.com/firebasejs/11.10.0/firebase-';
    [F, A, D] = await Promise.all([import(base + 'app.js'), import(base + 'auth.js'), import(base + 'firestore.js')]);
    const app = F.getApps().length ? F.getApp() : F.initializeApp(cfg); auth = A.getAuth(app); db = D.getFirestore(app); A.onAuthStateChanged(auth, gate);
  } catch (e) {
    main.innerHTML = gatePage('<h2>Can’t connect</h2><p>Lumera 360 couldn’t reach the server. Check your internet connection, then try again.</p><button class="primary wide" id="initRetry">Try again</button>'); $('#initRetry').onclick = () => { main.innerHTML = loading('Connecting…'); init() };
  } finally { initializing = false }
}
init();
