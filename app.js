/* ===== Inline script 1 of 3 (original order) — OCR CDN fallback ===== */
/* OCR library is bundled with the app (assets/ocr/) so screenshot checking works even when a CDN is unreachable. If the local copy ever fails to load, fall back to the CDN build. */
if(typeof Tesseract==="undefined"){var _ts=document.createElement("script");_ts.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.0.5/dist/tesseract.min.js";document.head.appendChild(_ts);}

/* ===== Inline script 2 of 3 (original order) — Theme (saved preference) ===== */

"use strict";
/* ============ Theme (saved preference) ============ */
var themeBtn=document.getElementById('themeBtn');
var themeLabel=document.getElementById('themeLabel');
function currentDark(){var d=document.documentElement.getAttribute('data-theme');return d?d==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;}
function syncThemeBtn(){var dark=currentDark();themeLabel.textContent=dark?'Light':'Dark';themeBtn.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');}
function themePref(){try{var s=localStorage.getItem('scamlens_theme');return (s==='light'||s==='dark'||s==='system')?s:'system';}catch(e){return 'system';}}
function setTheme(mode){if(mode!=='light'&&mode!=='dark')mode='system';try{localStorage.setItem('scamlens_theme',mode);}catch(e){}if(mode==='system'){document.documentElement.removeAttribute('data-theme');}else{document.documentElement.setAttribute('data-theme',mode);}syncThemeBtn();syncAppearanceSeg();}
function syncAppearanceSeg(){document.querySelectorAll('[data-theme-choice]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-theme-choice')===themePref()?'true':'false');});}
(function initTheme(){var saved=themePref();if(saved==='light'||saved==='dark'){document.documentElement.setAttribute('data-theme',saved);}syncThemeBtn();syncAppearanceSeg();
  if(window.matchMedia){var mq=window.matchMedia('(prefers-color-scheme: dark)');var onChange=function(){if(themePref()==='system')syncThemeBtn();};if(mq.addEventListener)mq.addEventListener('change',onChange);else if(mq.addListener)mq.addListener(onChange);}})();
themeBtn.addEventListener('click',function(){setTheme(currentDark()?'light':'dark');toast(currentDark()?'Dark theme on':'Light theme on');});

/* ============ Helpers ============ */
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show');},2600);}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isMobile(){return window.matchMedia('(max-width: 767px)').matches;}

/* ============ Views (sidebar nav) ============ */
var VIEWS={scanner:'view-scanner',history:'view-history',reports:'view-reports',guides:'view-guides',settings:'view-settings'};
var currentView='scanner';
function showView(name){
  var changed=name!==currentView;
  currentView=name;
  Object.keys(VIEWS).forEach(function(k){document.getElementById(VIEWS[k]).classList.toggle('active',k===name);});
  document.querySelectorAll('[data-nav]').forEach(function(b){b.setAttribute('aria-current',b.getAttribute('data-nav')===name?'page':'false');});
  if(name!=='scanner')closeSheet();
  if(changed)window.scrollTo({top:0,behavior:'smooth'});
  if(name==='history')renderHistory();
  if(name==='settings'&&typeof syncSettings==='function')syncSettings();
  renderStats();
}
document.querySelectorAll('[data-nav]').forEach(function(b){b.addEventListener('click',function(){
  var v=b.getAttribute('data-nav');
  showView(v);
  var goto=b.getAttribute('data-tab-goto');
  if(goto)activateTab(goto);
  if(v==='scanner')document.getElementById('scannerCard').scrollIntoView({behavior:'smooth',block:'start'});
});});

/* ============ Tabs ============ */
var tabs=document.querySelectorAll('.tab');
var TAB_ORDER=['message','link','job','payment','screenshot'];
function activeTab(){var t=document.querySelector('.tab[aria-selected="true"]');return t?t.getAttribute('data-tab'):'message';}
function activateTab(name){
  tabs.forEach(function(x){x.setAttribute('aria-selected',x.getAttribute('data-tab')===name?'true':'false');});
  document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('active',p.id==='panel-'+name);});
  document.querySelectorAll('[data-quick]').forEach(function(q){q.setAttribute('aria-pressed',q.getAttribute('data-quick')===name?'true':'false');});
  showView('scanner');
}
tabs.forEach(function(b){b.addEventListener('click',function(){activateTab(b.getAttribute('data-tab'));});});
document.querySelectorAll('[data-quick]').forEach(function(b){b.addEventListener('click',function(){
  activateTab(b.getAttribute('data-quick'));
  document.getElementById('scannerCard').scrollIntoView({behavior:'smooth',block:'start'});
  var map={message:'msgText',link:'linkUrl',job:'jobText',payment:'payText',screenshot:'shotText'};
  var el=document.getElementById(map[b.getAttribute('data-quick')]);
  if(el)setTimeout(function(){el.focus({preventScroll:true});},350);
});});
function senderOf(name){var el=document.querySelector('input[name="'+name+'"]:checked');return el?el.value:'unknown';}

/* ============ Result sheet (mobile full-screen) ============ */
var resultEl=document.getElementById('result');
function openSheet(){if(isMobile())resultEl.classList.add('as-sheet');}
function closeSheet(){resultEl.classList.remove('as-sheet');resultEl.classList.remove('open');resultEl.style.display='none';}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&resultEl.classList.contains('as-sheet'))closeSheet();});

/* ============ Examples ============ */
var EXAMPLES={
 message:{text:"URGENT! Dear customer, your SBI bank account will be blocked today. Verify your KYC now within 2 hours or your account will be suspended. Share your OTP and click http://bit.ly/sbi-kyc-update to continue. — Customer Care",sender:'msgSender'},
 link:{url:"http://sbi-bank-secure-login.xyz/verify?acc=1",display:"www.sbi.co.in",context:"Dear customer, your account will be blocked today. Login now to verify."},
 job:{text:"Work from home job! Earn ₹5000/day, no interview needed. Just like videos on Telegram. To start, pay registration fee ₹499 and pay for kit ₹1,499. Hurry, last chance — join today and double your money in one week!",sender:'jobSender'},
 payment:{text:"Congratulations! You have won ₹50,000 in our lucky draw. To release your prize, first pay ₹999 processing fee and scan the QR code to receive money. Send payment to the UPI ID below and share your OTP to confirm.",upi:"winnerprize@okhdfcbank",sender:'paySender'},
 screenshot:{text:"URGENT! Dear customer, your SBI bank account will be blocked today. Verify your KYC now within 2 hours or your account will be suspended. Share your OTP and click http://bit.ly/sbi-kyc-update to continue. — Customer Care"}
};
function loadExample(k){
  var e=EXAMPLES[k];if(!e)return;
  if(k==='message'){document.getElementById('msgText').value=e.text;}
  if(k==='screenshot'){document.getElementById('shotText').value=e.text;}
  if(k==='link'){document.getElementById('linkUrl').value=e.url;document.getElementById('linkDisplay').value=e.display;document.getElementById('linkContext').value=e.context;}
  if(k==='job'){document.getElementById('jobText').value=e.text;}
  if(k==='payment'){document.getElementById('payText').value=e.text;document.getElementById('payUpi').value=e.upi;}
  toast('Example loaded — now press the Check button');
}
document.querySelectorAll('[data-example]').forEach(function(b){b.addEventListener('click',function(){loadExample(b.getAttribute('data-example'));});});
document.querySelectorAll('[data-clear]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.getAttribute('data-clear')).value='';toast('Cleared');});});
document.querySelectorAll('[data-clear-multi]').forEach(function(b){b.addEventListener('click',function(){b.getAttribute('data-clear-multi').split(',').forEach(function(id){document.getElementById(id).value='';});toast('Cleared');});});

/* ============ Hero quick analyze ============ */
document.getElementById('heroAnalyze').addEventListener('click',function(){
  var v=document.getElementById('heroInput').value.trim();
  if(!v){showError('Nothing to check yet.','Paste a message or a link above — or open a checker below and tap “Example — try it” to see how it works.','message');return;}
  var looksUrl=/https?:\/\/|www\.|\.(com|in|net|org|xyz|click|top|site|online|info|io|co)(\/|$|\?)/i.test(v);
  if(looksUrl){activateTab('link');document.getElementById('linkUrl').value=v;doCheck('link');}
  else{activateTab('message');document.getElementById('msgText').value=v;doCheck('message');}
});
document.getElementById('heroInput').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();document.getElementById('heroAnalyze').click();}});

