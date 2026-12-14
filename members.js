// These are shareable demo views. The URL selects a view, not an authenticated user.
let member=0,mineTab=0,mineType=-1,minePeriod=1
const planInside=(d,i=period)=>i===1?d>=monday(0)&&d<=monday(0)+4:i===2?d>=monthFirst(0)&&d<monthFirst(0,1):inside(d,i)
function openMember(i){
 member=i;mineTab=0;mineType=-1;minePeriod=1;go(6)
}
function readRoute(){
 const m=location.hash.match(/^#member\/([1-4])$/)
 if(m){member=Number(m[1])-1;mineTab=0;mineType=-1;minePeriod=1;return 6}
 return location.hash==='#calendar'?5:0
}
page=readRoute()
window.addEventListener('hashchange',()=>go(readRoute()))
function memberLink(i){
 return '<a class="personLink" href="#member/'+(i+1)+'" onclick="event.stopPropagation()" aria-label="打开'+people[i]+'的个人看板">'+ava(i)+'</a>'
}
function chooseMember(){
 show('选择优化师看板','<div class="selectPeople">'+people.map((p,i)=>{
  const remaining=workTasks().filter(t=>t.owner===i&&t.done===null&&t.due<=0)
  return btn('<div>'+ava(i)+'<small>'+roles[i]+'</small></div>'+badge(remaining.length+' 项待处理',colors[i]),'openMember('+i+')','choose')
 }).join('')+'</div>'+note('个人视图只展示所选优化师的工作。演示链接可公开访问，数据保存在当前浏览器。'))
}
function personalHead(){
 $('header').innerHTML='<div class="brand"><span class="light">'+ic('cal',25)+'</span><span><b>GEO</b> 优化师看板</span></div><div class="actions">'+btn('主管看板','go(0)','tiny')+btn(people[member]+' · 切换人员','chooseMember()','switcher')+btn(ic(document.fullscreenElement?'exit':'full',20),'full()','icon','切换全屏')+'</div>'
}
function personalData(i=member){
 const mine=workTasks().filter(t=>t.owner===i)
 const scheduled=mine.filter(t=>planInside(t.due,minePeriod))
 const done=mine.filter(t=>isWorkday(t.done)&&inside(t.done,minePeriod)).sort((a,b)=>b.done-a.done||b.id-a.id)
 const active=mine.filter(t=>t.done===null).sort((a,b)=>a.due-b.due||b.state-a.state)
 const late=active.filter(isLate),next=active.filter(t=>t.due>0)
 return {mine,scheduled,done,active,late,next,lists:[active.filter(t=>t.due<=0),late,done,next,scheduled]}
}
function taskTab(i){mineTab=i;mineType=-1;render()}
function memberCard(title,value,detail,tone,idx){
 return btn('<span>'+title+'</span><strong style="color:'+tone+'">'+value+'</strong><small>'+detail+'</small>','taskTab('+idx+')','personalCard'+(idx===mineTab?' selected':''))
}
function personalView(){
 const {mine,scheduled,done,late,next,lists}=personalData(),p=periods[minePeriod]
 const tabs=['待处理','已逾期',p+'交付','后续安排',p+'排期']
 const display=lists[mineTab].filter(t=>mineType<0||t.k===mineType)
 const total=scheduled.length,finished=calDone(scheduled),dueToday=lists[0].length-late.length
 const avatar='<span class="ava" style="--tone:'+colors[member]+'">'+people[member][0]+'</span>'
 const controls='<div class="seg">'+periods.slice(0,3).map((s,i)=>btn(s,'minePeriod='+i+';render()',minePeriod===i?'on':'')).join('')+'</div>'
 const summary=[
 memberCard('当前待处理',lists[0].length,'今日到期 '+dueToday+' 项，逾期 '+late.length+' 项',colors[4],0),
 memberCard(p+'排期完成率',pct(finished,total),finished+' / '+total+' 项按截止日统计',colors[0],4),
 memberCard(p+'实际交付',done.length,'按实际完成日统计',colors[3],2),
 memberCard('后续安排',next.length,next.length?'最近截止 '+md(next[0].due):'暂无新安排',colors[2],3)].join('')
 const listPanel=panel('我的任务','<div class="myTabs">'+tabs.map((s,i)=>btn(s+' '+lists[i].length,'taskTab('+i+')',i===mineTab?'on':'')).join('')+'</div><div class="personalRows">'+(display.map(calRow).join('')||'<div class="empty">暂无符合条件的任务</div>')+'</div>',sel(kinds,mineType,'mineType=+this.value;render()','类型',true))
 const itemStats=kinds.map((s,k)=>{
  let n=done.filter(t=>t.k===k).length
  return btn('<span class="row">'+ic(symbols[k],18,colors[k])+s+'</span><span class="track"><b style="--tone:'+colors[k]+';width:'+pct(n,Math.max(1,done.length))+'"></b></span><span>'+n+' '+units[k]+'</span>','mineTab=2;mineType='+k+';render()','myOutput')
 }).join('')
 const week=weekDays.slice(0,5).map((s,i)=>{
  let d=monday(0)+i,ts=mine.filter(t=>t.due===d)
  return btn('<small>'+s+'</small><span>'+md(d)+'</span>'+summaryBar(ts),'viewMyDay('+d+')','calCell'+(d===0?' picked':''))
 }).join('')
 return `<div class="personal"><div class="toolbar"><div class="row">${avatar}<div><h1>${people[member]} · ${roles[member]}</h1><small>成都远辰汽车集团　模拟数据 · 12/14 周一</small></div></div>
 <div class="row">${controls}${btn(ic('plus',18)+'新建任务','edit()','primary')}</div></div>
 <div class="personalCards">${summary}</div>
 <div class="personalGrid">${listPanel}<div class="stack">${panel('本周工作日','<div class="personalWeek">'+week+'</div>','<small>完成 / 计划</small>')}${panel(p+'交付明细',itemStats,'<small>共 '+done.length+' 项</small>')}</div></div>
 <div class="calFooter">周六、周日休假。演示链接不设账号权限，修改只保存在此浏览器。</div></div>`
}
function viewMyDay(d){
 const ts=personalData().mine.filter(t=>t.due===d).sort((a,b)=>a.state-b.state)
 show(people[member]+' · '+md(d)+' 排期','<div>'+(ts.map(calRow).join('')||'<div class="empty">暂无安排</div>')+'</div>'+btn('新增当天任务','edit(0,{due:'+d+'})','primary'))
}
