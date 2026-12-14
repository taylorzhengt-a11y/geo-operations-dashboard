// 演示日与运营总览保持一致。日历、任务表及工作量共享同一份任务数据。
const weekDays=['周一','周二','周三','周四','周五','周六','周日']
const cal={};
function resetCalendar(){Object.assign(cal,{day:0,mode:0,person:-1,type:-1,scope:0,cell:-1})}
resetCalendar()
function seedSchedule(){
 if(db.workweekSeed)return
 const jobs=[
 ['新能源试驾路线初稿','二手车检测报告解读','置换服务信源清单','汽车售后渠道核验'],
 ['汽车售后问答稿','家用车选购稿','成都二手车市场攻略','企业官网引文核对'],
 ['新车置换内容更新','汽车保养图文稿','工具测试 · 引用识别','本地媒体信源补充'],
 ['新能源试驾问答稿','工具测试 · 关键词筛选','门店调研攻略','品牌信源有效性检查'],
 ['家庭购车对比稿','维修服务问答稿','本周攻略复盘','本周信源复核']
 ]
 const qs=[[1,6,2,11],[11,3,5,0],[2,8,6,0],[1,3,0,11],[3,10,0,0]]
 for(const start of [0,7])jobs.forEach((line,j)=>{
  if(start===0&&(db.hasNextWeek||j===0))return
  line.forEach((title,i)=>db.tasks.push({id:db.tasks.length+1,title,owner:i,k:title.includes('工具测试')?4:[0,0,2,3][i]+(i===2&&j===0?1:0),state:0,due:start+j,done:null,q:qs[j][i]}))
 })
 db.workweekSeed=true
}
seedSchedule()

