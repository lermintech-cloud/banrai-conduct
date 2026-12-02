// เลือกนักเรียนหลายคนในหน้าบันทึกตัด/เพิ่มคะแนน — ให้หรือลดคะแนนทีละหลายคนพร้อมกัน
// PK = รหัสนักเรียนที่เลือกไว้ · LAST = ผลการบันทึกครั้งล่าสุด (แสดงตารางก่อน→หลัง เมื่อบันทึกหลายคน)
let PK=new Set(),LAST=null;
const pkPool=()=>{const c=$('#fc')?$('#fc').value:'';return D.st.filter(s=>!c||s.cls==c)};
const pkCls=(a,b)=>String(a).localeCompare(String(b),'th',{numeric:true});
function pkUI(){return `<label>นักเรียน<button type="button" class="shb" id="fsb" onclick="pkSheet()"></button></label><div class="w pk" id="fsl"></div>`}
// แสดงจำนวนที่เลือก + ป้ายชื่อ (กด × เพื่อเอาออก)
function pkDraw(){const b=$('#fsb'),l=$('#fsl'),s=$('#fsub');if(!b)return;const ids=[...PK].filter(id=>D.st.some(x=>x.id==id)),n=ids.length,MX=40;
  b.textContent=!n?'แตะเพื่อเลือก':n==1?sd(ids[0]).name:'เลือกแล้ว '+n+' คน';
  l.innerHTML=n?ids.slice(0,MX).map(id=>{const x=sd(id);return `<span class="chip">${esc(x.name)} <small>${esc(x.cls)}</small><button type="button" data-x="${esc(id)}" aria-label="เอาออก">×</button></span>`}).join('')+(n>MX?`<small class="sub" style="margin:0">… และอีก ${n-MX} คน</small>`:'')+(n>1?` <button type="button" class="btn ghost" data-x="*">ล้างทั้งหมด</button>`:''):'';
  l.onclick=e=>{const x=e.target.closest('[data-x]');if(!x)return;x.dataset.x=='*'?PK.clear():PK.delete(x.dataset.x);pkDraw()};
  if(s)s.textContent=n>1?'บันทึกให้ '+n+' คน':'บันทึก'}
// Bottom Sheet เลือกหลายคน: ค้นหา · เลือกทั้งห้อง · เลือกทั้งหมดที่ค้นพบ
function pkSheet(){
  const ov=document.createElement('div'),p=document.createElement('div');ov.className='sh-ov';p.className='sh pks';
  p.innerHTML=`<div class="sh-g"></div><div class="sh-h"><button type="button" data-a="clr">ล้าง</button><b></b><button type="button" data-a="done">เสร็จ</button></div><input type="search" class="srch" placeholder="ค้นหาชื่อ รหัส หรือชั้น"><div class="sh-l"></div>`;
  document.body.append(ov,p);requestAnimationFrame(()=>{ov.classList.add('open');p.classList.add('open')});
  const close=()=>{ov.classList.remove('open');p.classList.remove('open');setTimeout(()=>{ov.remove();p.remove()},300);pkDraw()};
  const L=p.querySelector('.sh-l'),q=p.querySelector('.srch'),T=p.querySelector('.sh-h b');
  const vis=()=>{const f=q.value.trim().toLowerCase();return pkPool().filter(s=>!f||(s.code+' '+s.name+' '+s.cls).toLowerCase().includes(f))};
  const draw=()=>{const v=vis(),g={};v.forEach(s=>(g[s.cls]=g[s.cls]||[]).push(s));T.textContent='เลือกแล้ว '+PK.size+' คน';
    const all=v.length&&v.every(s=>PK.has(s.id));
    L.innerHTML=(v.length>1?`<div class="grp" style="margin-top:6px"><button type="button" data-all="1" class="${all?'on':''}"><b>${all?'ยกเลิกที่เลือก':'เลือก'}ทั้งหมด${q.value.trim()?'ที่ค้นพบ':''} (${v.length} คน)</b></button></div>`:'')
      +Object.keys(g).sort(pkCls).map(c=>{const on=g[c].every(s=>PK.has(s.id));return `<h4><span>${esc(c)} · ${g[c].length} คน</span><button type="button" class="pkc" data-c="${esc(c)}">${on?'ยกเลิกทั้งห้อง':'เลือกทั้งห้อง'}</button></h4><div class="grp">${g[c].map(s=>`<button type="button" data-v="${esc(s.id)}" class="${PK.has(s.id)?'on':''}"><span>${esc(s.code)} ${esc(s.name)}</span></button>`).join('')}</div>`}).join('')
      ||'<div class="none">ไม่พบนักเรียน</div>'};
  L.onclick=e=>{const b=e.target.closest('button');if(!b)return;let set;
    if(b.dataset.v){PK.has(b.dataset.v)?PK.delete(b.dataset.v):PK.add(b.dataset.v);return draw()}
    if(b.dataset.all)set=vis();else if(b.dataset.c!=null)set=vis().filter(s=>s.cls==b.dataset.c);else return;
    const on=set.every(s=>PK.has(s.id));set.forEach(s=>on?PK.delete(s.id):PK.add(s.id));draw()};
  p.querySelector('[data-a=clr]').onclick=()=>{PK.clear();draw()};p.querySelector('[data-a=done]').onclick=close;ov.onclick=close;
  q.oninput=draw;draw()}