/* ============ Protect-me bar ============ */
document.getElementById('protectBtn').addEventListener('click',function(){
  var todo=document.querySelector('#result .todo');
  if(resultEl.classList.contains('open')&&todo){todo.scrollIntoView({behavior:'smooth',block:'start'});return;}
  showView('guides');
  toast('Safety steps — do not pay, do not share codes');
});
document.getElementById('newCheckBtn').addEventListener('click',function(){
  closeSheet();showView('scanner');
  document.getElementById('heroInput').focus();
  window.scrollTo({top:0,behavior:'smooth'});
});

/* ============ Help dialog ============ */
var helpDialog=document.getElementById('helpDialog');
document.getElementById('helpBtn').addEventListener('click',function(){if(helpDialog.showModal)helpDialog.showModal();});
document.getElementById('helpCloseBtn').addEventListener('click',function(){helpDialog.close();});

/* ============ Keyboard shortcuts ============ */
document.addEventListener('keydown',function(e){
  var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'');
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();doCheck(activeTab());return;}
  if(e.altKey&&/^[1-5]$/.test(e.key)){e.preventDefault();activateTab(TAB_ORDER[Number(e.key)-1]);return;}
  if(e.altKey&&(e.key==='e'||e.key==='E')){e.preventDefault();loadExample(activeTab());return;}
  if(e.altKey&&(e.key==='t'||e.key==='T')){e.preventDefault();setTheme(currentDark()?'light':'dark');return;}
  if(!typing&&e.key==='?'){e.preventDefault();if(helpDialog.showModal)helpDialog.showModal();}
});


/* ===== Inline script 3 of 3 (original order) — Rule engine + app logic ===== */

