function metrics(){
  function maturity(day,term,unit){
    const d=new Date(day+'T00:00:00Z'), n=d.getUTCDate()
    if(unit==='d')d.setUTCDate(n+term)
    else {
      d.setUTCDate(1)
      d.setUTCMonth(d.getUTCMonth()+term)
      const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()
      d.setUTCDate(Math.min(last,n))
    }
    return d.toISOString().slice(0,10)
  }
  function interest(r){return r.kind==='fixed'?Math.round(r.amount*r.rate*r.term/(100*(r.unit==='m'?12:365))):0}
  function sum(rows){
    const totals={assets:0,saved:0,interest:0,amount:0,cop:0}
    for(const r of rows){
      if(r.kind==='plan')continue
      if(r.kind==='fx'){totals.cop+=r.cop;totals.amount+=r.amount;continue}
      totals.assets+=r.amount
      if(r.kind!=='fund')totals.saved+=r.amount
      totals.interest+=interest(r)
    }
    return totals
  }
  return {sum,maturity,interest}
}
function validate(r){
  const money=n=>Number.isSafeInteger(n)&&n>0&&n<=99999999999999
  const str=(s,len=60)=>typeof s==='string'&&s.trim().length>0&&s.length<=len
  if(!r||typeof r!=='object')return false
  if(r.kind==='plan')return money(r.goal)&&money(r.monthly)
  if(!money(r.amount)||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!(r.date>='1900-01-01'&&r.date<='9900-12-31')||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)return false
  if(r.kind==='fx')return money(r.cop)&&str(r.from)&&str(r.to)&&str(r.channel)
  if(!str(r.platform)||typeof r.note!=='string'||r.note.length>300)return false
  if(['cash','fund'].includes(r.kind))return true
  return r.kind==='fixed'&&Number.isInteger(r.term)&&r.term>0&&(r.unit==='d'?r.term<=36500:r.unit==='m'&&r.term<=1200)&&Number.isFinite(r.rate)&&r.rate>=0&&r.rate<=100
}

