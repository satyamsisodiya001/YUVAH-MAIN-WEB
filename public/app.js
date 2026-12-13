const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
async function api(path,body){
  const r=await fetch('/api/'+path,body&&{method:'POST',body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({error:'Server unavailable. Try again in a minute.'}));
  if(!r.ok) throw Error(j.error); return j;
}
// field syntax: name, * required, ~ long text, @ date, :choices
const STATES='Bihar,Jharkhand,Uttar Pradesh,Madhya Pradesh,Haryana,Punjab,Delhi,Uttarakhand,Himachal Pradesh,Chhattisgarh,Odisha,Other';
const FORMS={inquiries:`name*|phone*|state*:${STATES}|course*:B.Tech,MBA,BBA,BCA,MCA,LLB,BA LLB,B.Pharm,Other|requirement*:College Admission,Student Hostel / PG,Both|message~`,
internships:'name*|phone*|email*|college*|course_year*|track*:BBA / MBA,B.Tech / BCA,LLB / BA LLB|link|motivation~',
partners:'name*|phone*|organisation*|type*:Hostel owner,College,Consulting agency|message~'};
function fields(spec,v={}){return spec.split('|').map(s=>{
  const [head,list]=s.split(':'), k=head.replace(/[*~@]/g,''), a=`name="${k}" ${head.includes('*')?'required':''}`;
  const c=list?`<select ${a}><option value="">Choose</option>${list.split(',').map(o=>`<option ${v[k]===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`
    :head.includes('~')?`<textarea ${a}>${esc(v[k])}</textarea>`
    :`<input ${a} type="${head.includes('@')?'date':'text'}" value="${esc(v[k])}">`;
  return `<label>${k.replace('_',' ')}${c}</label>`}).join('')}
const nav=$('#nav');
if(nav){
  nav.innerHTML='<img src="assets/logo.png" alt="YUVAH logo"><b>YUVAH</b>'+[['index','Home'],['admissions','Admissions'],['hostels','Hostels'],['internships','Internships'],['verify','Verify Certificate'],['contact','Contact']].map(([p,t])=>`<a href="${p}.html">${t}</a>`).join('')+'<a class="btn cta" href="index.html#enquiry">Free Counseling</a>';
  $('footer').innerHTML=`<div class="glass"><b>YUVAH</b>: Youth United for Voice, Awareness &amp; Harmony<br>MSME Registered Enterprise: UDYAM-BR-03-0054426<br>Registered Office: Aurangabad, Bihar | Operations: Greater Noida (Knowledge Park &amp; NCR)<br><a href="mailto:wakeup.yuvah@outlook.com">wakeup.yuvah@outlook.com</a> <span id="social"></span><br>${['about:About Us','partners:Partner With Us','privacy:Privacy Policy','terms:Terms','disclaimer:Disclaimer'].map(x=>{const [p,t]=x.split(':');return `<a href="${p}.html">${t}</a>`}).join(' · ')}</div>`;
}
const form=$('form[data-kind]');
if(form){
  form.innerHTML=fields(FORMS[form.dataset.kind])+'<label><input type="checkbox" name="consent" required>I agree to the <a href="privacy.html">Privacy Policy</a> and to being contacted.</label><button>Send</button><p role="status"></p>';
  form.onsubmit=async e=>{e.preventDefault();const m=form.querySelector('p');try{await api('submit',{kind:form.dataset.kind,data:Object.fromEntries(new FormData(form))});form.reset();m.textContent='Sent. We will contact you soon.'}catch(x){m.textContent=x.message}};
}
let wa='';
const waLink=t=>wa?`https://wa.me/91${wa}?text=${encodeURIComponent(t)}`:'contact.html';
(async()=>{
  if(!nav) return;
  const s=(await api('public?kind=settings').catch(()=>[]))[0]?.data||{}; wa=(s.whatsapp||'').replace(/\D/g,'').slice(-10);
  document.body.insertAdjacentHTML('beforeend',`<a class="btn wa" href="${esc(waLink('Hi YUVAH, I need free guidance for Greater Noida college admission / hostel.'))}">WhatsApp</a>`);
  $('#social').innerHTML=(wa?`· WhatsApp ${wa} `:'')+['instagram','linkedin'].filter(k=>/^https:/.test(s[k])).map(k=>`· <a href="${esc(s[k])}">${k}</a>`).join(' ');
  if($('#notices')){const n=await api('public?kind=notices').catch(()=>[]);
    $('#notices').innerHTML=n.map(({data:d,created_at:c})=>`<p><b>${esc(d.tag)}: ${esc(d.title)}</b> (${new Date(c).toLocaleDateString('en-IN')})<br>${esc(d.message)} ${/^https:/.test(d.link)?`<a href="${esc(d.link)}">Open</a>`:''}</p>`).join('')||'<p>No new notices right now.</p>'}
  if($('#hostels')){const h=await api('public?kind=hostels').catch(()=>[]);
    const show=()=>{$('#hostels').innerHTML=h.filter(({data:d})=>['gender','area','room'].every(k=>!$('#'+k).value||d[k]===$('#'+k).value)).map(({data:d})=>`<div class="glass"><h3>${esc(d.name)}</h3><b>${esc(d.gender)}</b> · ${esc(d.area)} · ${esc(d.room)}<br>Sharing: ${esc(d.sharing)}<br>Rent: ₹${esc(d.rent)} a month<br>${esc(d.amenities)}<br><a class="btn" href="${esc(waLink('Please send a real room video of '+d.name))}">Request Real Room Video on WhatsApp</a></div>`).join('')||'<p>No listings match. Ask us on WhatsApp.</p>'};
    $('#filters').onchange=show; show()}
})();
const v=$('#verify');
if(v){
  const look=async id=>{try{const d=await api('verify?id='+encodeURIComponent(id));
    $('#result').innerHTML=d?`<div class="glass"><h2 style="color:${d.status==='Verified'?'#1F8A70':'#C95B48'}">${esc(d.status).toUpperCase()}</h2>${['cert_id','name','college','role','start','end','summary','issued'].map(k=>`<b>${k.replace('_',' ')}:</b> ${esc(d[k])}<br>`).join('')}Issued by YUVAH, MSME Registered Enterprise (UDYAM-BR-03-0054426)</div>`:'<div class="glass"><h2 style="color:#C95B48">NOT FOUND</h2></div>'}catch(x){$('#result').textContent=x.message}};
  v.onsubmit=e=>{e.preventDefault();look(v.id_.value)};
  const q=new URLSearchParams(location.search).get('id'); if(q){v.id_.value=q;look(q)}
}
