// ชิ้นส่วนกรอกข้อมูลแบบ iOS (เรียกจาก iosUp ใน ios.js ทุกครั้งที่หน้าจอเปลี่ยน)
// 1) ปฏิทิน: ทุก <input type="date"> จะกลายเป็นปุ่มวันที่ (Compact Date Picker) แตะแล้วกางปฏิทินใต้แถว
//    ใส่ required ที่ input ถ้าไม่ต้องการปุ่ม "ล้าง" · ค่าจริงยังอยู่ใน input เดิม (YYYY-MM-DD) และส่ง change ให้โค้ดเดิม
// 2) Stepper: <input type="number" data-stp="5"> จะมีปุ่ม − / + ต่อท้าย (เพิ่ม/ลดทีละค่า data-stp)
const DPW=['อา','จ','อ','พ','พฤ','ศ','ส'],DPM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pdt=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const dpTxt=v=>v?pdt(v).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'}):'ไม่ระบุ';
function dpUp(){document.querySelectorAll('input[type=date]').forEach(i=>{let b=i.previousElementSibling;
  if(!b||!b.classList.contains('dpb')){b=document.createElement('button');b.type='button';b.className='dpb';b.onclick=e=>{e.preventDefault();dpOpen(i,b)};i.before(b)}
  const t=dpTxt(i.value);if(b.textContent!==t)b.textContent=t})}
function dpOpen(i,b){const host=b.closest('label')||b,cur=host.nextElementSibling,mine=cur&&cur.classList.contains('dp');
  document.querySelectorAll('.dp').forEach(x=>x.remove());document.querySelectorAll('.dpb.open').forEach(x=>x.classList.remove('open'));if(mine)return;
  const P=document.createElement('div');P.className='dp';host.after(P);b.classList.add('open');let v=i.value?pdt(i.value):new Date();v=new Date(v.getFullYear(),v.getMonth(),1);
  const close=()=>{P.remove();b.classList.remove('open')},pick=s=>{i.value=s;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));b.textContent=dpTxt(s);close()};
  const draw=()=>{const y=v.getFullYear(),m=v.getMonth(),n=new Date(y,m+1,0).getDate(),td=ymd(new Date());let g=DPW.map(w=>`<i>${w}</i>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
    for(let d=1;d<=n;d++){const s=ymd(new Date(y,m,d));g+=`<button type="button" data-d="${s}" class="${s==i.value?'on':''} ${s==td?'td':''}">${d}</button>`}
    P.innerHTML=`<div class="dp-h"><b>${DPM[m]} ${y+543}</b><span><button type="button" data-m="-1" aria-label="เดือนก่อน">‹</button><button type="button" data-m="1" aria-label="เดือนถัดไป">›</button></span></div><div class="dp-g">${g}</div><div class="dp-f"><button type="button" class="btn ghost" data-t="1">วันนี้</button>${i.required?'':'<button type="button" class="btn ghost" data-c="1">ล้าง</button>'}</div>`};
  P.onclick=e=>{const x=e.target.closest('button');if(!x)return;e.preventDefault();if(x.dataset.m){v=new Date(v.getFullYear(),v.getMonth()+ +x.dataset.m,1);return draw()}
    if(x.dataset.d)return pick(x.dataset.d);if(x.dataset.t)return pick(ymd(new Date()));if(x.dataset.c)return pick('')};
  draw()}
function stpUp(){document.querySelectorAll('input[data-stp]').forEach(i=>{const n=i.nextElementSibling;if(n&&n.classList.contains('stp'))return;
  const s=document.createElement('span');s.className='stp';s.innerHTML='<button type="button" data-d="-1" aria-label="ลด">−</button><button type="button" data-d="1" aria-label="เพิ่ม">+</button>';
  s.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const st=+i.dataset.stp||1,mn=+i.min||1,mx=+i.max||100,v=+i.value||0;
    const x=b.dataset.d>0?Math.floor(v/st+1)*st:Math.ceil(v/st-1)*st;i.value=Math.min(mx,Math.max(mn,x));i.dispatchEvent(new Event('input',{bubbles:true}))};i.after(s)})}