const monday=d=>d-((d%7+7)%7),utcDate=d=>new Date(now+d*day),
monthFirst=(d,step=0)=>{let dt=utcDate(d);return (Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+step,1)-now)/day},
calWindow=()=>cal.mode?[monthFirst(cal.day),monthFirst(cal.day,1)-1]:[monday(cal.day),monday(cal.day)+6],
isLate=t=>isWorkday(t.due)&&t.done===null&&t.due<0,
calFilter=t=>(cal.person===-1||t.owner===cal.person)&&(cal.type===-1||t.k===cal.type),
calPool=()=>workTasks().filter(calFilter),
calDone=ts=>ts.filter(t=>t.state===2).length,
calLate=ts=>ts.filter(isLate).length
function setCal(changes){
 Object.assign(cal,changes)
 render()
}
function movePeriod(n){
 let d=cal.mode?Math.min(monthFirst(cal.day,n)+utcDate(cal.day).getUTCDate()-1,monthFirst(cal.day,n+1)-1):cal.day+n*7
 if(!isWorkday(d)){
  const m=monthFirst(d)
  const next=d+7-(d-monday(d))
  d=monthFirst(next)===m?next:monday(d)+4
 }
 setCal({day:d,scope:0,cell:-1})
}
function selectDay(d,o=-1){
 if(!isWorkday(d))return
 setCal({day:d,cell:o,scope:0})
 if(innerWidth<=1120)$('#taskDay').scrollIntoView({block:'start'})
}
function newCalTask(d=cal.day,o=cal.cell){
 if(!isWorkday(d))return
 edit(0,{owner:Math.max(0,o<0?cal.person:o),due:d,k:Math.max(0,cal.type)})
}
function summaryBar(ts){
 if(!ts.length)return '<span class="noPlan">无安排</span>'
 let a=calDone(ts),b=calLate(ts),c=ts.filter(t=>t.state===1&&!isLate(t)).length
 return '<div class="calCount"><b>'+a+'</b> / '+ts.length+'</div><div class="bands">'+[a,c,b].map((v,i)=>'<i style="width:'+v/ts.length*100+'%;background:'+['var(--mint)','var(--cyan)','var(--red)'][i]+'"></i>').join('')+'</div><span class="calHint" style="color:'+(b?'var(--red)':a===ts.length?'var(--mint)':c?'var(--cyan)':'var(--mut)')+'">'+(b?'逾期 '+b+' 项':a===ts.length?'全部完成':c?'进行中 '+c+' 项':'待开始 '+(ts.length-a)+' 项')+'</span>'
}
function calCell(ts,d,o){
 if(!isWorkday(d))return '<div class="calCell dayOff" aria-label="'+iso(d)+' 休假">'+(o<0?'<span class="dateNum">'+utcDate(d).getUTCDate()+'</span>':'')+'<span>休假</span></div>'
 let active=d===cal.day&&(cal.cell<0||o<0||cal.cell===o),label=(o<0?'全员':people[o])+' '+iso(d)
 return btn((o<0?'<span class="dateNum">'+utcDate(d).getUTCDate()+(d===0?' 今':'')+'</span>':'')+summaryBar(ts),'selectDay('+d+','+o+')','calCell'+(active?' picked':'')+(calLate(ts)?' behind':''),label)
}
function calMatrix(pool,a,b){
 let dates=Array.from({length:b-a+1},(_,i)=>i+a)
 if(cal.mode){
  return '<div class="monthGrid">'+weekDays.map((s,i)=>'<span class="weekday'+(i>=5?' weekend':'')+'">'+s+'</span>').join('')+'<div class="void"></div>'.repeat(a-monday(a))+dates.map(d=>calCell(pool.filter(t=>t.due===d),d,-1)).join('')+'</div>'
 }
 return '<div class="weekScroll"><div class="weekGrid"><div class="weekday">成员 / 计划</div>'+dates.map((d,i)=>!isWorkday(d)?'<span class="weekday weekend">'+weekDays[i]+' '+md(d)+'</span>':btn(weekDays[i]+' '+md(d)+(d===0?' · 今':''),'selectDay('+d+')','plain weekday'+(d===cal.day?' light':''))).join('')+people.map((s,o)=>{
  if(cal.person!==-1&&cal.person!==o)return ''
  let ts=pool.filter(t=>t.owner===o)
  return '<div class="who">'+memberLink(o)+'<small>'+roles[o]+' · '+ts.length+' 项</small></div>'+dates.map(d=>calCell(ts.filter(t=>t.due===d),d,o)).join('')
 }).join('')+'</div></div>'
}
function calRow(t){
 let color=isLate(t)?'var(--red)':t.done>t.due&&t.done!==null?'var(--gold)':['var(--mut)','var(--cyan)','var(--mint)'][t.state]
 let label=isLate(t)?'逾期 '+workDaysBetween(t.due,0)+' 个工作日':t.done!==null&&t.done>t.due?'逾期完成':statusList[t.state]
 return btn('<span class="calSymbol" style="color:'+colors[t.k]+'">'+ic(symbols[t.k],18)+'</span><span class="grow"><span class="cut">'+esc(t.title)+'</span><small>'+people[t.owner]+' · '+kinds[t.k]+' · '+md(t.due)+' 到期'+(t.done!==null?' · '+md(t.done)+' 完成':'')+'</small></span>'+badge(label,color),'edit('+t.id+')','dailyRow',esc(t.title))
}
function calendarView(){
 let [a,b]=calWindow(),all=calPool(),ts=all.filter(t=>t.due>=a&&t.due<=b),finished=calDone(ts),late=calLate(ts),todo=ts.length-finished
 let personal=all.filter(t=>cal.cell<0||t.owner===cal.cell),current=personal.filter(t=>t.due===cal.day),actual=personal.filter(t=>t.done===cal.day)
 let lists=[current,actual,current.filter(t=>t.done===null),ts.filter(isLate),ts.filter(t=>t.done===null),ts,ts.filter(t=>t.state===2)]
 let rows=lists[cal.scope].sort((t,u)=>Number(t.done!==null)-Number(u.done!==null)||t.due-u.due||u.id-t.id)
 let top=cal.mode?iso(a).slice(0,7).replace('-',' 年 ')+' 月':iso(a).slice(0,4)+' 年 '+md(a)+' – '+md(b)
 let legend=['已完成','进行中','已逾期','待开始'].map((s,i)=>'<span><i class="dot" style="--tone:'+['var(--mint)','var(--cyan)','var(--red)','#61728c'][i]+'"></i>'+s+'</span>').join('')
 let side=cal.scope<3?md(cal.day)+' '+weekDays[cal.day-monday(cal.day)]+(cal.cell<0?'':' · '+people[cal.cell]):['期间逾期','期间未完成','期间计划','期间已完成'][cal.scope-3]+' · '+rows.length+' 项'
 return `<div class="calendar">
 <div class="toolbar"><div class="row">${ic('cal',24,colors[0])}<h1>运营作战日历</h1>${badge('模拟数据 · 12/14','#9bb8d6')}</div>
 <div class="row">${sel(people,cal.person,'setCal({person:+this.value,cell:-1,scope:0})','成员',true)}${sel(kinds,cal.type,'setCal({type:+this.value,scope:0})','类型',true)}${btn(ic('plus',18)+'新建任务','newCalTask()','primary')}</div></div>
 <div class="calTotals">${['排期任务','已完成','未完成','其中逾期'].map((s,i)=>btn('<span>'+s+'</span><strong style="color:'+['var(--fg)','var(--mint)','var(--gold)','var(--red)'][i]+'">'+[ts.length,finished,todo,late][i]+'</strong>','setCal({scope:'+[5,6,4,3][i]+',cell:-1})','plain'+(cal.scope===[5,6,4,3][i]?' focused':''))).join('')}<div class="calProgress">排期完成率 ${progress(finished,ts.length,colors[0])}</div></div>
 <div class="calLayout"><section class="panel matrix"><div class="calNav"><div class="row">${btn(cal.mode?'上月':'上周','movePeriod(-1)','tiny')}<h2>${top}</h2>${btn(cal.mode?'下月':'下周','movePeriod(1)','tiny')}</div><div class="row">${btn('回到今日','selectDay(0)','tiny')}<div class="seg">${['周','月'].map((v,i)=>btn(v,'setCal({mode:'+i+',scope:0,cell:-1})',cal.mode===i?'on':'')).join('')}</div></div></div>
 ${calMatrix(ts,a,b)}<div class="calLegend">${legend}</div><div class="mut">每格显示已完成数 / 到期任务数。点击日期查看当天安排，点击成员姓名打开个人看板。</div></section>
 <section class="panel taskDay" id="taskDay"><div class="boxhead"><h2>${side}</h2>${btn(ic('plus',16)+'排任务','newCalTask()','tiny')}</div>
 ${cal.scope<3?'<div class="seg">'+['排期','实际完成','未完成'].map((s,i)=>btn(s+' '+lists[i].length,'setCal({scope:'+i+'})',cal.scope===i?'on':'')).join('')+'</div>':btn('返回所选日期','setCal({scope:0})','link')}
 <div class="dayList">${rows.map(calRow).join('')||'<div class="empty">当前条件下没有任务</div>'}</div></section></div>
 <div class="calFooter">周六、周日休假，不纳入任务进度。排期按截止日统计，实际完成按提交日统计。演示日固定为 2026/12/14，修改仅保存在当前浏览器。</div></div>`
}
