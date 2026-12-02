// แก้ไขบันทึกคะแนน (กรณีกรอกผิด) — ผู้ดูแลแก้ได้ทุกรายการ · ครูแก้ได้เฉพาะรายการที่บันทึกภายใน 24 ชั่วโมง (เซิร์ฟเวอร์ตรวจซ้ำ)
// แก้ได้: วันที่ รายการ คะแนน รายละเอียด (ถ้าเลือกผิดคน/ผิดประเภทตัด↔เพิ่ม ให้ลบแล้วบันทึกใหม่)
const nowUTC=()=>new Date().toISOString().replace('T',' ').slice(0,19);
const canEdit=r=>ROLE=='admin'||MODE=='local'||!!(r.created&&Date.now()-Date.parse(String(r.created).replace(' ','T')+(/Z|[+-]\d\d:?\d\d$/.test(r.created)?'':'Z'))<864e5);
const edBtn=r=>canEdit(r)?`<button class="btn ghost" onclick="editR('${r.id}')">แก้ไข</button>`:'';
function itKey(r){if(r.ty=='c'){const g=R[r.lv];if(g){const j=g.it.findIndex(x=>x[0]==r.item);if(j>=0)return r.lv+':'+j}
  for(let i=0;i<R.length;i++){const j=R[i].it.findIndex(x=>x[0]==r.item);if(j>=0)return i+':'+j}}else{const j=ADD.findIndex(x=>x[0]==r.item);if(j>=0)return '0:'+j}return 'x'}
let ER=null;
function editR(id){const r=D.rc.find(x=>x.id==id);if(!r)return;ER=r;const c=r.ty=='c',s=sd(r.sid),k=itKey(r),o=v=>`value="${v}"${v==k?' selected':''}`;
  const opts=(k=='x'?`<option value="x" selected>${esc(r.item)} (เดิม)</option>`:'')+(c?R.map((g,i)=>`<optgroup label="${g.n} (ตัด ${g.t})">${g.it.map((x,j)=>`<option ${o(i+':'+j)}>${esc(x[0])}</option>`).join('')}</optgroup>`).join(''):ADD.map((x,j)=>`<option ${o('0:'+j)}>${esc(x[0])}</option>`).join(''));
  const ov=document.createElement('div'),p=document.createElement('div');ov.className='sh-ov';p.className='sh eds';
  p.innerHTML=`<div class="sh-g"></div><div class="sh-h"><button type="button" data-a="x" style="font-weight:400">ยกเลิก</button><b>แก้ไขบันทึก${c?'ตัด':'เพิ่ม'}คะแนน</b><button type="button" data-a="ok">บันทึก</button></div><div class="sh-l"><div class="card"><div class="fm">
<label>นักเรียน<span class="vl">${esc(s.name)} · ${esc(s.cls)}</span></label>
<label>วันที่<input type="date" id="ed" required value="${esc(r.d)}"></label>
<label>รายการ<select id="ei" onchange="edPts()">${opts}</select></label>
<label>คะแนนที่${c?'ตัด':'เพิ่ม'}<input type="number" id="ep" min="1" max="100" data-stp="5" inputmode="numeric" value="${+r.pts}"></label>
<label class="w">รายละเอียด/หลักฐานประกอบ<textarea id="en" rows="2">${esc(r.note)}</textarea></label></div>
<p class="sub" style="margin:0">บันทึกโดย ${esc(r.by||'-')}${ROLE=='admin'||MODE=='local'?'':' · ครูแก้ไขได้ภายใน 24 ชั่วโมงหลังบันทึก'}</p></div>
${ROLE=='admin'?'<button type="button" class="btn red" data-a="del" style="width:100%">ลบรายการนี้</button>':''}</div>`;
  document.body.append(ov,p);iosUp();requestAnimationFrame(()=>{ov.classList.add('open');p.classList.add('open')});
  const close=()=>{ov.classList.remove('open');p.classList.remove('open');setTimeout(()=>{ov.remove();p.remove()},300);ER=null};
  ov.onclick=close;p.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a=='x')close();else if(a=='ok')edSave(r,close);else if(a=='del'&&confirm('ลบรายการนี้?')){close();D.rc=D.rc.filter(x=>x.id!=r.id);call('DELETE','rc/'+r.id);go(V,1)}}}
function edPts(){const v=$('#ei').value;if(!ER||v=='x')return;const[i,j]=v.split(':');$('#ep').value=(ER.ty=='c'?R[i].it[j]:ADD[j])[1]}
async function edSave(r,close){const v=$('#ei').value,c=r.ty=='c',p=Math.round(+$('#ep').value);if(!(p>=1&&p<=100))return toast('คะแนนต้องอยู่ระหว่าง 1-100');
  const[i,j]=v.split(':'),n={d:$('#ed').value||r.d,lv:c?(v=='x'?r.lv:+i):-1,item:v=='x'?r.item:(c?R[i].it[j][0]:ADD[j][0]),pts:p,note:$('#en').value},old={...r};
  Object.assign(r,n);if(!await call('PUT','rc/'+r.id,n)){Object.assign(r,old);return}
  close();toast(`แก้ไขแล้ว · ${sd(r.sid).name} มี ${sc(r.sid).s} คะแนน`);go(V,1)}