function scene(){
  let seed=329
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
  function ridge(points,start,end,n,opacity){
    const id='m'+n
    let d='M0 200'
    function segment(a,b,c,e,depth){
      if(depth===0){d+=' L'+c.toFixed(1)+' '+e.toFixed(1);return}
      let mid=(a+c)/2, height=(b+e)/2+(rnd()-.5)*Math.min(13,(c-a)*.29)
      segment(a,b,mid,height,depth-1);segment(mid,height,c,e,depth-1)
    }
    let x=0,y=170
    for(const [xx,yy] of points){segment(x,y,xx,yy,6);x=xx;y=yy}
    return '<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+start+'"/><stop offset="1" stop-color="'+end+'"/></linearGradient><path opacity="'+opacity+'" d="'+d+' L800 200Z" fill="url(#'+id+')"/>'
  }
  let s='<svg aria-hidden="true" class="scene" viewBox="0 0 800 280" preserveAspectRatio="none"><defs><linearGradient id="sky" x2="0.1" y2="1"><stop stop-color="#9bcbff"/><stop offset=".65" stop-color="#ecf7ff"/><stop offset="1" stop-color="#b0d5ff"/></linearGradient><linearGradient id="water" x2="0.1" y2="1"><stop stop-color="#ceeaff"/><stop offset=".55" stop-color="#96c8ff"/><stop offset="1" stop-color="#72acfc"/></linearGradient><linearGradient id="mist"><stop stop-color="#eff6ff"/><stop offset=".32" stop-color="#eff6ff" stop-opacity=".95"/><stop offset=".77" stop-color="#e3f3ff" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop stop-color="white" stop-opacity=".95"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs><rect width="800" height="280" fill="url(#sky)"/><ellipse cx="566" cy="119" rx="181" ry="111" fill="url(#glow)"/><circle cx="568" cy="109" r="34" fill="#fffef8"/>'
  s+=ridge([[320,115],[386,141],[447,109],[500,133],[548,124],[582,137],[674,92],[704,109],[777,63],[800,72]],'#88b9ef','#eaf8ff',1,.66)
  s+=ridge([[277,134],[388,150],[450,130],[537,164],[587,145],[635,139],[709,106],[752,114],[800,89]],'#619ee1','#d6eeff',2,.8)
  s+=ridge([[260,145],[325,125],[369,131],[419,149],[470,157],[512,178],[575,177],[675,157],[748,125],[800,115]],'#4186d7','#bbe1ff',3,.74)
  s+=ridge([[335,146],[385,165],[445,175],[502,194],[575,193],[669,176],[734,162],[800,132]],'#367bce','#8fc3fa',4,.93)
  s+=ridge([[330,162],[421,194],[555,202],[660,199],[692,189],[744,181],[800,161]],'#296dc2','#518edb',5,1)
  s+='<path fill="url(#water)" d="M0 200H800V280H0Z"/>'
  for(let i=0;i<280;i++){
    const x=300+rnd()*510,y=201+78*rnd()
    s+='<rect x="'+(x|0)+'" y="'+y.toFixed(1)+'" width="'+(3+rnd()*44|0)+'" height="'+(.3+rnd()).toFixed(1)+'" rx="1" fill="'+(rnd()<.75?'#fff':'#508fe0')+'" opacity="'+(.08+rnd()*.32).toFixed(2)+'"/>'
  }
  for(let i=0;i<31;i++)s+='<path d="M'+(561+rnd()*25|0)+' '+(201+i*2.65)+'h'+(rnd()*22|0)+'" stroke="white" stroke-opacity=".67"/>'
  s+='<g transform="translate(646 214)"><path d="M-29 -6 Q-7 -4 31 -8L24 -1Q0 2 -22 0Z" fill="#194d91"/><path d="M-28 -7Q0 -6 31 -9" fill="none" stroke="white" stroke-width="2"/><path d="M2 -83V-6" stroke="#416fa3" stroke-width="1.3"/><path d="M0 -81Q-7 -47 -35 -14L0 -12Z" fill="white"/><path d="M5 -66Q24 -38 26 -14L5 -12Z" fill="#f9fcff"/><path d="M5 -66L5 -12L12 -13Q11 -43 5 -66" fill="#d7eafa"/><path d="M2 -84L-11 -79L2 -77" fill="#317cf2"/><path d="M-32 2L29 2M-24 5H14M-10 8H21" stroke="#4e92da" stroke-opacity=".56" stroke-width="1.5"/></g>'
  for(let i=0;i<15;i++)s+='<path d="M'+(625+rnd()*18|0)+' '+(225+i*2.1)+'h'+((1-i/17)*28|0)+'" stroke="#fff" stroke-width="1.6" opacity=".42"/>'
  return s+'<rect width="800" height="280" fill="url(#mist)"/><g fill="none" stroke="#4376af" stroke-linecap="round" stroke-width="1.55"><path d="M487 66q6 0 9 5 3-7 10-8M518 47q5 0 7 4 3-5 8-6M527 80q4 0 6 3 2-4 6-5"/></g></svg>'
}
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const {sum,maturity,interest}=metrics()
const paths={
eye:'M2 12Q12 -4 22 12Q12 28 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
off:'M3 3l18 18M9 5q7-2 13 7l-3 4M6 6l-4 6q6 9 14 6M10 10l4 4',
down:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6 6 18',chev:'M6 9l6 6 6-6',
date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
bank:'M2 8l10-5 10 5H2M5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
type:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
fx:'M3 7h17l-4-4M21 17H4l4 4',fixed:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
cash:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8M21 12h-5a2 2 0 0 0 0 4h5Z',
fund:'M3 20h18M5 16v-5m6 5V7m7 9V3',edit:'M4 16l12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M17 7V4l3-2v3h3l-3 3z',
more:'M5 12h.1M12 12h.1m7 0h.1'}
function I(n,size=18){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='more'?3.5:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`}
function esc(v){return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
function dateStr(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const kinds={fx:'换汇',fixed:'定期存款',cash:'活期存款',fund:'稳健理财'}
let all=[],demo=null,busy=false,loading=true,error='',masked=localStorage.getItem('mask')==='yes',page=1,filter={},view
const data=()=>demo||all,plan=()=>data().find(r=>r.kind==='plan'), rows=()=>data().filter(r=>r.kind!=='plan')
const fmt=(n,p=2)=>n.toLocaleString('zh-CN',{minimumFractionDigits:p,maximumFractionDigits:p})
const money=(n,d=2)=>masked?'••••••':'¥'+fmt(n/100,d)
const short=n=>money(n,n%100?2:0)
const cop=n=>masked?'••••••':fmt(n/100,n%100?2:0)+' COP'
const dateLabel=s=>s.replaceAll('-','.')
const pct=(v,g)=>g?Math.min(100,Math.floor(v*1000/g)/10):0
const kindBadge=k=>`<div class="badge ${k}">${I(k,19)}</div>`
const landscape=scene()
const dialog=$('dialog'),form=$('#modal')
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2700)}
let db=null,logged=false,authMessage='',configured=false
const config=window.YUCUN
const redirect='https://supermanlan.github.io/yucun/'
function login(){
 document.body.classList.add('signedout')
 $('#records').replaceChildren()
 $('#demo').replaceChildren()
 $('.tools').hidden=true
 $('#summary').innerHTML=`<section class="signin"><div class="lake">${landscape}</div>
 <div class="access"><h1>我的私人账本</h1>
 <p>${configured?'用绑定的邮箱获取登录链接，在同一浏览器中打开邮件链接即可登录。':'当前为体验版，仅使用虚构数据。退出或刷新后清空修改。'}</p>
 ${configured?'<form id="loginForm"><label>邮箱地址<input type="email" name="email" autocomplete="email" required placeholder="name@example.com"></label><button class="primary">发送登录链接</button></form>':''}
 <p id="loginMsg" role="status">${esc(authMessage)}</p>
 <button type="button" id="tour" class="${configured?'link':'primary'}">体验示例账本</button></div></section>`
 $('#tour').onclick=()=>{loading=false;error='';startDemo()}
 if(!configured)return
 $('#loginForm').onsubmit=async e=>{
   e.preventDefault()
   const btn=$('#loginForm button'), msg=$('#loginMsg')
   btn.disabled=true;msg.textContent='正在请求登录链接…'
   try{
     const {error}=await db.auth.signInWithOtp({email:e.target.elements.email.value.trim(),options:{shouldCreateUser:true,emailRedirectTo:redirect}})
     msg.textContent=error?'发送失败，请检查邮箱是否已绑定，也可能触发了发送频率限制。':'请在当前浏览器打开邮件中的登录链接。'
   }catch{msg.textContent='发送失败，请检查网络。'}
   finally{btn.disabled=false}
 }
}
function lock(){
 seq++;logged=false;all=[];demo=null;filter={};error='';loading=false
 if(dialog.open)dialog.close()
 form.replaceChildren();login()
}
async function boot(){
 if(!config||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.url)||!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(config.key))return login()
 $('#summary').innerHTML='<div class="waiting">正在连接私人账本…</div>'
 try{
  await new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js'
    s.onload=resolve;s.onerror=reject;document.head.appendChild(s)
  })
  db=window.supabase.createClient(config.url,config.key,{auth:{flowType:'pkce',detectSessionInUrl:false,storageKey:'yucun-'+new URL(config.url).hostname}})
  configured=true
  const params=new URLSearchParams(location.search)
  if(params.has('code')){
   history.replaceState(null,'',redirect)
   const result=await db.auth.exchangeCodeForSession(params.get('code'))
   if(result.error)authMessage='链接失效，请在同一浏览器重新申请并打开。'
  }
  const {data:{session}}=await db.auth.getSession()
  db.auth.onAuthStateChange((evt)=>{if(evt==='SIGNED_OUT')lock()})
  if(!session)return login()
  logged=true;navigate();refresh()
 }catch{authMessage='连接失败，请检查网络并刷新页面。';login()}
}
async function logout(){
 if(busy)return
 try{const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;lock()}
 catch{if(dialog.open)$('#err').textContent='退出失败，请检查网络后重试。'}
}
function readRow(r){
 if(!validate(r.body)||!(r.id==='plan'?r.body.kind==='plan' : /^[a-f0-9-]{36}$/.test(r.id)&&r.body.kind!=='plan'))throw Error('记录格式错误')
 return {...r.body,id:r.id,rev:r.rev}
}
async function api(method='GET',data){
 if(!logged)throw Error('请重新登录')
 const table=()=>db.from('yucun_entries')
 const cols='id,rev,body'
 if(method==='GET'){
  const rows=[]
  for(let i=0;;){
    const {data,error,count}=await table().select(cols,{count:'exact'}).order('id').range(i,i+499)
    if(error||count==null)throw Error('读取失败')
    rows.push(...data.map(readRow));i+=data.length
    if(i>=count)return rows
    if(!data.length)throw Error('记录读取不完整')
  }
 }
 const {id,rev,...body}=data
 let query=method==='POST'?table().insert({id,body}):(method==='PUT'?table().update({body}):table().delete()).eq('id',id).eq('rev',rev)
 const result=await query.select(cols).maybeSingle()
 if(result.error?.code==='23505'||(!result.error&&!result.data))throw Error('记录已变动，请刷新后重试。')
 if(result.error)throw Error('保存失败，请检查账号权限和网络。')
 return readRow(result.data)
}
async function refresh(){
 if(busy||demo||!logged)return
 const ticket=++seq
 try{const ret=await api();if(ticket!==seq)return;all=ret;error=''}
 catch{if(ticket!==seq)return;error='暂时无法读取云端账本，请检查网络后重试。'}
 loading=false;paint()
}
let seq=0
function navigate(){view=location.hash.slice(1);if(!['fx','savings','plan'].includes(view))view='home';filter={};page=1;paint()}
function paint(){
 document.body.classList.toggle('signedout',!logged&&!demo)
 if(!logged&&!demo)return login()
 $('.tools').hidden=false
 $$('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+view))
 $('#demo').innerHTML=demo?'<div class="banner">示例模式 · 修改不会保存<button data-do="exit">退出示例</button></div>':''
 $('#export').innerHTML=I('down',21)
 if(loading||error){
  $('#summary').innerHTML='<div class="waiting">'+(error?error+'<button data-do="retry">重新加载</button>':'正在读取账本…')+'</div>';$('#records').innerHTML='';return
 }
 const r=rows(),t=sum(r),p=plan(),q=pct(t.saved,p?.goal)
 const title={home:'资产总览',savings:'存款明细',fx:'换汇记录',plan:'存款计划'}[view]
 const fx=view==='fx',pv=view==='plan'
 const heading=`<div class="heading"><h1>${title}<button class="icon" data-do="mask" aria-label="${masked?'显示金额':'隐藏金额'}" title="${masked?'显示金额':'隐藏金额'}">${I(masked?'off':'eye',21)}</button></h1><button class="primary" data-do="add">${I('plus',20)}${fx?'新增换汇':view==='savings'?'新增存款':pv?'存入一笔':'新增记录'}</button></div>`
 const main=fx?cop(t.cop):money(t.assets)
 const sub=fx?[['累计到账',money(t.amount)],['综合汇率',masked?'••••':t.amount?fmt(t.cop/t.amount)+' COP/元':'—']]:[['已存金额',money(t.saved)],['预计利息',money(t.interest)]]
 const hero=`<section class="hero">${landscape}<div class="heroContent"><div class="label">${fx?'累计支出':'总资产 (CNY)'}<button data-do="info" aria-label="统计说明">${I('info',16)}</button></div><strong class="big ${main.length>13?'smaller':''}">${main.replace('¥','<b>¥</b>')}</strong><div class="sub">${sub.map(([a,b])=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>').join('')}</div></div></section>`
 const card=`<section class="plan"><div class="line"><h2>存款计划</h2><button class="link" data-do="plan">${I(p?'edit':'plus',16)}${p?'编辑计划':'设置计划'}</button></div><div class="planbody"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#eaf1fb" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="#277bfa" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="${q} 100" transform="rotate(-90 60 60)"/></svg><div><strong>${masked?'••':q+'%'}</strong><span>完成度</span></div></div><div class="metrics">${[['每月计划',p?.monthly],['累计已存',t.saved],['目标金额',p?.goal]].map(([a,b])=>'<div><span>'+a+'</span><strong>'+(b==null?'未设置':short(b))+'</strong></div>').join('')}</div></div></section>`
 $('#summary').innerHTML=heading+`<div class="cards ${fx?'single':''}">${hero}${fx?'':card}</div>`
 if(pv){
   const month=dateStr().slice(0,7),now=sum(r.filter(x=>x.date.startsWith(month))).saved,left=p?Math.max(0,p.goal-t.saved):0
   $('#records').innerHTML=`<section class="box roadmap"><div class="line"><h2>本月进度</h2><span>${month.replace('-',' 年 ')} 月</span></div><h3>${money(now)} <small>/ ${p?short(p.monthly):'未设置'}</small></h3><progress max="100" value="${pct(now,p?.monthly)}"></progress><p>${!p?'设置每月计划和目标金额后，即可跟踪存款进度。':masked?'金额已隐藏':(now>=p.monthly?'已完成本月计划':'本月还需存入 '+short(p.monthly-now))+'。'+(left?'距离总目标还差 '+short(left)+'，按每月计划还需 '+Math.ceil(left/p.monthly)+' 个月。':'已达到总目标。')}</p><p>累计已存包括全部定期和活期本金。本月进度按存入日期统计，修改或删除存款后自动更新。</p>${p?'<button class="danger" data-do="removePlan">删除计划</button>':''}</section>`
 }else list()
}
function platforms(r){return r.kind==='fx'?[r.from,r.to,r.channel]:[r.platform]}
function unique(arr){return [...new Set(arr)].sort((a,b)=>a.localeCompare(b,'zh-CN'))}
function options(items,v){return items.map(([s,t])=>`<option value="${esc(s)}" ${v===s?'selected':''}>${esc(t)}</option>`).join('')}
function filterBox(key,icon,label,items){
 return `<label class="filter ${filter[key]?'picked':''}">${I(icon,16)}<select aria-label="${label}" data-filter="${key}">${options([['',label],...items],filter[key])}</select>${I('chev',14)}</label>`
}
function list(){
 const fx=view==='fx',savings=view==='savings',src=rows().filter(r=>fx?r.kind==='fx':!savings||r.kind!=='fx')
 const now=dateStr(),f=filter
 const matches=src.filter(r=>(!f.kind||f.kind===r.kind)&&(!f.platform||platforms(r).includes(f.platform))&&
 (!f.date||(f.date==='month'?r.date.startsWith(now.slice(0,7)):f.date==='year'?r.date.startsWith(now.slice(0,4)):(!f.start||r.date>=f.start)&&(!f.end||r.date<=f.end)))).sort((a,b)=>b.date.localeCompare(a.date))
 const max=Math.max(1,Math.ceil(matches.length/10))
 page=Math.max(1,Math.min(page,max))
 const active=f.date||f.kind||f.platform,tot=sum(matches)
 const filters=filterBox('date','date','全部时间',[['month','本月'],['year','今年'],['custom','自定义日期']])+filterBox('platform','bank','全部平台',unique(src.flatMap(platforms)).map(x=>[x,x]))+(fx?'':filterBox('kind','type','全部类型',Object.entries(kinds).filter(([k])=>!savings||k!=='fx')))
 const head=fx?['日期','支出 / 收入渠道','支出金额','到账金额','换汇渠道','操作']:savings?['类型','存入日期','平台','本金','预计利息 / 到期日','操作']:['类型','日期','平台 / 渠道','金额 (CNY)','详情','操作']
 const body=matches.slice((page-1)*10,page*10).map(r=>{
   const x=r.kind==='fx',fixed=r.kind==='fixed',due=fixed?maturity(r.date,r.term,r.unit):''
   const detail=fixed?(savings?money(interest(r))+'<small>'+dateLabel(due)+' 到期</small>':r.term+(r.unit==='m'?' 个月':' 天')+' · '+r.rate+'%')+(due<=now?'<small class="due">已到期</small>':''):x?cop(r.cop):esc(r.note)||'—'
   const dest=x?esc(r.from)+' → '+esc(r.to):esc(r.platform)
   const date=dateLabel(r.date)
   return `<div class="row entry" data-id="${r.id}" role="button" tabindex="0">
   <div class="what">${kindBadge(r.kind)}<div>${fx?date:kinds[r.kind]}<small class="mobile">${dest}</small></div></div>
   <div class="desktop">${fx?dest:date}</div><div class="desktop">${fx?cop(r.cop):dest}</div>
   <div class="value">${money(r.amount)}<small class="mobile">${fx?cop(r.cop):date}</small></div><div class="desktop detail">${fx?esc(r.channel):detail}</div>
   <button aria-label="查看和编辑记录" class="icon">${I('more',20)}</button></div>`
 }).join('')
 const empty=active?'<p>没有符合条件的记录</p><button class="link" data-do="reset">清除筛选</button>':`
 <svg width="102" height="85" viewBox="0 0 106 88" aria-hidden="true"><defs><linearGradient id="paper" x2=".2" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e0ecff"/></linearGradient><linearGradient id="pocket" x2=".1" y2="1"><stop stop-color="#94c7ff"/><stop offset="1" stop-color="#478ef8"/></linearGradient></defs><ellipse cx="53" cy="80" rx="43" ry="5" fill="#eff4fc"/><g transform="rotate(-9 53 46)"><rect x="17" y="21" width="71" height="55" rx="10" fill="#4986de"/><rect x="21" y="25" width="65" height="37" rx="6" fill="#cde2ff"/><g transform="rotate(19 50 40)"><rect x="34" y="6" width="47" height="58" rx="6" fill="url(#paper)" stroke="#c9defe"/><path d="M44 18h20m-20 8h28m-28 8h15" fill="none" stroke="#a3c9fa" stroke-width="3" stroke-linecap="round"/></g><rect x="17" y="36" width="73" height="42" rx="9" fill="url(#pocket)"/><rect x="67" y="49" width="26" height="15" rx="6" fill="#e6f2ff"/><circle cx="74" cy="56.5" r="3" fill="#5899ff"/></g></svg>
 <p>还没有${fx?'换汇':savings?'存款':'资金'}记录</p><div><button class="link" data-do="add">新增第一笔记录</button>${!demo&&!data().length?'<button class="demoLink" data-do="demo">查看示例</button>':''}</div>`
 $('#records').innerHTML=`<section class="box"><div class="line toolbar"><h2>${fx?'换汇明细':savings?'全部存款':'资金记录'}</h2><div class="filters">${filters}</div></div>
 ${active?`<div class="applied">${f.date==='custom'?'<label>从 <input type="date" data-filter="start" value="'+esc(f.start)+'"></label><label>到 <input type="date" data-filter="end" value="'+esc(f.end)+'"></label>':''}<span>${matches.length} 笔${!fx?' · 资产 '+money(tot.assets)+' · 预计利息 '+money(tot.interest):''}${!savings?' · 换汇到账 '+money(tot.amount):''}</span><button data-do="reset" class="link">重置</button></div>`:''}
 <div class="row tablehead">${head.map(a=>'<div>'+a+'</div>').join('')}</div>${body||'<div class="empty">'+empty+'</div>'}
 ${body?'<div class="pages">共 '+matches.length+' 笔'+(max>1?'<button data-do="prev" '+(page===1?'disabled':'')+'>上一页</button>'+page+' / '+max+'<button data-do="next" '+(page===max?'disabled':'')+'>下一页</button>':'')+'</div>':''}</section>`
}
function pop(title,content,footer='',onsubmit=null){
 form.oninput=null
 form.innerHTML=`<div class="line"><h2>${title}</h2><button type="button" class="icon" aria-label="关闭" data-do="close">${I('close',21)}</button></div>${content}<p id="err" role="alert"></p>${footer?'<div class="foot">'+footer+'</div>':''}`
 form.onsubmit=e=>{e.preventDefault();if(!busy&&onsubmit)onsubmit()}
 if(!dialog.open)dialog.showModal()
}
async function save(method,r){
 if(busy)return
 ++seq;busy=true
 const tmp=demo,stamp=seq
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
  const result=tmp?{...r,rev:Date.now()}:await api(method,r)
  if(stamp!==seq)return
  const updated=(tmp||all).filter(it=>it.id!==r.id)
  if(method!=='DELETE')updated.unshift(result)
  if(tmp)demo=updated;else all=updated
  dialog.close();filter={};page=1;paint()
  toast((tmp?'示例 · ':'')+(method==='DELETE'?'已删除':'已保存'))
 }catch(e){if($('#err'))$('#err').textContent=e.message}
 finally{busy=false;form.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function confirmRemove(r){
 pop('确认删除'+(r.kind==='plan'?'计划':'记录')+'？','<p>'+(r.kind==='plan'?'只删除计划设置，保留所有资金记录。':dateLabel(r.date)+' · '+kinds[r.kind]+' · '+money(r.amount)+'<br>删除后无法恢复，汇总金额将同步更新。')+'</p>','<button type="button" data-do="close">取消</button><button class="primary red">确认删除</button>',()=>save('DELETE',{id:r.id,rev:r.rev}))
}
function editor(r={},initial){
 const editing=!!r.rev, isPlan=initial==='plan'
 const key=r.id||(isPlan?'plan':crypto.randomUUID())
 const kind=r.kind||initial||(view==='fx'?'fx':'fixed')
 const opts=Object.entries(kinds).filter(([k])=>view==='home'||(view==='fx'?k==='fx':k!=='fx'))
 let draft={...r,kind}
 const places=unique(rows().flatMap(x=>x.kind==='fx'?[x.from,x.to]:[x.platform]))
 const routes=unique(rows().filter(x=>x.kind==='fx').map(x=>x.channel))
 const datalist=(id,list)=>'<datalist id="'+id+'">'+list.map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist>'
 const remove=editing?'<button type="button" class="danger" id="delete">'+I('trash',16)+'删除</button>':''
 pop((editing?'编辑':'新增')+(isPlan?'存款计划':view==='fx'?'换汇':'记录'),
 (isPlan||opts.length===1?'':'<div class="segments">'+opts.map(([k,v])=>'<button type="button" data-kind="'+k+'">'+v+'</button>').join('')+'</div>')+
 '<div id="fields"></div>'+datalist('places',places)+datalist('routes',routes),remove+'<button type="button" data-do="close">取消</button><button class="primary">保存'+(isPlan?'计划':'记录')+'</button>',submit)
 if(editing)$('#delete').onclick=()=>confirmRemove(r)
 function field(label,name,ph='',type='text',extra=''){
   const val=draft[name]??''
   const input=type==='money'||type==='rate'?'number':type
   const valstr=type==='money'&&val!==''?val/100:val
   return `<label>${label}<input name="${name}" type="${input}" value="${esc(valstr)}" placeholder="${esc(ph)}" ${name==='note'?'maxlength="300"':'required'} ${type==='money'?'min="0.01" step="0.01" max="999999999999.99" inputmode="decimal"':type==='rate'?'min="0" max="100" step="0.0001" inputmode="decimal"':type==='text'&&name!=='note'?'maxlength="60"':''} ${extra}></label>`
 }
 function fields(){
   const k=draft.kind
   $$('[data-kind]').forEach(b=>b.classList.toggle('chosen',b.dataset.kind===k))
   const amount=field(k==='fx'?'实际到账 (CNY)':'金额 (CNY)','amount','0.00','money')
   const place=(name,label,ph)=>field(label,name,ph,'text','list="places"')
   draft.date??=dateStr()
   draft.term??=12;draft.unit??='m'
   let html=''
   if(isPlan)html=field('每月计划存入 (CNY)','monthly','0.00','money')+field('目标金额 (CNY)','goal','0.00','money')
   else {
     if(k==='fx')html='<div class="pair">'+field('支出金额 (COP)','cop','0.00','money')+amount+'</div><div class="pair">'+place('from','支出渠道','如 BBVA')+place('to','收入渠道','如 网商银行')+'</div>'+field('换汇渠道','channel','如 Global66','text','list="routes"')
     else html=amount+place('platform','存款平台','银行或理财平台')
     html+=field(k==='fx'?'换汇日期':'存入日期','date','','date','min="1900-01-01" max="9900-12-31"')
     if(k==='fixed')html+='<div class="pair"><div class="term">'+field('期限','term','','number','min="1" max="36500" step="1"')+'<select aria-label="期限单位" name="unit">'+options([['m','个月'],['d','天']],draft.unit)+'</select></div>'+field('年利率 (%)','rate','如 1.70','rate')+'</div>'
     if(k!=='fx')html+=field('备注（选填）','note','添加备注')
   }
   $('#fields').innerHTML=html+'<div id="calc"></div>';calc()
 }
 function read(){
  const obj={kind:draft.kind}
  for(const [key,value] of new FormData(form)){
    obj[key]=['monthly','goal','amount','cop'].includes(key)?Math.round(Number(value)*100):['rate','term'].includes(key)?Number(value):value.trim()
  }
  return obj
 }
 function calc(){
  const a=read()
  let message=''
  if(a.kind==='fx'&&a.cop&&a.amount)message='实际汇率　1 CNY = '+fmt(a.cop/a.amount)+' COP'
  if(a.kind==='fixed'&&a.date&&a.term>0&&a.term<=(a.unit==='m'?1200:36500)&&a.date<'9901')message='到期日　'+dateLabel(maturity(a.date,a.term,a.unit))+'<br>预计利息　'+(form.elements.namedItem('rate').value&&a.amount?'¥'+fmt(interest(a)/100):'—')
  if(isPlan){const saved=sum(rows()).saved;message='累计已存 '+money(saved)+'，由活期和定期本金自动汇总。'+(a.goal&&!masked?'<br>当前进度 '+pct(saved,a.goal)+'%':'')}
  $('#calc').innerHTML=message
 }
 function submit(){
  const a=read()
  if(!validate(a)){$('#err').textContent='请检查必填项，期限最长为 100 年。';return}
  save(editing?'PUT':'POST',{...a,id:key,rev:r.rev})
 }
 form.oninput=calc
 $$('[data-kind]').forEach(b=>b.onclick=()=>{
  draft={...draft,...read(),kind:b.dataset.kind}
  if(!draft.amount)delete draft.amount
  fields()
 })
 fields()
}
function startDemo(){
 function date(days){let d=new Date();d.setDate(d.getDate()-days);return dateStr(d)}
 demo=[
 {kind:'fx',from:'BBVA',to:'建设银行',cop:500000000,amount:963350,channel:'Global66',date:date(0)},
 {kind:'fixed',platform:'建设银行',amount:2000000,term:36,unit:'m',rate:1.7,date:date(1)},
 {kind:'cash',platform:'网商银行',amount:1540000,date:date(4),note:'日常备用金'},
 {kind:'fund',platform:'招商银行',amount:1200000,date:date(9),note:'低波动理财'},
 {kind:'fixed',platform:'苏商银行',amount:6000000,term:24,unit:'m',rate:1.65,date:date(32)},
 {kind:'plan',goal:15000000,monthly:1000000}
 ].map(r=>({note:'',...r,id:r.kind==='plan'?'plan':crypto.randomUUID(),rev:1}))
 navigate()
}
function download(){
 const lines=[['类型','日期','平台','人民币金额','支出比索','支出渠道','收入渠道','换汇渠道','期限','年利率(%)','预计利息','到期日','备注','每月计划','目标金额']]
 for(const r of data()){
  const f=r.kind==='fixed'
  lines.push([kinds[r.kind]||'存款计划',r.date,r.platform,r.amount/100||'',r.cop/100||'',r.from,r.to,r.channel,f?r.term+(r.unit==='m'?'个月':'天'):'',r.rate,f?interest(r)/100:'',f?maturity(r.date,r.term,r.unit):'',r.note,r.monthly/100||'',r.goal/100||''])
 }
 const csv=lines.map(row=>row.map(cell=>{let s=String(cell??'');if(/^[\s]*[=+@\-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
 link.download=(demo?'示例-':'')+'余存-'+dateStr()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
const actions={
 add:()=>editor(),plan:()=>editor(plan()||{},'plan'),removePlan:()=>confirmRemove(plan()),
 mask:()=>{masked=!masked;localStorage.setItem('mask',masked?'yes':'no');paint()},
 next:()=>{page++;list()},prev:()=>{page--;list()},reset:()=>{page=1;filter={};list()},
 demo:()=>{dialog.close();startDemo()},exit:()=>{dialog.close();demo=null;navigate();refresh()},
 retry:refresh,close:()=>dialog.close(),
 info:()=>pop('统计说明','<p>总资产为全部定期、活期本金和稳健理财记录金额之和。换汇只记录流向，不会重复计入资产。</p><p>已存金额与计划进度只统计定期和活期本金。预计利息按单利估算，月数除以 12，天数除以 365，不计入总资产。</p><p>综合汇率为累计支出比索除以累计到账人民币。筛选只影响记录列表和筛选小计。</p><p>到期后保留原记录，转存或取出时请更新原有存款，避免重复记账。</p>'),
 logout,account:()=>pop('个人账本','<p>余存 · 私人账本</p><p>正式记录保存在云端，使用同一账号登录即可查看。示例数据仅在当前页面有效。</p>',(!demo?'<button class="danger" type="button" data-do="logout">退出登录</button>':'')+'<button type="button" data-do="info">统计说明</button><button type="button" class="primary" data-do="'+(demo?'exit':'demo')+'">'+(demo?'退出示例':'查看示例')+'</button>'),
 export:()=>{if(!data().length)return toast('暂无可导出的记录');pop('导出账本','<p>导出全部'+(demo?'示例':'')+'记录和存款计划，CSV 文件包含未隐藏的金额，请妥善保管。</p>','<button type="button" data-do="close">取消</button><button class="primary">导出 CSV</button>',()=>{download();dialog.close()})}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do],#export,#account'),row=e.target.closest('[data-id]')
 if(b&&!busy){const k=b.dataset.do||b.id;if((loading||error)&&!['retry','account','logout','close','info','demo'].includes(k))return;actions[k]?.()}
 else if(row&&!busy)editor(data().find(r=>r.id===row.dataset.id))
})
document.addEventListener('keydown',e=>{if(e.target.matches('[data-id]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
document.addEventListener('change',e=>{const key=e.target.dataset.filter;if(key){filter[key]=e.target.value;if(key==='date'){delete filter.start;delete filter.end}page=1;list()}})
dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
dialog.addEventListener('close',()=>{form.oninput=null})
window.addEventListener('hashchange',navigate)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dialog.open)refresh()})
boot()
