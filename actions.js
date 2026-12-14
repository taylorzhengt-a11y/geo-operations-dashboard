const dialog=$('dialog')
let timer
function toast(s){let t=$('#toast');t.textContent=s;t.className='show';clearTimeout(timer);timer=setTimeout(()=>t.className='',3000)}
function save(msg){let text=msg||'已保存至本机演示数据';try{localStorage.setItem(key,JSON.stringify(db))}catch{text='当前浏览器仅支持本次会话保存'}closeD();render();toast(text)}
function closeD(){dialog.close()}
function show(title,html){
 dialog.innerHTML='<div class="boxhead"><h2>'+title+'</h2>'+btn(ic('x',21),'closeD()','icon','关闭')+'</div><div class="body">'+html+'</div>';if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function form(title,html,submit,label='保存'){
 show(title,'<form class="stack">'+html+'<div class="row end">'+btn('取消','closeD()')+'<button class="primary">'+label+'</button></div></form>')
 $('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
}
const input=(label,name,v='',type='text',attrs='')=>`<label>${label}<input required type="${type}" name="${name}" value="${esc(v)}" ${attrs}></label>`,
select=(label,name,list,v=0,attrs='')=>`<label>${label}<select name="${name}" ${attrs}>${opts(list,v)}</select></label>`,
fields=(...items)=>'<div class="fields">'+items.join('')+'</div>',note=t=>'<div class="note">'+t+'</div>',
row=(title,sub,f,action='查看')=>'<div class="alert"><div class="grow"><h3>'+esc(title)+'</h3><small>'+esc(sub)+'</small></div>'+btn(action,f,'tiny')+'</div>'
function dates(){form('选择统计区间',fields(...['开始','结束'].map((s,i)=>input(s+'日期','d'+i,iso(i?finish:start),'date','min="'+iso(-56)+'" max="'+iso(0)+'"')))+note('数据范围为 2026/10/19 至 2026/12/14，可将起止日期都设为 12/13 查看昨日。')+btn('仅看昨日','start=finish=-1;period=3;closeD();render()'),v=>{if(v.d0>v.d1){$('form .note').textContent='开始日期不能晚于结束日期';return}start=offset(v.d0);finish=offset(v.d1);period=3;limit=35;closeD();render()},'应用')}
function goals(){form('设置运营目标',note('各周期独立设置。综合达成率按各类完成量与目标的较小值相加，再除以目标总量。超额发布不会抵消其他类别的缺口。')+table(['工作类型','今日','本周','本月'],kinds.map((s,k)=>tr([s,...db.goals.map((g,i)=>input('',i+'-'+k,g[k],'number','aria-label="'+periods[i]+s+'" min="0" max="9999" style="width:90px"'))]))),v=>{db.goals=db.goals.map((g,i)=>g.map((_,k)=>+v[i+'-'+k]));save('目标已更新')})}
function future(){let ts=workTasks().filter(t=>t.done==null).sort((a,b)=>a.due-b.due);show('全部未完成任务',ts.map(t=>row(t.title,people[t.owner]+' · 截止 '+iso(t.due),'edit('+t.id+')','编辑')).join('')||'没有未完成任务')}
function edit(id=0,seed={}){
 if(page===6&&id&&findTask(id)?.owner!==member)return
 let t=id?findTask(id):{title:'',owner:page===6?member:Math.max(0,owner),k:Math.max(0,kind),due:0,state:0,q:0,...seed}
 if(id&&t.state===2){show('已完成任务',inf('任务',esc(t.title))+inf('工作类型',kinds[t.k])+inf('负责人',people[t.owner])+inf('截止日期',iso(t.due))+inf('实际完成',iso(t.done))+note(esc(t.memo||'本条为模拟完成记录。'))+(page!==6&&[0,1].includes(t.k)?btn('查看关联稿件','article('+(t.k===0?id:t.a)+')','primary'):''));return}
 let articles=db.articles.filter(a=>a.review).reverse()
 form(id?'编辑任务':'新建任务',input('任务名称','title',t.title,'text','maxlength="70" pattern=".*\\S.*"')+fields(select('类型','k',kinds,t.k,'onchange="editFields()"'),select('负责人','owner',people,t.owner),input('截止日期（周一至周五）','due',iso(t.due),'date','min="'+iso(-56)+'"'),select('任务状态','state',statusList,t.state,'onchange="editFields()"'))+select('关联关键词','q',topics.map(v=>v[0]),t.q)+'<div id="pubFields" class="stack">'+select('关联已审稿件','article',articles.map(a=>md(a.d)+' · '+a.title),Math.max(0,articles.findIndex(a=>a.id===t.a)))+select('发布渠道','c',channels,t.c||0)+'<label id="urlField">发布链接<input type="url" name="url" placeholder="https://" pattern="https?://.+"></label></div><label><span id="memoName">工作说明 / 成果</span><textarea name="memo" maxlength="8000">'+esc(t.memo)+'</textarea></label><span id="error" style="color:var(--red)"></span>',v=>{
 if(!isWorkday(offset(v.due))){$('#error').textContent='周六、周日休假，请选择周一至周五。';return}
 if(page===6)v.owner=String(member)
 let k=page===6&&id?t.k:+v.k,state=+v.state,a=articles[+v.article],done=state===2?0:null,newId=id||db.tasks.length+1
 if(k===1&&state===2&&db.pubs.some(p=>p.url===v.url)){$('#error').textContent='该链接已记录，请检查后提交。';return}
 let n={...t,id:newId,title:v.title.trim(),k,owner:+v.owner,due:offset(v.due),state,done,q:k===1?a.q:+v.q,memo:v.memo,a:k===1?a.id:null,c:+v.c}
 if(page===5){
  cal.day=n.due;cal.scope=0;cal.cell=n.owner
  if(cal.person!==-1)cal.person=n.owner
  if(cal.type!==-1)cal.type=k
 }
 if(page===6){mineTab=state===2?2:n.due>0?3:0;mineType=-1}
 if(id)Object.assign(t,n);else db.tasks.push(n)
 if(state===2&&k===0)db.articles.push({id:newId,owner:n.owner,title:n.title,q:n.q,d:0,review:0,body:v.memo})
 if(state===2&&k===1)db.pubs.push({id:newId,a:a.id,c:n.c,d:0,url:v.url,reads:0,likes:0,indexed:false})
 if(n.issueId&&!db.resolved.includes(n.issueId))db.resolved.push(n.issueId)
 save(state===2?'已计入今日工作量':n.due>0?'已安排，可在任务管理的未完成任务中查看':'任务已保存')
 },'保存任务');editFields()
 const formEl=$('form'),dueField=formEl.elements.due
 if(page===6){
  formEl.elements.owner.disabled=true
  if(id){formEl.elements.due.readOnly=true;formEl.elements.k.disabled=true}
 }
 dueField.onchange=()=>{
  const invalid=dueField.value&&!isWorkday(offset(dueField.value))
  $('#error').textContent=invalid?'周六、周日休假，请选择工作日。':''
  dueField.setCustomValidity(invalid?'周末休假，请选择工作日':'')
  if(invalid)dueField.reportValidity()
 }
}
function editFields(){
 let e=$('form').elements,k=+e.k.value,complete=e.state.value==='2'
 $('#pubFields').style.display=k===1?'grid':'none';e.q.closest('label').style.display=k===1?'none':'grid';$('#urlField').style.display=complete?'grid':'none';e.url.required=complete&&k===1;e.url.disabled=!e.url.required
 $('#memoName').textContent=k===0&&complete?'文章正文（完成后进入待审核）':'工作说明 / 成果';e.memo.required=k===0&&complete
}
function newArticle(){edit(0,{k:0,state:2})}
function pending(){show('全部待审文章',db.articles.filter(a=>!a.review).map(a=>row(a.title,people[a.owner]+' · '+md(a.d),'article('+a.id+')','审核')).join('')||'没有待审核稿件')}
function article(id){
 let a=art(id),ps=posts(id),l=level(a)
 show('稿件详情','<h2>'+esc(a.title)+'</h2><div class="mut">'+people[a.owner]+'　'+iso(a.d)+'　'+topics[a.q][0]+'</div>'+note(esc(a.body))+'<div class="row" style="flex-wrap:wrap">'+['创作完成','审核通过','已发布','已收录','AI 已引用'].map((s,i)=>badge(((i===3?ps.some(p=>p.indexed):l>=i)?'✓ ':'')+s,((i===3?ps.some(p=>p.indexed):l>=i))?colors[3]:'#8da4c0')).join('')+'</div>'+(!a.review?btn('审核通过','art('+id+').review=1;save();article('+id+')','primary'):btn('登记新发布','edit(0,{k:1,a:'+id+',state:2,title:art('+id+').title})','primary'))+'<h3>发布记录 · '+ps.length+'</h3><div>'+ps.map(p=>row(channels[p.c]+'　'+md(p.d)+'　'+(p.indexed?'已收录':'未收录'),p.reads+' 阅读 · '+p.likes+' 互动 · '+cites(p.id).length+' 次 AI 引用','publication('+p.id+')','详情')).join('')+'</div>')
}
function publication(id){
 let p=pub(id),xs=cites(id)
 form(channels[p.c]+' · 发布记录',btn(esc(art(p.a).title),'article('+p.a+')','link')+note(iso(p.d)+'<br>'+esc(p.url))+fields(input('阅读量','r',p.reads,'number','min="0"'),input('互动量','l',p.likes,'number','min="0"'))+select('搜索收录状态','indexed',['未收录','已收录'],+p.indexed)+'<h3>AI 引用证据 · '+xs.length+'</h3>'+evidenceRows(xs),v=>{Object.assign(p,{reads:+v.r,likes:+v.l,indexed:!!+v.indexed});save('传播记录已更新')})
}
function allIssues(){show('待办与异常',note('按演示日 12 月 14 日检查全部未完成任务、待审文章、近期收录与品牌提及变化。')+'<div>'+alerts(issues())+'</div>'+btn('查看未完成任务','future()'))}
function issue(id){
 let a=issues().find(v=>v.id===id);if(a.task){edit(a.task);$('form').insertAdjacentHTML('afterbegin',note(a.why));return}
 show(esc(a.title),note(a.why)+btn('转为跟进任务',"follow('"+id+"')",'primary')+'<div>'+(a.ids||[]).map(i=>row(art(i).title,people[art(i).owner],'article('+i+')')).join('')+(a.ps||[]).map(i=>row(art(pub(i).a).title,channels[pub(i).c]+' · '+md(pub(i).d),'publication('+i+')')).join('')+(a.qs||[]).map(i=>row(topics[i][1],topics[i][0],'question('+i+',true)')).join('')+'</div>')
}
function follow(id){let a=issues().find(v=>v.id===id);edit(0,{issueId:id,title:'跟进 · '+a.title,owner:a.o,k:id==='index'?3:2,memo:a.why+'\n'+(a.ps||[]).map(i=>pub(i).url).concat((a.ids||[]).map(i=>art(i).title),(a.qs||[]).map(i=>topics[i][1])).join('\n')})}
function schedule(){
 form('问题监测计划',note('按关键词对应的问题配置四个平台的采样频次。仅保存后续采集计划，历史样本保持原样。')+table(['业务线','关键词','计划频率'],topics.map(([s],q)=>tr([lines[Math.floor(q/4)],s,select('',q,['每日','每周','每 30 天'],[1,7,30].indexOf(db.freq[q]),'aria-label="'+s+'"')]))),v=>{db.freq=db.freq.map((_,i)=>[1,7,30][+v[i]]);save('模拟计划已保存，不会触发真实采集')})
}
function evidenceRows(xs){
 return '<div>'+xs.map(a=>row(topics[a.q][1],md(a.d)+' · '+platforms[a.p]+' · '+(a.rank?'推荐第 '+a.rank+' 位':a.hit?'提及':'未提及')+(a.cite?' · 引用链接':''),'answer('+db.answers.indexOf(a)+')')).join('')+'</div>'
}
let evidenceSet=[]
function evidence(p=-1){evidenceSet=samples().filter(a=>p<0||a.p===p).reverse();showEvidence(0)}
function showEvidence(n){show('AI 回答 · '+evidenceSet.length+' 条',evidenceRows(evidenceSet.slice(n,n+25))+'<div class="row end">'+(n?btn('上一页','showEvidence('+(n-25)+')'):'')+(n+25<evidenceSet.length?btn('下一页','showEvidence('+(n+25)+')'):'')+'</div>')}
function answer(i){
 let a=db.answers[i],r=brands.slice(1).filter((_,j)=>a.rivals[j]),p=pub(a.cite)
 show('模拟回答证据',inf(platforms[a.p],iso(a.d))+'<h3>'+topics[a.q][1]+'</h3>'+note((a.hit?'回答提及了远辰汽车'+(a.rank?'，推荐位置为第 '+a.rank+' 位。':'，未作明确推荐。'):'本次回答未提及远辰汽车。')+(r.length?'同时出现的竞品有'+r.join('、')+'。':'未出现所跟踪竞品。'))+(p?row(art(p.a).title,channels[p.c]+' · '+p.url,'publication('+p.id+')','查看引用'):'<p>未匹配到自有内容链接。</p>')+btn('查看该问题','question('+a.q+')'))
}
function question(q,week=false){let xs=db.answers.filter(a=>a.q===q&&inside(a.d,week?1:period)).reverse();show('问题详情','<h3>'+topics[q][1]+'</h3>'+inf(week?'近 7 天':dateRange(),xs.length+' 条回答')+inf('品牌提及率',rate(xs,goalHit))+inf('推荐率',rate(xs,rec))+note(xs.length?'对照未提及品牌的回答，核查竞品覆盖的业务信息和可验证来源。':'本期暂无样本，可扩大统计区间。')+btn('新建优化任务','edit(0,{q:'+q+',owner:2,k:2,title:topics['+q+'][0]+\'优化攻略\'})','primary')+evidenceRows(xs))}
function definitions(){show('指标口径',note('GEO 指标的分母是所选范围的有效回答数。无样本显示为“—”。演示问题均为非品牌引导问题。')+'<p>提及率看回答是否出现目标品牌，推荐率要求明确推荐，前三率只计算排名第 1 至 3 的推荐。自有内容引用率统计引用已登记发布链接的回答。</p><p>首次基线为 '+iso(db.baseline??-56)+'。只对比两个时期都有数据的同一问题和平台，先计算每组比例，再等权平均。pp 表示百分点。</p><p>趋势图以所选区间末日为终点，独立展示最近 7、14 或 30 天。收录与 AI 引用属于不同信号。</p>')}
function unscheduled(){
 const ts=db.tasks.filter(t=>t.done===null&&!isWorkday(t.due))
 show('原周末排期',note('这些旧版任务未计入排期。选择工作日后，任务将重新显示在日历中。')+ts.map(t=>row(t.title,people[t.owner]+' · 原截止日 '+iso(t.due),'edit('+t.id+')','改期')).join(''))
}
function settings(){show('数据与设置',note('虚拟客户 · 4 人团队 · 演示日期固定为 2026/12/14。记录仅保存在当前浏览器，不会同步给其他访问者。请勿填写真实客户信息。')+(db.tasks.some(t=>t.done===null&&!isWorkday(t.due))?btn('调整旧版周末任务','unscheduled()'):'')+btn('设置日、周、月目标','goals()')+btn('问题监测计划','schedule()')+btn('指标口径','definitions()')+'<h3>后续数据接入设计</h3><p>任务系统记录任务编号、类型、负责人、截止日及完成日。内容系统通过文章编号关联多条渠道发布记录，按渠道和链接去重。</p><p>渠道采集按发布链接与采集时间更新阅读、互动、搜索收录状态。GEO 工具传入问题版本、平台、批次、有效性、回答、提及、推荐顺序和引用链接，按标准化链接关联稿件。失败样本单列，不能写成零提及。</p><p>接入多客户时，所有记录按客户编号隔离，并保留监测基线快照。本版尚未连接外部系统。</p>'+btn('恢复初始模拟数据','resetDemo()'))}
function resetDemo(){show('恢复模拟数据',note('当前浏览器内的演示改动将被清除。')+btn('确认恢复','db=make();seedSchedule();resetCalendar();period=0;span=14;go(0);save()','primary'))}
function downloadReport(){
 let csv=[['成都远辰汽车集团 · 模拟数据','运营复盘'],...reportData(),['待处理事项','负责人'],...issues().map(a=>[a.title,people[a.o]])].map(r=>r.map(s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='GEO运营复盘_'+dateRange()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏，可在电脑浏览器按 F11')}}
window.addEventListener('resize',draw);document.addEventListener('fullscreenchange',head)
render()
