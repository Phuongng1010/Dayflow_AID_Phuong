/* ============ Panel cho file màn riêng (screens/*.html) ============
   Nguồn của phần cuối assets/app.js. Sửa ở đây rồi chạy: python3 scripts/build-prototype.py */
const ptabs=document.getElementById('ptabs'), pbody=document.getElementById('pbody');
const SC=window.SCREEN||{id:'',title:'',states:{}};
const STATE_KEYS=Object.keys(SC.states);
const FLOWFILE={1:'tn01-quan-ly-task.html',2:'tn02-hoan-thanh-mo-lai.html',3:'tn03-xem-loc-tim-kiem.html'}[SC.tn||1];
let curState=new URLSearchParams(location.search).get('state');
panelTab='states';
function renderPanel(){
  const tabs=[['states',`Trạng thái <span class="cnt">${STATE_KEYS.length}</span>`],['trace','Truy nguồn'],['log',`Nhật ký <span class="cnt">${logs.length}</span>`]];
  ptabs.innerHTML=tabs.map(([k,n])=>`<button role="tab" aria-selected="${panelTab===k}" data-ptab="${k}">${n}</button>`).join('');
  let h='';
  if(panelTab==='states'){
    const tn=SC.tn||1;
    const sims=tn===1?`<button data-sim="full" aria-pressed="${S?S.storageFull:false}">Bộ nhớ đầy (MSG-07)</button>
        <button data-sim="12h">+12 giờ cho bản nháp (BR-28)</button>
        <button data-sim="bg">App xuống nền (BR-09)</button>`
      :tn===2?`<button data-sim="full" aria-pressed="${S?S.storageFull:false}">Bộ nhớ đầy (MSG-07)</button>
        <button data-sim="kill">Tắt app khi đang chờ hoàn tác</button>`
      :`<button data-sim="many">+100 việc quá hạn (BR-29, 99+)</button>
        <button data-sim="nolabel">Xoá hết nhãn</button>`;
    h=`<h3>Trạng thái của ${esc(SC.id.toUpperCase())}</h3><p class="sub">Mỗi trạng thái lấy từ <code>planning/01-danh-sach-man.md</code> và mở bằng <code>?state=</code>. Máy vẫn bấm được như thật: thao tác tiếp sẽ đi sang màn khác trong cùng luồng.</p>
      <ol class="steps">${STATE_KEYS.map((k,i)=>{const s=SC.states[k];return `<li class="step ${k===curState?'now':''}"><span class="num">${i+1}</span><span class="tx"><span class="lbl">${esc(s.label)}</span>${s.why?`<span class="why">${esc(s.why)}</span>`:''}</span><a class="try" href="?state=${k}" ${k===curState?'aria-current="page"':''}>${k===curState?'Đang xem':'Xem'}</a><span class="refs">${(s.refs||[]).map(refBtn).join('')}</span></li>`}).join('')}</ol>
      ${SC.flow?`<p class="sub" style="margin-top:14px">Xem cả luồng liền mạch, có tab Đối chiếu: <a href="../${FLOWFILE}#${SC.id}">${FLOWFILE}#${SC.id}</a></p>`:''}
      <div class="sim"><h4>Giả lập tình huống</h4><div class="btns">${sims}
        <button data-sim="reset">Đặt lại trạng thái</button></div></div>`;
  }
  if(panelTab==='trace'){
    const [k,n]=selKeys?[selKeys,selName]:screenKeys();
    h=`<div class="sel-h"><span class="tag">${selKeys?'Thành phần đã chọn':'Màn đang mở'}</span></div><h3>${esc(n)}</h3>
      <p class="sub">${k.length} nguồn. Đường dẫn tính từ thư mục gốc <code>Dayflow/</code>; bấm "Chép" để dán vào editor.</p>
      ${selKeys?`<button class="try" data-clearsel="1">Xem nguồn của cả màn</button>`:''}
      ${k.map(srcCard).join('')}
      <div class="howto"><span><b>Cách truy ngược:</b> bật "Truy nguồn" ở đầu trang, chạm vào bất kỳ thành phần có viền tím trên máy.</span>
      <span>Nguồn "Chưa có trong tài liệu" là chỗ prototype phải tự đặt, cần chốt.</span></div>`;
  }
  if(panelTab==='log'){
    h=`<h3>Nhật ký luồng</h3><p class="sub">Mỗi thao tác trên máy được ghi lại cùng bước flow và dòng tài liệu quy định thao tác đó.</p>`+
      (logs.length?`<ul class="log">${logs.map(l=>`<li><div class="lh"><time>${l.time}</time>${l.step?`<span class="st">${l.step}</span>`:'<span class="st off">ngoài flow</span>'}<span>${esc(l.text)}</span></div><div class="refs">${l.refs.map(refBtn).join('')}</div></li>`).join('')}</ul>`:`<p class="sub">Chưa có thao tác.</p>`);
  }
  pbody.innerHTML=h;
}
ptabs.addEventListener('click',e=>{const b=e.target.closest('[data-ptab]'); if(b){panelTab=b.dataset.ptab; renderPanel()}});
pbody.addEventListener('click',e=>{
  const r=e.target.closest('[data-ref]'); if(r){ selKeys=[r.dataset.ref]; selName=T[r.dataset.ref][2]+' · '+DOCS[T[r.dataset.ref][0]].name; UI.selEl=null; panelTab='trace'; renderPanel(); return; }
  const c=e.target.closest('[data-copy]'); if(c){ const txt=c.dataset.copy; const fail=()=>{c.textContent='Chọn để chép'; const rg=document.createRange(); rg.selectNodeContents(c.previousElementSibling); const s=getSelection(); s.removeAllRanges(); s.addRange(rg)};
    try{ navigator.clipboard.writeText(txt).then(()=>{c.textContent='Đã chép'},fail) }catch(_){ fail() } return; }
  if(e.target.closest('[data-clearsel]')){ selKeys=null; UI.selEl=null; phone.querySelectorAll('.trace-sel').forEach(x=>x.classList.remove('trace-sel')); renderPanel(); return; }
  const s=e.target.closest('[data-sim]'); if(s){ sim(s.dataset.sim); }
});
function sim(k){
  if(k==='full'){ S.storageFull=!S.storageFull; log(null,`Giả lập bộ nhớ đầy: ${S.storageFull?'bật':'tắt'}`,['s146','s195','s403','h116']); }
  if(k==='12h'){ if(S.draft){ archiveDraft(S.draft); S.draft=null; log('F1.1.5','Quá 12 giờ → bản nháp chuyển vào Bản nháp lưu trữ',['s85','s38']); } else log(null,'Không có bản nháp đang chờ để chuyển',['s38']); }
  if(k==='bg'){ if(UI.snack&&UI.snack.commit){ clearTimeout(snackTimer); UI.snack.commit(); UI.snack=null; log('F1.2.2','App xuống nền trong 5 giây → xoá vĩnh viễn ngay',['s236','s42']); } else log(null,'App xuống nền: không có việc nào đang chờ xoá',['s42']); }
  if(k==='kill'){ const sn=UI.snack; if(sn&&sn.kind==='complete'){ clearTimeout(snackTimer); UI.snack=null; log('F2.1.3','Tắt app khi đang chờ hoàn tác → việc đã lưu DA_XONG từ giây thứ 1, không mất',['h267','h98']); } else log(null,'Tắt app: không có việc nào đang chờ hoàn tác',['h267']); }
  if(k==='many'){ addOverdue(100); log('UC-08.3','Thêm 100 việc quá hạn → nhóm thu gọn, badge "99+"',['k32','k40','r188']); }
  if(k==='nolabel'){ S.labels=[]; S.tasks.forEach(t=>t.labels=[]); ['today','upcoming','all'].forEach(x=>S.pref[x].labels=[]); log(null,'Xoá hết nhãn',['k167']); }
  if(k==='reset'){ applyState(curState); return; }
  render(); renderPanel();
}
function applyState(k){
  reset(); S=seed(); logs=[]; hitSteps.clear(); nowStep=null; selKeys=null; UI.selEl=null;
  const st=SC.states[k]; st.run&&st.run(); render(); st.after&&st.after(); renderPanel();
}
async function boot(){
  try{
    const [tasks,labels,drafts]=await Promise.all(['tasks','labels','drafts'].map(n=>fetch('../data/'+n+'.json').then(r=>{ if(!r.ok) throw new Error(n); return r.json(); })));
    DATA={tasks,labels,drafts};
  }catch(e){
    phone.innerHTML=`<div class="status"><span>10:30</span><span class="island"></span><span>5G</span></div><div class="boot-err"><div>Không đọc được <code>data/*.json</code>.<br>Mở terminal ở thư mục gốc <code>Dayflow/</code>, chạy<br><code>python3 -m http.server</code><br>rồi mở <code>http://localhost:8000/prototype/</code>.</div></div>`;
    pbody.innerHTML='<p class="sub">Màn cần đọc dữ liệu mẫu qua server tĩnh.</p>'; return;
  }
  if(!SC.states[curState]) curState=STATE_KEYS[0];
  applyState(curState);
  setInterval(()=>{const s=phone.querySelector('.status span'); if(s) s.textContent=clock()},15000);
}
boot();