"use strict";
/* ============ Rule engine (unchanged from v1 — real rules only, no fake lookups) ============ */
function R(id,title,sev,why,patterns){return{id:id,title:title,sev:sev,why:why,patterns:patterns};}
var RULES=[
 R('urgency','Urgency and pressure',2,'Scammers rush you so you act before you can think or verify. A real bank or company gives you time and never threatens instant blocking by message.',[/act now/i,/urgent/i,/immediately/i,/within \d+\s*(hours?|hrs?|minutes?|mins?)/i,/last chance/i,/account will be (blocked|suspended|closed|deactivated)/i,/blocked today/i,/will be suspended/i,/hurry/i,/expires? (today|soon|in \d+)/i,/limited time/i,/aapka account band ho jayega/i,/account band ho jayega/i,/turant (karo|karein|karen)/i,/abhi (karo|verify karo)/i,/aaj hi band/i]),
 R('otp','Asks for your OTP',3,'No bank, company or officer ever asks for your OTP. Anyone who asks for it is trying to take money from your account — this alone is enough to stop.',[/share (your |the )?otp/i,/send (your |the )?otp/i,/enter (your |the )?otp/i,/tell (me |us )?(your )?otp/i,/otp (batao|bataiye|bhej)/i,/share (the |your )?verification code/i,/one[- ]time password.*(share|send|enter)/i]),
 R('advance','Asks you to pay first to get money, a prize or a job',3,'“Pay a fee to release your reward / prize / parcel / job” is advance-fee fraud. Real prizes and real jobs never ask you to pay first.',[/pay (first|in advance|a fee|the fee|processing fee|registration fee)/i,/(pay|send|transfer)[^.]{0,50}to (release|claim|unlock|receive) (your )?(reward|prize|money|refund|parcel|job)/i,/processing fee/i,/pay [₹rs. ]*\d+[^.]{0,40}(to claim|to release|to unlock|to start)/i,/advance payment/i,/security deposit[^.]{0,30}(job|work)/i]),
 R('prize','Prize / lottery win claim',2,'Unexpected “you have won” messages are one of the oldest scam formats. If you never entered a draw, there is no prize — the message is the trap.',[/you (have )?won/i,/you've won/i,/congratulations[^.]{0,40}(won|winner|prize|lottery)/i,/lottery/i,/lucky draw/i,/won [₹rs. ]*[\d,]+/i,/prize of [₹rs. ]*[\d,]+/i,/aapne inaam jeeta/i,/inaam jeeta hai/i,/aap (jeet|jeete) (gaye|ho)/i]),
 R('impersonation','Impersonation — claims to be a bank, police or official body',2,'Scammers pretend to be your bank, the police, income tax or “customer care” so you obey without questioning. Real officials do not settle matters over random messages.',[/customer care/i,/(bank|police|income tax|rbi|customs|cbi|trai|court|cyber cell)[^.]{0,35}(department|officer|notice|calling|team|helpline)/i,/from (the )?bank/i,/bank (officer|manager) (calling|here)/i,/income tax (department|notice|refund)/i,/police (notice|case|complaint) (against|for) you/i,/customer care number/i]),
 R('jobscam','Suspicious job pattern',3,'Fake jobs promise very high daily pay with no interview, then collect “registration”, “kit” or “training” fees and disappear.',[/work from home[^.]{0,60}earn/i,/earn [₹rs. ]*[\d,]+\s*\/?\s*(per )?day/i,/earn [₹rs. ]*[\d,]+\/day/i,/no interview/i,/pay for (the )?(kit|training|uniform|id card)/i,/registration fee/i,/telegram[^.]{0,30}(job|work|earn)/i,/(like|watch) videos[^.]{0,30}(earn|₹|money)/i,/part[- ]time[^.]{0,40}earn [₹rs. ]*[\d,]+/i]),
 R('investment','Investment promise — guaranteed or doubled returns',3,'No real investment can guarantee returns or double your money quickly. Promises like this are how investment scams collect deposits that never come back.',[/double your money/i,/guaranteed (returns?|profit|income)/i,/100% profit/i,/risk[- ]free (returns?|profit|investment)/i,/multiply your money/i,/daily profit of/i,/paisa double/i,/money double/i,/sure shot profit/i]),
 R('credentials','Asks for password, PIN, CVV or card details',3,'Your bank password, ATM PIN, CVV and full card number are never asked for by any genuine company — on call, message or website. Sharing them gives full access to your money.',[/(share|send|enter|tell|give)[^.]{0,25}(password|pin|cvv|card number)/i,/\bcvv\b/i,/atm pin/i,/bank password/i,/card (number|details)[^.]{0,20}(enter|share|send)/i,/enter your pin/i]),
 R('upi','UPI / payment request to a stranger',2,'A payment or “collect request” from someone you do not know should never be approved. Approving a collect request sends money out — it does not bring money in.',[/(pay|send|transfer)[^.]{0,40}@(ybl|paytm|okaxis|okhdfcbank|okicici|oksbi|upi|apl|axl)/i,/upi id/i,/collect request/i,/approve the (payment|request|collect)/i,/payment request from/i]),
 R('qr','QR-code payment trick',3,'Scanning a QR code and entering your PIN only ever pays money out. Anyone saying “scan this QR to receive money or a refund” is lying — receiving money never needs a QR scan or a PIN.',[/scan (the |this )?qr/i,/qr code[^.]{0,40}(receive|refund|prize|payment)/i,/(receive|get) (money|refund)[^.]{0,30}qr/i,/pay via qr/i,/scan to receive/i]),
 R('kyc','Fake KYC / account-verification pressure',2,'“Update your KYC by clicking this link or your account stops” is a standard bank scam. Banks ask you to visit a branch or their official app — not a link in a message.',[/kyc/i,/verify your (account|identity|details) (now|today|immediately)/i,/update your (kyc|details) (now|today)/i,/pan card[^.]{0,30}(blocked|suspend)/i])
];
var SHORTENERS=['bit.ly','tinyurl.com','t.co','goo.gl','rb.gy','shorturl.at','tiny.cc','is.gd','cutt.ly','rebrand.ly','s.id','ow.ly','buff.ly'];
var BRANDS={sbi:['sbi.co.in','onlinesbi.sbi'],hdfc:['hdfcbank.com'],icici:['icicibank.com'],paytm:['paytm.com'],amazon:['amazon.in','amazon.com'],flipkart:['flipkart.com'],axis:['axisbank.com'],kotak:['kotak.com'],pnb:['pnbindia.in'],phonepe:['phonepe.com'],gpay:['google.com'],irctc:['irctc.co.in'],aadhaar:['uidai.gov.in'],incometax:['incometax.gov.in']};

function extractUrls(text){var m=String(text||'').match(/https?:\/\/[^\s"'<>]+|www\.[^\s"'<>]+|\b[a-z0-9-]+\.(com|in|net|org|xyz|top|click|site|online|info|co|io|live|buzz|shop|store|vip|fun|icu|rest|gq|tk|ml|cf)\b[^\s"'<>]*/gi);return m||[];}
function hostOf(u){try{var x=u;if(!/^https?:\/\//i.test(x))x='http://'+x;return new URL(x).hostname.toLowerCase();}catch(e){return'';}}
function checkUrl(url,indicators){
  if(!url)return;
  var raw=url.trim(); if(!raw)return;
  var host=hostOf(raw);
  /* Chakra edition fix: strip a leading "www." before brand checks, so a
     real address like www.amazon.in is recognised as amazon.in and is not
     flagged as a lookalike. Before this fix the Amazon order-tracking link
     in the evaluation set was wrongly flagged. */
  if(host.indexOf('www.')===0)host=host.slice(4);
  function add(id,title,sev,why,match){if(!indicators.some(function(i){return i.id===id;}))indicators.push({id:id,title:title,sev:sev,why:why,match:match});}
  if(/^http:\/\//i.test(raw))add('nonhttps','Link is not secure (http, not https)',2,'The link uses plain http, so anything you type on that page — passwords, OTPs, card details — can be read by others. Genuine bank and payment pages always use https.',raw);
  if(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)||/https?:\/\/\d{1,3}\./.test(raw))add('ipurl','Link uses a raw IP address instead of a name',3,'Real companies use their name as the web address, never a string of numbers like 192.168.x.x. IP-address links are used to hide who really owns the page.',host||raw);
  SHORTENERS.forEach(function(s){if(host===s||host.endsWith('.'+s))add('shortener','Shortened link hides the real destination',2,'Short links like bit.ly hide where you will actually land, so you cannot judge the site before opening it. Scammers use them for exactly that reason.',host);});
  Object.keys(BRANDS).forEach(function(b){
    if(host.indexOf(b)>-1&&BRANDS[b].indexOf(host)===-1)add('lookalike','Lookalike domain using a real brand name',3,'This address contains the name “'+b+'” but is not that company’s real address ('+BRANDS[b].join(', ')+'). Fake sites copy brand names — often with extra words, hyphens or a different ending — to look genuine.',host);
  });
  if(/(sbi-bank|hdfc-bank|icici-bank|bank-login|secure-login|verify-account|account-verify|kyc-update|login-secure)/i.test(host))add('lookalike2','Domain built to look like a bank login page',3,'Words like “bank-login”, “secure-login” or “kyc-update” inside the address itself are a strong sign of a copycat page made to steal login details.',host);
  if(host&&!/^(www\.)?[a-z0-9-]+\.(com|in|net|org|co\.in|gov\.in|ac\.in)$/.test(host)&&!indicators.some(function(i){return i.id==='lookalike'||i.id==='ipurl';}))add('oddhost','Unusual web address',1,'This address has an unusual ending or structure compared with normal company websites. That alone is not proof of a scam, but it is a reason to be careful.',host);
}

function loadReports(){try{return JSON.parse(localStorage.getItem('scamlens_reports')||'[]');}catch(e){return[];}}
/* History must only ever hold real checks — never SQL or code-like text.
   Anything that looks like SQL/code is refused on save and cleaned out on load. */
function isCodeLike(t){
  var s=String(t||'').trim();
  if(!s)return false;
  if(/^\s*(select|insert\s+into|update\s+\S+\s+set|delete\s+from|create\s+(table|policy|index)|drop\s+table|alter\s+table|grant\s+|revoke\s+|with\s+\S+\s+as\s*\()/i.test(s))return true;
  var sqlHits=(s.match(/\b(create\s+table|insert\s+into|primary\s+key|foreign\s+key|references\s+\w+\s*\(|enable\s+row\s+level\s+security|create\s+policy|not\s+null|default\s+now\s*\(\)|timestamptz|on\s+conflict)\b/gi)||[]).length;
  if(sqlHits>=2)return true;
  if(/(<\/?(script|style|html|head|body|div|span)\b|function\s+\w*\s*\([^)]*\)\s*\{|=>\s*\{|console\.(log|error)\s*\(|(^|\n)\s*(var|let|const)\s+\w+\s*=|document\.(getElementById|querySelector)|window\.addEventListener)/.test(s))return true;
  var lines=s.split('\n');
  var codeLines=lines.filter(function(l){return /[{};]\s*$/.test(l.trim())||/^\s*(if|for|while|return|else)\b/.test(l);}).length;
  if(lines.length>=3&&codeLines/lines.length>0.6)return true;
  return false;
}
function loadHistory(){
  var raw;try{raw=JSON.parse(localStorage.getItem('scamlens_history')||'[]');}catch(e){return[];}
  if(!Array.isArray(raw))return[];
  var clean=raw.filter(function(h){return h&&!isCodeLike(h.snippet)&&!isCodeLike(h.title);});
  if(clean.length!==raw.length){try{localStorage.setItem('scamlens_history',JSON.stringify(clean.slice(0,60)));}catch(e){}}
  return clean;
}
function saveHistory(h){
  var clean=(h||[]).filter(function(x){return x&&!isCodeLike(x.snippet)&&!isCodeLike(x.title);});
  try{localStorage.setItem('scamlens_history',JSON.stringify(clean.slice(0,60)));}catch(e){}
}

function runCheck(tab,text,urls,sender,displayText){
  var indicators=[];
  var clean=String(text||'');
  RULES.forEach(function(r){
    for(var i=0;i<r.patterns.length;i++){var m=clean.match(r.patterns[i]);if(m){indicators.push({id:r.id,title:r.title,sev:r.sev,why:r.why,match:m[0]});break;}}
  });
  (urls||[]).forEach(function(u){checkUrl(u,indicators);});
  if(displayText){var du=extractUrls(displayText)[0];var au=(urls||[])[0];
    if(du&&au&&hostOf(du)&&hostOf(au)&&hostOf(du)!==hostOf(au)){
      indicators.push({id:'mismatch',title:'Link text does not match the real link',sev:3,why:'The message shows one address (“'+hostOf(du)+'”) but the link actually goes to a different one (“'+hostOf(au)+'”). Hiding the real destination like this is a deliberate deception trick.',match:hostOf(du)+' → '+hostOf(au)});
    }}
  if(sender==='unknown'&&indicators.length>0){
    indicators.push({id:'unknownsender',title:'Sender is unknown to you',sev:1,why:'This came from a number or sender you do not know. Scam messages almost always come from unknown numbers — a known name in the message does not prove who sent it.',match:'Unknown sender'});
  }
  if(sender==='unknown'&&/(bank|police|customer care|income tax|job|prize|won)/i.test(clean)&&!indicators.some(function(x){return x.id==='impersonation';})){
    indicators.push({id:'impersonation2',title:'Claims authority but comes from an unknown sender',sev:2,why:'The message claims to be from a bank, official body, employer or prize company, yet it arrived from a sender you do not know. Genuine organisations contact you through their official channels.',match:'Authority claim + unknown sender'});
  }
  var reports=loadReports(),matchedReport=null;
  var norm=clean.toLowerCase();
  reports.forEach(function(rp){if(rp.pattern&&norm.indexOf(rp.pattern.toLowerCase())>-1)matchedReport=rp;});
  var score=indicators.reduce(function(s,i){return s+i.sev;},0);
  var highCount=indicators.filter(function(i){return i.sev===3;}).length;
  var ids={};indicators.forEach(function(i){ids[i.id]=true;});
  var risk=score>=6||highCount>=2?'High':(score>=3?'Medium':'Low');
  var label;
  if(clean.trim().length<10&&(urls||[]).length===0)label='Unable to verify';
  else if(matchedReport)label='Known reported';
  else if((ids.otp&&(ids.advance||ids.qr))||(ids.credentials&&ids.urgency)||highCount>=3||score>=10)label='Matches known scam patterns';
  else if(indicators.length>0)label='Suspicious';
  else if(clean.trim().length<25&&(urls||[]).length===0)label='Unable to verify';
  else label='No risk detected';
  if(label==='Matches known scam patterns'||label==='Known reported')risk='High';
  return{indicators:indicators,score:score,risk:risk,label:label,matchedReport:matchedReport};
}

function todoHTML(){
 return '<div class="todo"><h3>What to do now</h3><ul>'
 +'<li><b>Do not pay</b> anything and do not approve any UPI collect request.</li>'
 +'<li><b>Do not share</b> your OTP, PIN, password or CVV with anyone — for any reason.</li>'
 +'<li><b>Do not open</b> unknown links and do not scan QR codes sent by strangers.</li>'
 +'<li><b>Verify independently:</b> go to the official company website or call the number on your bank card or a number you already know — <b>never</b> the number given inside the suspicious message.</li>'
 +'<li>If money has already gone, act within the hour — speed decides whether the bank can stop it.</li></ul>'
 +'<div class="report-links">'
 +'<a href="https://cybercrime.gov.in" target="_blank" rel="noopener"><b>Report it →</b> National Cyber Crime Reporting Portal — cybercrime.gov.in</a>'
 +'<a href="tel:1930"><b>Call 1930 →</b> National helpline for financial fraud (call immediately if you lost money)</a>'
 +'<a href="https://www.rbi.org.in/commonman/english/scripts/banklist.aspx" target="_blank" rel="noopener"><b>Your bank →</b> Find your bank’s official contact details via the RBI bank list — use the number on your card where possible</a>'
 +'</div></div>';
}

/* ============ States: empty / processing / success / error ============ */
function showSkeleton(){
  resultEl.style.display='';
  resultEl.classList.add('open');
  resultEl.innerHTML='<div class="result-card" role="status" aria-label="Checking — please wait"><div class="progress-note"><span class="spin" aria-hidden="true"></span>Checking patterns — reading your text, checking links, matching known scam signs…</div><div class="skel skel-line med"></div><div class="skel skel-line short"></div><div class="skel skel-line"></div><div class="skel skel-line short"></div></div>';
  openSheet();
  if(!isMobile())resultEl.scrollIntoView({behavior:'smooth',block:'start'});
}
function showError(title,body,tab){
  resultEl.style.display='';
  resultEl.classList.add('open');
  resultEl.innerHTML='<div class="error-card" role="alert"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="row">'
    +(tab&&EXAMPLES[tab]?'<button class="btn small" id="errExampleBtn" type="button">Load the example instead</button>':'')
    +'<button class="btn secondary small" id="errGuideBtn" type="button">See safety guides</button></div></div>';
  openSheet();
  if(!isMobile())resultEl.scrollIntoView({behavior:'smooth',block:'start'});
  var eb=document.getElementById('errExampleBtn');
  if(eb)eb.addEventListener('click',function(){activateTab(tab);loadExample(tab);closeSheet();});
  document.getElementById('errGuideBtn').addEventListener('click',function(){closeSheet();showView('guides');});
}

function showResult(tab,res,snippet){
  var el=resultEl;
  var meterCls=res.risk==='High'?'on-high':(res.risk==='Medium'?'on-med':'on-low');
  var filled=res.risk==='High'?5:(res.risk==='Medium'?3:1);
  var meter='';for(var i=0;i<5;i++)meter+='<i class="'+(i<filled?meterCls:'')+'"></i>';
  var indHtml=res.indicators.length?res.indicators.map(function(ind){
    var sevTxt=ind.sev===3?'High severity':(ind.sev===2?'Medium severity':'Lower severity');
    return '<div class="ind"><h4>'+esc(ind.title)+' <span class="sev sev-'+ind.sev+'">'+sevTxt+' · +'+ind.sev+'</span></h4><p>'+esc(ind.why)+'</p><span class="match">Found: “'+esc(ind.match)+'”</span></div>';
  }).join(''):'<p style="font-size:14.5px;color:var(--muted)">No warning patterns from the rule list were found in what you gave. That does not prove it is genuine — new scam wording appears every day. If it asks for money or codes, verify it independently anyway.</p>';
  var reportNote=res.matchedReport?'<p style="font-size:14px"><b>Matched a local report:</b> “'+esc(res.matchedReport.pattern)+'” ('+esc(res.matchedReport.type)+', reported '+esc(new Date(res.matchedReport.date).toLocaleDateString('en-IN'))+') — stored on this device only.</p>':'';
  el.style.display='';
  el.innerHTML='<div class="result-card"><button class="btn secondary small sheet-close" id="sheetCloseBtn" type="button">Close report</button><div class="risk-head"><div><div class="label-big">'+esc(res.label)+'</div><div class="score-line">Risk score '+res.score+' from '+res.indicators.length+' indicator'+(res.indicators.length===1?'':'s')+' · Scoring: each indicator adds its severity (1–3). High risk = score 6+ or 2+ high-severity signs. This score is only from the rules listed below — nothing was looked up online.</div></div><span class="risk-badge risk-'+res.risk+'">'+res.risk.toUpperCase()+' RISK</span></div><div class="meter">'+meter+'</div>'+reportNote+'<h3 style="margin:16px 0 2px;font-size:16px">Why this result — every indicator found</h3>'+indHtml+todoHTML()+'<div class="row"><button class="btn secondary small" id="copyResultBtn">Copy result summary</button><button class="btn ghost small" id="reportThisBtn">Report this pattern</button></div></div>';
  el.classList.add('open');
  openSheet();
  if(!isMobile())el.scrollIntoView({behavior:'smooth',block:'start'});
  var scb=document.getElementById('sheetCloseBtn');
  if(scb)scb.addEventListener('click',closeSheet);
  document.getElementById('copyResultBtn').addEventListener('click',function(){
    var txt='ScamLens result: '+res.label+' ('+res.risk+' risk, score '+res.score+')\nIndicators: '+(res.indicators.length?res.indicators.map(function(i){return i.title;}).join('; '):'none found')+'\nChecked: '+snippet.slice(0,200);
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast('Result summary copied');},function(){toast('Copy not available in this browser');});}
    else toast('Copy not available in this browser');
  });
  document.getElementById('reportThisBtn').addEventListener('click',function(){
    closeSheet();
    showView('reports');
    document.getElementById('repPattern').value=snippet.slice(0,80);
    setTimeout(function(){document.getElementById('repPattern').scrollIntoView({behavior:'smooth',block:'center'});document.getElementById('repPattern').focus({preventScroll:true});},300);
    toast('Key phrase filled below — check it, then save the report');
  });
  if(!isCodeLike(snippet)){
    var typeNames={message:'Message check',link:'Link check',job:'Job offer check',payment:'Payment check',screenshot:'Screenshot check'};
    var cleanSnip=snippet.replace(/\s+/g,' ').trim();
    var title=cleanSnip.length>64?cleanSnip.slice(0,64)+'…':cleanSnip;
    var hist=loadHistory();
    hist.unshift({id:Date.now(),date:new Date().toISOString(),tab:tab,title:title||typeNames[tab]||'Check',label:res.label,risk:res.risk,score:res.score,snippet:snippet.slice(0,300),indicators:res.indicators.map(function(i){return i.title;})});
    saveHistory(hist);
  }
  renderHistory();renderHomeHistory();renderStats();
  if(res.risk==='High')addNotif('High-risk check: '+res.label,(snippet||'').slice(0,120),'high');
}

/* ============ Check flow ============ */
function doCheck(tab){
  var text='',urls=[],sender='unknown',display='';
  if(tab==='message'){text=document.getElementById('msgText').value;sender=senderOf('msgSender');urls=extractUrls(text);}
  if(tab==='link'){var u=document.getElementById('linkUrl').value.trim();text=document.getElementById('linkContext').value;sender=senderOf('linkSender');display=document.getElementById('linkDisplay').value;if(u)urls=[u];urls=urls.concat(extractUrls(text));if(!u&&!text.trim()){showError('Nothing to check yet.','Paste a link in the “Link / URL to check” box first — or tap “Example — try it” to see a sample check.','link');return;}}
  if(tab==='job'){text=document.getElementById('jobText').value;sender=senderOf('jobSender');urls=extractUrls(text);}
  if(tab==='payment'){text=document.getElementById('payText').value;var upi=document.getElementById('payUpi').value.trim();if(upi)text+=' UPI ID: '+upi;sender=senderOf('paySender');urls=extractUrls(text);}
  if(tab==='screenshot'){text=document.getElementById('shotText').value;sender=senderOf('shotSender');urls=extractUrls(text);}
  if(tab!=='link'&&!text.trim()){showError('Nothing to check yet.','Paste the message, offer or request first — or tap “Example — try it” to see a sample check.',tab);return;}
  var snippet=(tab==='link'?(document.getElementById('linkUrl').value+' '+text):text).trim();
  var fullText=text+' '+(tab==='link'?document.getElementById('linkUrl').value:'');
  showSkeleton();
  setTimeout(function(){
    var res=runCheck(tab,fullText,urls,sender,display);
    showResult(tab,res,snippet||'(link check)');
  },450);
}
document.querySelectorAll('[data-check]').forEach(function(b){b.addEventListener('click',function(){doCheck(b.getAttribute('data-check'));});});

/* ============ OCR (Tesseract.js bundled locally in assets/ocr/) ============ */
var shotFile=document.getElementById('shotFile');
var ocrBusy=false;
shotFile.addEventListener('change',function(){
  var f=shotFile.files[0];if(!f)return;
  shotFile.value=''; /* reset so choosing the same screenshot again re-runs OCR */
  if(ocrBusy){toast('Still reading the previous screenshot — one moment');return;}
  document.getElementById('shotName').textContent=f.name;
  var prog=document.getElementById('ocrProgress');
  var msg=document.getElementById('ocrMsg'),bar=document.getElementById('ocrBar'),pct=document.getElementById('ocrPct');
  function ocrFail(text){msg.textContent=text;pct.textContent='';bar.style.width='0%';}
  prog.style.display='block';msg.textContent='Reading text from your screenshot…';pct.textContent='0%';bar.style.width='0%';
  if(typeof Tesseract==='undefined'){ocrFail('Text reading could not start — the OCR library did not load. You can still type or paste the message text in the box below and check it.');return;}
  ocrBusy=true;
  var base=new URL('assets/ocr/',document.baseURI).href;
  var oem=(window.Tesseract&&Tesseract.OEM&&typeof Tesseract.OEM.LSTM_ONLY!=='undefined')?Tesseract.OEM.LSTM_ONLY:1;
  var worker=null;
  Tesseract.createWorker('eng+hin',oem,{
    workerPath:base+'worker.min.js',
    corePath:base+'core',
    langPath:base+'lang',
    cacheMethod:'none',
    logger:function(m){
      if(m.status==='recognizing text'){var p=Math.round((m.progress||0)*100);bar.style.width=p+'%';pct.textContent=p+'%';}
      else if(m.status){msg.textContent='Reading text from your screenshot… ('+m.status+')';}
    }
  }).then(function(w){
    worker=w;
    return worker.recognize(f);
  }).then(function(r){
    var text=(r&&r.data&&r.data.text)?r.data.text.trim():'';
    document.getElementById('shotText').value=text;
    prog.style.display='none';
    toast(text?'Text read — correct any mistakes, then press Check':'No text could be read from that image — try a clearer screenshot, or type the text below');
  }).catch(function(){
    ocrFail('Could not read text from that image. Try a clearer, straight screenshot — or type / paste the message text in the box below and check it.');
  }).then(function(){
    ocrBusy=false;
    if(worker&&worker.terminate)worker.terminate().catch(function(){});
  });
});

/* ============ Reports ============ */
function renderReports(){
  var list=document.getElementById('reportList'),reps=loadReports();
  if(!reps.length){list.innerHTML='<p class="empty">No patterns reported on this device yet.</p>';renderStats();return;}
  list.innerHTML=reps.map(function(rp){
    return '<div class="rep-item"><span class="pill">'+esc(rp.type)+'</span><b>“'+esc(rp.pattern)+'”</b><div class="meta">Reported '+esc(new Date(rp.date).toLocaleString('en-IN'))+' · on this device only</div><div class="row" style="margin-top:8px"><button class="btn secondary small" data-del-report="'+rp.id+'">Delete report</button></div></div>';
  }).join('');
  list.querySelectorAll('[data-del-report]').forEach(function(btn){btn.addEventListener('click',function(){
    var id=btn.getAttribute('data-del-report');
    var reps2=loadReports().filter(function(x){return String(x.id)!==String(id);});
    try{localStorage.setItem('scamlens_reports',JSON.stringify(reps2));}catch(e){}
    renderReports();toast('Report deleted');
  });});
  renderStats();
}
document.getElementById('saveReportBtn').addEventListener('click',function(){
  var p=document.getElementById('repPattern').value.trim();
  if(p.length<4){toast('Type at least a few words of the suspicious phrase');return;}
  var reps=loadReports();
  reps.unshift({id:Date.now(),pattern:p,type:document.getElementById('repType').value,date:new Date().toISOString()});
  try{localStorage.setItem('scamlens_reports',JSON.stringify(reps.slice(0,100)));}catch(e){}
  document.getElementById('repPattern').value='';
  renderReports();toast('Saved — future checks on this device will flag this phrase');
  addNotif('Pattern reported','\u201c'+p+'\u201d — future checks on this device will flag it.','report');
});

/* ============ History + rail stats (real local data only) ============ */
var HIST_TYPES={
  message:{name:'Message',icon:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'},
  link:{name:'Link',icon:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'},
  job:{name:'Job offer',icon:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'},
  payment:{name:'Payment',icon:'<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>'},
  screenshot:{name:'Screenshot',icon:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'}
};
function histTitle(h){
  if(h.title&&!isCodeLike(h.title))return h.title;
  var s=String(h.snippet||'').replace(/\s+/g,' ').trim();
  if(s)return s.length>64?s.slice(0,64)+'…':s;
  var t=HIST_TYPES[h.tab];return (t?t.name:'Check')+' check';
}
function histWhen(d){
  var dt=new Date(d);if(isNaN(dt))return'';
  return dt.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+' · '+dt.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
}
function histGroupOf(d){
  var dt=new Date(d);if(isNaN(dt))return'Earlier';
  var now=new Date();var start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var dayMs=86400000;var t=dt.getTime();
  if(t>=start.getTime())return'Today';
  if(t>=start.getTime()-dayMs)return'Yesterday';
  if(t>=start.getTime()-7*dayMs)return'This week';
  return'Earlier';
}
function histCardHTML(h){
  var t=HIST_TYPES[h.tab]||HIST_TYPES.message;
  var inds=(h.indicators&&h.indicators.length)?'<ul>'+h.indicators.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'';
  return '<article class="hist-card" data-hist-card="'+h.id+'">'
    +'<button type="button" class="hist-card-main" data-open-hist="'+h.id+'" aria-label="Open this check">'
    +'<span class="hist-ic risk-'+esc(h.risk)+'"><svg class="ic" viewBox="0 0 24 24">'+t.icon+'</svg></span>'
    +'<span class="hist-body"><span class="hist-title">'+esc(histTitle(h))+'</span>'
    +'<span class="hist-snip">'+esc(h.snippet||'')+'</span></span>'
    +'<svg class="ic ic-sm" viewBox="0 0 24 24" aria-hidden="true" style="color:var(--faint);margin-top:4px"><polyline points="6 9 12 15 18 9"/></svg>'
    +'</button>'
    +'<div class="hist-meta"><span class="hist-result risk-'+esc(h.risk)+'">'+esc(h.label)+' · '+esc(h.risk)+' risk</span><span>'+esc(t.name)+'</span><span>'+esc(histWhen(h.date))+'</span></div>'
    +'<div class="hist-detail"><div class="full">'+esc(h.snippet||'')+'</div>'
    +'<p style="margin-top:10px;color:var(--muted)">Risk score '+esc(h.score)+' · Checked '+esc(histWhen(h.date))+'</p>'+inds
    +'<div class="row"><button class="btn small" type="button" data-recheck="'+h.id+'">Check again</button><button class="btn secondary small" type="button" data-copy-hist="'+h.id+'">Copy summary</button></div></div>'
    +'<div class="hist-foot"><span style="font-size:12.5px;color:var(--faint)">Tap the card to open details</span><span class="spacer"></span><button class="btn danger-ghost small" type="button" data-del-hist="'+h.id+'">Delete</button></div>'
    +'</article>';
}
function wireHistoryCards(root){
  if(!root)return;
  root.querySelectorAll('[data-open-hist]').forEach(function(btn){btn.addEventListener('click',function(){
    var card=btn.closest('[data-hist-card]');if(card)card.classList.toggle('open');
  });});
  root.querySelectorAll('[data-del-hist]').forEach(function(btn){btn.addEventListener('click',function(){
    var id=btn.getAttribute('data-del-hist');
    saveHistory(loadHistory().filter(function(x){return String(x.id)!==String(id);}));
    renderHistory();renderHomeHistory();renderStats();syncSettings();toast('History entry deleted');
  });});
  root.querySelectorAll('[data-recheck]').forEach(function(btn){btn.addEventListener('click',function(){
    var id=btn.getAttribute('data-recheck');
    var h=loadHistory().filter(function(x){return String(x.id)===String(id);})[0];
    if(!h)return;
    closeSheet();
    if(h.tab==='link'){activateTab('link');document.getElementById('linkUrl').value=h.snippet;}
    else if(h.tab==='job'){activateTab('job');document.getElementById('jobText').value=h.snippet;}
    else if(h.tab==='payment'){activateTab('payment');document.getElementById('payText').value=h.snippet;}
    else if(h.tab==='screenshot'){activateTab('screenshot');document.getElementById('shotText').value=h.snippet;}
    else{activateTab('message');document.getElementById('msgText').value=h.snippet;}
    document.getElementById('scannerCard').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(function(){doCheck(h.tab);},350);
  });});
  root.querySelectorAll('[data-copy-hist]').forEach(function(btn){btn.addEventListener('click',function(){
    var id=btn.getAttribute('data-copy-hist');
    var h=loadHistory().filter(function(x){return String(x.id)===String(id);})[0];
    if(!h)return;
    var txt='ScamLens result: '+h.label+' ('+h.risk+' risk, score '+h.score+')\nChecked: '+(h.snippet||'').slice(0,200);
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast('Summary copied');},function(){toast('Copy not available in this browser');});}
    else toast('Copy not available in this browser');
  });});
}
function renderHistory(){
  var list=document.getElementById('historyList');if(!list)return;
  var hist=loadHistory();
  var countEl=document.getElementById('historyCount');
  var clearBtn=document.getElementById('clearHistoryBtn');
  if(countEl)countEl.textContent=hist.length?hist.length+(hist.length===1?' check':' checks')+' saved on this device only, in this browser. Tap any card to open it.':'Past checks saved on this device only, in this browser.';
  if(clearBtn)clearBtn.style.display=hist.length?'':'none';
  if(!hist.length){
    list.innerHTML='<div class="hist-empty"><div class="big-ic"><svg class="ic ic-lg" viewBox="0 0 24 24"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg></div><h3>No checks yet</h3><p>When you check a message, link, job offer, payment request or screenshot, it will appear here — grouped by day.</p><button class="btn" type="button" id="histEmptyBtn">Run your first check</button></div>';
    var eb=document.getElementById('histEmptyBtn');
    if(eb)eb.addEventListener('click',function(){showView('scanner');window.scrollTo({top:0,behavior:'smooth'});});
    return;
  }
  var groups=['Today','Yesterday','This week','Earlier'];
  var byGroup={};groups.forEach(function(g){byGroup[g]=[];});
  hist.forEach(function(h){byGroup[histGroupOf(h.date)].push(h);});
  list.innerHTML=groups.filter(function(g){return byGroup[g].length;}).map(function(g){
    return '<div class="hist-group"><div class="hist-group-title">'+g+'<span class="gcount">'+byGroup[g].length+'</span></div><div class="hist-grid">'+byGroup[g].map(histCardHTML).join('')+'</div></div>';
  }).join('');
  wireHistoryCards(list);
}
function renderHomeHistory(){
  var list=document.getElementById('homeHistoryList');if(!list)return;
  var hist=loadHistory().slice(0,4);
  if(!hist.length){list.innerHTML='<p class="empty" style="grid-column:1/-1">No checks yet — your most recent checks will appear here.</p>';return;}
  list.innerHTML=hist.map(histCardHTML).join('');
  wireHistoryCards(list);
}
function renderStats(){
  var hist=loadHistory(),reps=loadReports();
  var set=function(id,v){var el=document.getElementById(id);if(el)el.textContent=String(v);};
  set('statChecks',hist.length);
  set('statHigh',hist.filter(function(h){return h.risk==='High';}).length);
  set('statReports',reps.length);
}
var clearArmed=false,clearArmTimer=null;
document.getElementById('clearHistoryBtn').addEventListener('click',function(){
  var btn=this;
  if(!clearArmed){
    clearArmed=true;btn.textContent='Tap again to confirm — delete everything';
    clearArmTimer=setTimeout(function(){clearArmed=false;btn.textContent='Clear all history';},4000);
    return;
  }
  clearTimeout(clearArmTimer);clearArmed=false;btn.textContent='Clear all history';
  saveHistory([]);renderHistory();renderHomeHistory();renderStats();syncSettings();toast('All history deleted');
});

/* ============ Settings wiring ============ */
function armTwoTap(btn,label,fn,ms){
  var armed=btn.getAttribute('data-armed')==='1';
  if(!armed){
    btn.setAttribute('data-armed','1');btn.setAttribute('data-label',btn.textContent);btn.textContent=label;
    btn._t=setTimeout(function(){btn.setAttribute('data-armed','0');btn.textContent=btn.getAttribute('data-label')||'Confirm';},ms||4000);
    return;
  }
  clearTimeout(btn._t);btn.setAttribute('data-armed','0');btn.textContent=btn.getAttribute('data-label')||btn.textContent;fn();
}
function syncSettings(){
  var n=loadHistory().length;
  var el=document.getElementById('settingsHistCount');
  if(el)el.textContent=n?(n+(n===1?' check':' checks')+' saved on this device. Open History to see them grouped by day, or clear them from there.'):'No checks saved yet. Open History to see past checks grouped by day.';
  renderAuthUI();renderNotifList();updateNotifBadge();updateNotifPermText();syncAppearanceSeg();syncLangSelect();
}
document.getElementById('settingsOpenHistoryBtn').addEventListener('click',function(){showView('history');});
document.getElementById('settingsOpenReportsBtn').addEventListener('click',function(){showView('reports');});
document.getElementById('settingsOpenGuidesBtn').addEventListener('click',function(){showView('guides');});
document.getElementById('homeOpenHistoryBtn').addEventListener('click',function(){showView('history');});
document.getElementById('railHistoryBtn').addEventListener('click',function(){showView('history');});
document.getElementById('settingsHelpBtn').addEventListener('click',function(){var d=document.getElementById('helpDialog');if(d&&d.showModal)d.showModal();});
document.getElementById('settingsGuidesBtn2').addEventListener('click',function(){showView('guides');});
document.querySelectorAll('[data-theme-choice]').forEach(function(b){b.addEventListener('click',function(){var m=b.getAttribute('data-theme-choice');setTheme(m);toast(m==='system'?'Theme follows your system':(m==='dark'?'Dark theme on':'Light theme on'));});});
document.getElementById('notifBtn').addEventListener('click',function(){showView('settings');setTimeout(function(){var c=document.getElementById('settingsNotifHead');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});},120);});

/* ============ Language (preference saved; UI is English today) ============ */
function syncLangSelect(){var s=document.getElementById('setLang');if(!s)return;try{s.value=localStorage.getItem('scamlens_lang')||'en';}catch(e){s.value='en';}}
document.getElementById('setLang').addEventListener('change',function(){try{localStorage.setItem('scamlens_lang',this.value);}catch(e){}toast('Language preference saved — the interface stays in English for now');});

/* ============ Own backend: base URL + auth (email + password) ============ */
function backendBase(){try{return (localStorage.getItem('scamlens_backend_url')||'').replace(/\/+$/,'');}catch(e){return '';}}
function authToken(){try{return localStorage.getItem('scamlens_auth_token')||'';}catch(e){return '';}}
function authUser(){try{return JSON.parse(localStorage.getItem('scamlens_auth_user')||'null');}catch(e){return null;}}
function setAuth(token,user){try{if(token)localStorage.setItem('scamlens_auth_token',token);else localStorage.removeItem('scamlens_auth_token');if(user)localStorage.setItem('scamlens_auth_user',JSON.stringify(user));else localStorage.removeItem('scamlens_auth_user');}catch(e){}}
function authStatus(msg){var el=document.getElementById('authStatus');if(el)el.textContent=msg||'';}
function needBackend(){if(backendBase())return true;authStatus('Connect your own backend first — open Developer Only at the bottom of this page and paste its web address.');toast('Connect your backend first (Developer Only)');return false;}
function apiCall(path,method,body,needAuth){
  var base=backendBase();
  if(!base)return Promise.reject(new Error('No backend connected. Open Settings → Developer Only and paste your backend web address.'));
  var headers={'Content-Type':'application/json'};
  if(needAuth&&authToken())headers['Authorization']='Bearer '+authToken();
  return fetch(base+path,{method:method||'GET',headers:headers,body:body?JSON.stringify(body):undefined}).then(function(r){
    return r.json().catch(function(){return {};}).then(function(j){
      if(!r.ok)throw new Error((j&&j.error)||('Request failed (status '+r.status+')'));
      return j;
    });
  });
}
function renderAuthUI(){
  var user=authUser();
  var out=document.getElementById('authSignedOut'),inn=document.getElementById('authSignedIn');
  if(!out||!inn)return;
  out.style.display=user?'none':'';
  inn.hidden=!user;
  if(user){
    var name='';
    try{name=localStorage.getItem('scamlens_display_name')||user.name||'';}catch(e){name=user.name||'';}
    document.getElementById('authWho').textContent=name?('Signed in as '+name):('Signed in as '+(user.email||''));
    document.getElementById('authMeta').textContent=(user.email||'')+(user.created_at?(' · Joined '+new Date(user.created_at).toLocaleDateString('en-IN')):'')+' · Account on your own backend — history syncs under this account.';
    var pn=document.getElementById('profileName');if(pn&&document.activeElement!==pn)pn.value=name;
    authStatus('Signed in. Your history can sync to your own backend.');
  }else{
    authStatus(backendBase()?'Not signed in. Sign in or sign up with email + password.':'Not signed in. Connect your own backend in Developer Only below to switch sign-in on.');
  }
}
function authSuccess(j,mode){
  if(!j.token)throw new Error('The backend did not return a sign-in token.');
  setAuth(j.token,j.user||{});
  renderAuthUI();
  authStatus(mode==='signup'?'Account created and signed in.':'Signed in.');
  toast(mode==='signup'?'Account created and signed in':'Signed in');
  syncFromBackend();
}
function doAuth(mode){
  if(!needBackend())return;
  var email=document.getElementById('authEmail').value.trim();
  var pass=document.getElementById('authPass').value;
  var name=document.getElementById('authName').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus('Type a valid email address first.');toast('Check the email address');return;}
  if(!pass||pass.length<8){authStatus('Password must be at least 8 characters.');toast('Password too short');return;}
  if(mode==='signup'&&!name){authStatus('Type your name to sign up.');toast('Add your name');return;}
  authStatus(mode==='signup'?'Creating your account…':'Signing in…');
  apiCall('/api/auth/'+mode,'POST',mode==='signup'?{email:email,password:pass,name:name}:{email:email,password:pass},false).then(function(j){
    if(name){try{localStorage.setItem('scamlens_display_name',name);}catch(e){}}
    authSuccess(j,mode);
  }).catch(function(err){authStatus('Could not '+(mode==='signup'?'sign up':'sign in')+': '+err.message);toast('Sign-in failed');});
}
document.getElementById('authSignInBtn').addEventListener('click',function(){doAuth('login');});
document.getElementById('authSignUpBtn').addEventListener('click',function(){doAuth('signup');});
document.getElementById('authSignOutBtn').addEventListener('click',function(){setAuth(null,null);renderAuthUI();toast('Signed out. This device keeps its local copy.');});
document.getElementById('saveProfileNameBtn').addEventListener('click',function(){
  var nm=document.getElementById('profileName').value.trim();
  if(!nm){toast('Type a display name first');return;}
  try{localStorage.setItem('scamlens_display_name',nm);}catch(e){}
  if(backendBase()&&authToken()){apiCall('/api/scamlens/data','POST',{key:'display_name',value:nm},true).catch(function(){});}
  renderAuthUI();toast('Display name saved');
});
document.getElementById('authOtpSendBtn').addEventListener('click',function(){
  if(!needBackend())return;
  var email=document.getElementById('authEmail').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus('Type your email address first, then request a code.');return;}
  authStatus('Requesting a code…');
  apiCall('/api/auth/otp/request','POST',{email:email},false).then(function(){
    authStatus('Code requested. Honest note: the code is printed in the backend server log — no SMS is sent. Read it from your server log, paste it below and verify.');
    toast('OTP requested — check the server log');
  }).catch(function(err){authStatus('Could not request a code: '+err.message);});
});
document.getElementById('authOtpVerifyBtn').addEventListener('click',function(){
  if(!needBackend())return;
  var email=document.getElementById('authEmail').value.trim();
  var otp=document.getElementById('authOtp').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus('Type your email address first.');return;}
  if(!otp||otp.length<4){authStatus('Paste the 6-digit code first.');return;}
  authStatus('Verifying the code…');
  apiCall('/api/auth/otp/verify','POST',{email:email,otp:otp},false).then(function(j){authSuccess(j,'login');}).catch(function(err){authStatus('Could not verify the code: '+err.message);toast('OTP verification failed');});
});
function syncedIds(){try{return JSON.parse(localStorage.getItem('scamlens_synced_ids')||'[]');}catch(e){return [];}}
function markSynced(id){var s=syncedIds();if(s.indexOf(String(id))<0){s.push(String(id));try{localStorage.setItem('scamlens_synced_ids',JSON.stringify(s.slice(-200)));}catch(e){}}}
function syncFromBackend(){
  if(!backendBase()||!authToken())return Promise.resolve(0);
  return apiCall('/api/scamlens/history','GET',null,true).then(function(j){
    var rows=(j&&j.history)||[];var local=loadHistory();var added=0;
    rows.forEach(function(r){
      if(!r||local.some(function(x){return String(x.id)===String(r.id);}))return;
      var d={};try{d=typeof r.data==='string'?JSON.parse(r.data):(r.data||{});}catch(e){d={};}
      if(isCodeLike(r.title))return;
      local.unshift({id:r.id,date:r.created_at||new Date().toISOString(),tab:(r.type&&HIST_TYPES[r.type])?r.type:'message',title:r.title||'',label:r.result||'No risk detected',risk:d.risk||'Low',score:(typeof d.score==='number')?d.score:0,snippet:(d.snippet||r.title||'').slice(0,300),indicators:d.indicators||[]});
      markSynced(r.id);added++;
    });
    if(added){saveHistory(local);renderHistory();renderHomeHistory();renderStats();}
    return added;
  }).catch(function(){return 0;});
}
document.getElementById('authSyncBtn').addEventListener('click',function(){
  if(!backendBase()||!authToken()){toast('Sign in first to sync');return;}
  var local=loadHistory();var done=syncedIds();
  var toPush=local.filter(function(x){return done.indexOf(String(x.id))<0&&!isCodeLike(x.snippet)&&!isCodeLike(x.title);});
  syncFromBackend().then(function(){
    if(!toPush.length){toast('History is already synced');return;}
    toast('Syncing '+toPush.length+' check(s)…');
    var chain=Promise.resolve(0);
    toPush.forEach(function(x){
      chain=chain.then(function(n){
        return apiCall('/api/scamlens/history','POST',{title:x.title||x.snippet||'Check',type:x.tab||'message',result:x.label||'',data:{risk:x.risk,score:x.score,snippet:(x.snippet||'').slice(0,300),indicators:x.indicators||[]}},true).then(function(){markSynced(x.id);return n+1;}).catch(function(){return n;});
      });
    });
    chain.then(function(n){toast(n?('Synced '+n+' check(s) to your backend'):('Could not sync right now — your history is still safe on this device'));});
  });
});

/* ============ Notifications — real on-device notification centre ============ */
function loadNotifs(){try{var n=JSON.parse(localStorage.getItem('scamlens_notifications')||'[]');return Array.isArray(n)?n:[];}catch(e){return [];}}
function saveNotifs(n){try{localStorage.setItem('scamlens_notifications',JSON.stringify((n||[]).slice(0,50)));}catch(e){}}
function notifPrefs(){try{var p=JSON.parse(localStorage.getItem('scamlens_notif_prefs')||'{}');return{inApp:p.inApp!==false,high:p.high!==false};}catch(e){return{inApp:true,high:true};}}
function saveNotifPrefs(p){try{localStorage.setItem('scamlens_notif_prefs',JSON.stringify(p));}catch(e){}}
function addNotif(title,body,kind){
  var prefs=notifPrefs();if(prefs.inApp===false)return;
  if(kind==='high'&&prefs.high===false)return;
  var n=loadNotifs();
  n.unshift({id:Date.now(),title:title,body:body||'',kind:kind||'info',date:new Date().toISOString(),read:false});
  saveNotifs(n);renderNotifList();updateNotifBadge();
  if(kind==='high')fireDeviceNotification('ScamLens · '+title,body||'');
}
function unreadNotifCount(){return loadNotifs().filter(function(x){return !x.read;}).length;}
function updateNotifBadge(){var b=document.getElementById('notifBadge');if(!b)return;var c=unreadNotifCount();b.hidden=c===0;b.textContent=String(c);}
function renderNotifList(){
  var list=document.getElementById('notifList');if(!list)return;
  var n=loadNotifs();
  if(!n.length){list.innerHTML='<p class="empty">No notifications yet. A high-risk check result or a saved report will appear here.</p>';}
  else{
    list.innerHTML=n.map(function(x){
      return '<div class="notif-item'+(x.read?'':' unread')+'"><b>'+esc(x.title)+'</b><p>'+esc(x.body)+'</p><div class="meta">'+esc(histWhen(x.date))+(x.read?'':' · Unread')+'</div></div>';
    }).join('');
  }
  syncNotifToggles();
}
function syncNotifToggles(){
  var p=notifPrefs();
  var x=document.getElementById('notifInAppBtn');if(x){x.textContent='In-app notifications: '+(p.inApp?'On':'Off');x.setAttribute('aria-pressed',p.inApp?'true':'false');}
  var y=document.getElementById('notifHighBtn');if(y){y.textContent='High-risk check alerts: '+(p.high?'On':'Off');y.setAttribute('aria-pressed',p.high?'true':'false');}
}
function updateNotifPermText(){
  var el=document.getElementById('notifPermText');if(!el)return;
  if(!('Notification' in window)){el.textContent='Device notifications are not supported in this browser. The in-app notification centre below still works.';return;}
  el.textContent='Device notifications: '+Notification.permission+'. Turn them on to also get high-risk alerts outside the app (only while ScamLens is open or installed — there is no push server).';
}
function fireDeviceNotification(title,body){
  try{
    if(!('Notification' in window)||Notification.permission!=='granted')return false;
    new Notification(title,{body:body||'',tag:'scamlens-'+Date.now()});
    return true;
  }catch(e){return false;}
}
document.getElementById('notifEnableBtn').addEventListener('click',function(){
  if(!('Notification' in window)){toast('Device notifications are not supported in this browser');return;}
  var done=function(p){updateNotifPermText();if(p==='granted'){toast('Device notifications on');fireDeviceNotification('ScamLens · Test notification','Device notifications are working. High-risk check alerts will appear like this.');}else{toast('Device notifications are '+p);}};
  try{var r=Notification.requestPermission(done);if(r&&r.then)r.then(done);}catch(e){toast('Could not ask for notification permission');}
});
document.getElementById('notifTestBtn').addEventListener('click',function(){
  if(!('Notification' in window)){toast('Device notifications are not supported in this browser');return;}
  if(Notification.permission!=='granted'){toast('First tap “Enable device notifications” above');return;}
  if(fireDeviceNotification('ScamLens · Test notification','Device notifications are working. High-risk check alerts will appear like this.'))toast('Test notification sent');
});
document.getElementById('notifInAppBtn').addEventListener('click',function(){var p=notifPrefs();p.inApp=!p.inApp;saveNotifPrefs(p);syncNotifToggles();renderNotifList();toast('In-app notifications '+(p.inApp?'on':'off'));});
document.getElementById('notifHighBtn').addEventListener('click',function(){var p=notifPrefs();p.high=!p.high;saveNotifPrefs(p);syncNotifToggles();toast('High-risk check alerts '+(p.high?'on':'off'));});
document.getElementById('notifMarkAllBtn').addEventListener('click',function(){var n=loadNotifs();n.forEach(function(x){x.read=true;});saveNotifs(n);renderNotifList();updateNotifBadge();toast('All notifications marked as read');});
document.getElementById('notifClearBtn').addEventListener('click',function(){armTwoTap(this,'Tap again to clear',function(){saveNotifs([]);renderNotifList();updateNotifBadge();toast('Notifications cleared');});});

/* ============ Privacy & Data ============ */
document.getElementById('exportDataBtn').addEventListener('click',function(){
  var lang='en';try{lang=localStorage.getItem('scamlens_lang')||'en';}catch(e){}
  var data={app:'scamlens',exported_at:new Date().toISOString(),history:loadHistory(),reports:loadReports(),notifications:loadNotifs(),settings:{theme:themePref(),language:lang,notifications:notifPrefs(),backend_connected:!!backendBase(),signed_in_as:(authUser()||{}).email||null}};
  var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='scamlens-my-data.json';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
  toast('Your data was exported as scamlens-my-data.json');
});
document.getElementById('privacyClearHistoryBtn').addEventListener('click',function(){armTwoTap(this,'Tap again to delete history',function(){
  saveHistory([]);renderHistory();renderHomeHistory();renderStats();syncSettings();
  if(backendBase()&&authToken()){apiCall('/api/scamlens/history','DELETE',null,true).catch(function(){});}
  toast('All history deleted');
});});
document.getElementById('privacyClearSavedBtn').addEventListener('click',function(){armTwoTap(this,'Tap again to delete saved data',function(){
  try{localStorage.removeItem('scamlens_reports');localStorage.removeItem('scamlens_notifications');}catch(e){}
  renderReports();renderNotifList();renderStats();updateNotifBadge();toast('Saved reports and notifications deleted');
});});
document.getElementById('privacyDeleteAllBtn').addEventListener('click',function(){armTwoTap(this,'Tap again — delete EVERYTHING',function(){
  setTheme('system');
  var keys=['scamlens_history','scamlens_reports','scamlens_notifications','scamlens_notif_prefs','scamlens_theme','scamlens_lang','scamlens_auth_token','scamlens_auth_user','scamlens_backend_url','scamlens_synced_ids','scamlens_display_name','scamlens_dev_url','scamlens_dev_key'];
  keys.forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});
  renderHistory();renderHomeHistory();renderReports();renderNotifList();renderStats();syncSettings();updateNotifBadge();
  toast('All ScamLens data deleted from this device');
});});