// บันทึก: สร้าง 1 รายการต่อนักเรียน 1 คน แล้วส่งขึ้นเซิร์ฟเวอร์ในคำขอเดียว
async function sub(t){const ids=[...PK].filter(id=>D.st.some(s=>s.id==id)),p=+$('#fp').value;if(!ids.length||!(p>0))return toast('เลือกนักเรียนและระบุคะแนนให้ถูกต้อง');
  const v=$('#fi').value.split(':'),c=t=='c',it=c?R[v[0]].it[v[1]]:ADD[v[1]];
  if(ids.length>1&&!confirm(`${c?'ตัด':'เพิ่ม'}คะแนน “${it[0]}” คนละ ${p} คะแนน\nให้นักเรียน ${ids.length} คน ใช่หรือไม่?`))return;
  const d=$('#fd').value||today(),note=$('#fn').value,by=$('#fb').value,b4=ids.map(id=>sc(id).s),btn=$('#fsub');
  const L=ids.map(sid=>({id:uid(),sid,d,ty:t,lv:c?+v[0]:-1,item:it[0],pts:p,note,by,created:nowUTC()}));
  btn.disabled=true;btn.textContent='กำลังบันทึก…';D.rc.push(...L);
  if(!await call('POST','rc',L)){const x=new Set(L.map(r=>r.id));D.rc=D.rc.filter(r=>!x.has(r.id));btn.disabled=false;return pkDraw()}
  const res=ids.map((id,i)=>({id,b:b4[i],a:sc(id).s}));LAST={t,item:it[0],p,res};PK.clear();
  if(res.length==1){const r=res[0],x=stt(r.a);toast(`บันทึกแล้ว · ${sd(r.id).name} เหลือ ${r.a} คะแนน (${r.b}→${r.a})${x[2]!='-'&&r.a<r.b?' — '+x[2]:''}`)}
  else{const w=res.filter(r=>r.a<r.b&&stt(r.a)[2]!='-'&&stt(r.a)[0]!=stt(r.b)[0]).length;toast(`บันทึกแล้ว ${res.length} คน`+(w?` · ${w} คนถึงเกณฑ์ใหม่ (ดูตารางด้านล่าง)`:''))}
  rec(t)}
// ตารางผลการบันทึกหลายคน (คะแนนก่อน → หลัง และสถานะ)
function pkRes(t){if(!LAST||LAST.t!=t||LAST.res.length<2)return'';return `<div class="card"><h3>ผลการบันทึกล่าสุด · ${esc(LAST.item)} (${t=='c'?'-':'+'}${LAST.p}) · ${LAST.res.length} คน</h3><div class="wrap"><table class="tb"><tr><th>นักเรียน</th><th>ชั้น</th><th>ก่อน → หลัง</th><th>สถานะ</th></tr>${LAST.res.map(r=>{const s=sd(r.id);return `<tr><td>${esc(s.name)}</td><td>${esc(s.cls)}</td><td>${r.b} → <b>${r.a}</b></td><td>${pill(r.a)}</td></tr>`}).join('')}</table></div></div>`}