/* ============ Developer Only — own backend (no key, email + password login) ============ */
var devSection=document.getElementById('devOnlySection');
var devToggle=document.getElementById('devToggleBtn');
devToggle.addEventListener('click',function(){
  var open=devSection.classList.toggle('open');
  devToggle.setAttribute('aria-expanded',open?'true':'false');
  if(open)syncDevSection();
});
function devSetStatus(msg){var el=document.getElementById('devStatus');if(el)el.textContent='Status: '+msg;}
function syncDevSection(){
  var urlEl=document.getElementById('devUrl');
  if(urlEl)urlEl.value=backendBase();
  if(backendBase())devSetStatus('Saved on this device. Press Save & connect to test the connection.');
  else devSetStatus('Not connected. Paste your backend\u2019s web address above, then Save & connect.');
}
function validBackendUrl(u){return /^https:\/\/[^\s]+\.[^\s]+$/.test(u)||/^http:\/\/localhost(:\d+)?\/?$/.test(u)||/^http:\/\/127\.0\.0\.1(:\d+)?\/?$/.test(u);}
document.getElementById('devSaveBtn').addEventListener('click',function(){
  var url=document.getElementById('devUrl').value.trim().replace(/\/+$/,'');
  if(!validBackendUrl(url)){devSetStatus('That address does not look right — it should start with https:// and be the full backend address (for example https://aryan-own-backend.onrender.com). For a local test, http://localhost:3000 is allowed.');toast('Check the backend address in Developer Only');return;}
  try{localStorage.setItem('scamlens_backend_url',url);}catch(e){}
  try{localStorage.removeItem('scamlens_dev_url');localStorage.removeItem('scamlens_dev_key');}catch(e){}
  renderAuthUI();
  devSetStatus('Saved. Testing the connection — the free server can take 30–60 seconds to wake up…');
  var done=false;
  var timer=setTimeout(function(){if(!done){done=true;devSetStatus('Still no answer after 25 seconds. The free server may still be waking up — wait a minute and press Save & connect again. Your address is saved.');}},25000);
  fetch(url+'/api/health').then(function(r){
    return r.json().catch(function(){return {};}).then(function(j){
      if(done)return;done=true;clearTimeout(timer);
      if(r.ok&&j&&j.ok===true)devSetStatus('Connected — your backend answered and is alive.');
      else devSetStatus('The address answered with status '+r.status+', but it did not look like your backend. Check the address and try again.');
      toast('Backend address saved');
    });
  }).catch(function(){
    if(done)return;done=true;clearTimeout(timer);
    devSetStatus('Saved, but the backend could not be reached from this device. Check the address and your connection, then try again — if it just woke from sleep, try once more in a minute.');
    toast('Backend address saved');
  });
});
document.getElementById('devRemoveBtn').addEventListener('click',function(){
  try{localStorage.removeItem('scamlens_backend_url');}catch(e){}
  setAuth(null,null);
  document.getElementById('devUrl').value='';
  syncDevSection();renderAuthUI();toast('Backend connection removed from this device — signed out too');
});
/* Legacy cleanup: any keys from the previous backend setup are never read again. */
(function cleanupLegacyDev(){
  try{localStorage.removeItem('scamlens_dev_url');localStorage.removeItem('scamlens_dev_key');}catch(e){}
})();

renderReports();renderHistory();renderHomeHistory();renderStats();syncSettings();renderNotifList();updateNotifBadge();

/* ============ PWA: service worker (offline support) ============ */
if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js').catch(function(){/* offline support unavailable — app still works online */});
  });
}
