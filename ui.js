const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), icons={
build:'M4 21V5l10-3v19M14 8h6v13M2 21h20M8 7h2M8 11h2M8 15h2M17 12h1M17 16h1',
file:'M14 2H5v20h14V7z M14 2v6h5M9 12h6M9 16h4',
send:'M21 3 3 10l8 3 3 8zM11 13 21 3',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
link:'M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l2-2',
test:'M9 3v7L3 19q-1 2 2 2h14q3 0 2-2l-6-9V3 M7 3h10M7 14h10',
clock:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2',
pulse:'M2 12h5l3-9 4 18 3-9h5',
full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
exit:'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6',
plus:'M12 4v16M4 12h16',x:'M5 5l14 14M19 5 5 19',
gear:'M3 5h4m4 0h10M7 3v4h4V3zM3 12h10m4 0h4m-8-2v4h4v-4zM3 19h4m4 0h10M7 17v4h4v-4z',
cal:'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4',down:'M12 3v11M7 10l5 5 5-5M3 16v5h18v-5'
}
const ic=(n,size=19,c='currentColor')=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>',
btn=(s,f,c='',t='')=>`<button type="button" class="${c}" onclick="${f}" ${t?'title="'+t+'" aria-label="'+t+'"':''}>${s}</button>`,
badge=(s,c='var(--cyan)')=>`<span class="badge" style="--tone:${c}">${s}</span>`,
opts=(list,v)=>list.map((s,i)=>`<option value="${i}" ${i==v?'selected':''}>${esc(s)}</option>`).join(''),
sel=(list,v,f,title,all=false)=>`<select aria-label="${title}" onchange="${f}">${all?'<option value="-1">全部'+title+'</option>':''}${opts(list,v)}</select>`,
panel=(s,b,r='')=>`<section class="panel"><div class="boxhead"><h2>${s}</h2>${r}</div>${b}</section>`,
table=(heads,rows)=>`<div class="scroll"><table><thead><tr>${heads.map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>${rows.length?'':'<div class="empty">所选范围内暂无记录</div>'}</div>`,
tr=(list,f='')=>`<tr ${f?'tabindex="0" class="click" onclick="'+f+'" onkeydown="if(event.key===\'Enter\')this.click()"':''}>${list.map(s=>'<td>'+s+'</td>').join('')}</tr>`,
ava=i=>`<div class="name"><span class="ava" style="--tone:${colors[i]}">${people[i][0]}</span>${people[i]}</div>`,
progress=(a,b,c)=>`<div class="progress"><div class="track"><b style="width:${b?Math.min(a/b*100,100):0}%;--tone:${c}"></b></div><span>${pct(a,b)}</span></div>`,
inf=(a,b)=>'<div class="between"><span class="mut">'+a+'</span><strong>'+b+'</strong></div>',
names=['运营总览','任务管理','内容与渠道','GEO 监测','运营复盘','运营作战日历'],periods=['今日','本周','本月','自定义','昨日'],stages=['待审核','已审核','已发布','已收录','AI 已引用'],symbols=['file','send','book','link','test']
function head(){
 if(page===6){personalHead();return}
 $('header').innerHTML=`<div class="brand"><svg viewBox="0 0 44 44" width="40" height="40"><defs><linearGradient id="lg" x2="1" y2="1"><stop stop-color="#2af4ff"/><stop offset="1" stop-color="#3175ff"/></linearGradient></defs><path fill="url(#lg)" d="M22 1 41 12 32 17 22 11 12 17 12 28 22 34 32 28 32 25 22 30 15 26 40 13 40 33 22 43 3 32 3 12Z"/><path fill="#63faff" d="M3 12 22 1 30 6 12 17Z"/></svg><span><b>GEO</b> 运营驾驶舱</span></div><nav>${[0,5,1,2,3,4].map(i=>btn(names[i],'go('+i+')',page===i?'on':'')).join('')}</nav><div class="actions"><span class="mut time">12.14 周一</span>${btn('优化师看板','chooseMember()','switcher')}<span class="sep"></span>${btn(ic('gear',21),'settings()','icon','数据与设置')}${btn(ic(document.fullscreenElement?'exit':'full',20),'full()','icon','切换全屏')}</div>`
}
function toolbar(){
 let order=[0,1,2,3]
 return `<div class="toolbar"><div class="row">${ic('build',22,'var(--cyan)')}<h1>成都远辰汽车集团</h1><span class="bossTag">主管看板</span>${badge('模拟数据','#95b4d8')}</div><div class="row"><div class="seg">${order.map(i=>btn(i===3?ic('cal',15)+(period===3?md(start)+' – '+md(finish):'自定义'):periods[i],i===3?'dates()':'period='+i+';limit=35;render()',period===i?'on':'')).join('')}</div>${[btn(ic('plus',18)+'新建任务','edit()','primary'),btn(ic('plus',18)+'新建任务','edit()','primary'),btn(ic('plus',18)+'新增文章','newArticle()','primary'),btn('监测计划','schedule()','primary'),btn(ic('down')+'导出复盘','downloadReport()','primary')][page]}</div></div>`
}
function pathLine(pts){
 return pts.map(([x,y],i)=>{if(!i)return 'M'+x+','+y;let [px,py]=pts[i-1],d=(x-px)*.42;return 'C'+(px+d)+','+py+' '+(x-d)+','+y+' '+x+','+y}).join(' ')
}
function gradient(id,c){return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity=".01"/></linearGradient></defs>`}
function spark(k){
 let vals=pastWorkDays(range()[1],12).map(d=>workTasks().filter(t=>t.k===k&&t.done===d).length),mx=Math.max(...vals,1),min=Math.min(...vals),points=vals.map((v,i)=>[i*10,44-36*(v-min)/Math.max(1,mx-min)]),p=pathLine(points),c=colors[k]
 return `<svg class="spark" viewBox="-2 0 117 56" preserveAspectRatio="none"><title>截至所选日期的近 12 个工作日产出</title>${gradient('s'+k,c)}<path d="${p}V56H0Z" fill="url(#s${k})"/><path d="${p}" fill="none" stroke="${c}" stroke-width="2.2" vector-effect="non-scaling-stroke"/><circle cx="110" cy="${points[11][1]}" r="2.8" fill="${c}"/></svg>`
}
function metrics(){
 if(period===3&&!pastWorkDays(finish,1).some(d=>d>=start))return '<div class="note">所选日期为周末休假，不统计任务进度。</div>'
 let a=counts(),g=goal(period)
 return '<div class="cards">'+kinds.map((s,k)=>`<button class="metric" style="--tone:${colors[k]}" onclick="go(1);kind=${k};stat=2;render()"><span class="row">${ic(symbols[k],20,colors[k])}${s}</span><strong>${a[k]}</strong><span class="mut">${units[k]}</span><div class="small">${period===3?'计划':'目标'} ${g[k]}　<span style="color:${colors[k]}">${pct(a[k],g[k])}</span></div>${spark(k)}</button>`).join('')+'</div>'
}
function chartPanel(monitor=false){
 let labels=monitor?['品牌提及率','推荐率']:['内容发布','原创文章']
 return panel(monitor?'品牌表现趋势':'运营产出趋势','<div class="chart"></div>',`<div class="legend">${labels.map((l,i)=>'<span><i style="--tone:'+['var(--cyan)','#9381ff'][i]+'"></i>'+l+'</span>').join('')}${sel(['近 7 天','近 14 天','近 30 天'],[7,14,30].indexOf(span),'span=[7,14,30][+this.value];draw()','趋势区间')}</div>`)
}
function draw(){
 let box=$('.chart');if(!box)return
 let w=box.clientWidth,h=box.clientHeight,geo=page===3,dates=Array.from({length:span},(_,i)=>range()[1]-span+1+i),values=dates.map(d=>{
 let ts=workTasks().filter(t=>t.done===d),as=db.answers.filter(a=>a.d===d&&matchQ(a.q))
 return geo?[a=>a.hit,a=>a.rank].map(f=>as.length?Math.round(as.filter(f).length/as.length*100):null):[1,0].map(k=>d< -59||!isWorkday(d)?null:ts.filter(t=>t.k===k).length)
 }),max=geo?100:Math.max(4,Math.ceil(Math.max(...values.flat())/4)*4),left=geo?46:30,b=h-30,right=w-23,step=(right-left)/(span-1),x=i=>left+i*step,y=v=>b-v/max*(b-13)
 let s='<svg aria-label="截至 '+iso(dates.at(-1))+' 的趋势图" role="img">'
 if(!geo)dates.forEach((d,i)=>{if(!isWorkday(d))s+='<rect x="'+(x(i)-step*.46)+'" y="10" width="'+(step*.92)+'" height="'+(b-10)+'" fill="#829cc70a"/><text x="'+x(i)+'" y="'+(b-12)+'" text-anchor="middle" font-size="12" fill="#8598b1">休</text>'})
 for(let i=0;i<=4;i++){let v=i*max/4;s+=`<path d="M${left} ${y(v)}H${right}" stroke="#2b3b53" stroke-dasharray="4 5"/><text x="${left-12}" y="${y(v)+4}" fill="#95a9c4" text-anchor="end" font-size="13">${v}${geo?'%':''}</text>`}
 dates.forEach((d,i)=>{let inc=Math.ceil(56/step);if(i===span-1||i%inc===0&&span-1-i>=inc*.8)s+=`<text x="${x(i)}" y="${h-5}" fill="#95a9c4" font-size="13" text-anchor="middle">${md(d)}</text>`})
 ;['#27ddfb','#9884ff'].forEach((c,k)=>{
  s+=gradient('fill'+k,c);let group=[]
  values.forEach((v,i)=>{if(v[k]!=null)group.push([x(i),y(v[k])])
   if(group.length&&(values[i+1]?.[k]==null)){
    let path=pathLine(group),last=group.at(-1)
    s+=`<path d="${path} L${last[0]} ${b}H${group[0][0]}Z" fill="url(#fill${k})"/><path d="${path}" fill="none" stroke="${c}" stroke-width="2.8" style="filter:drop-shadow(0 0 5px ${c}44)"/>`
    group.forEach(([a,z])=>{if(span<20||group.length===1||a===last[0])s+=`<circle cx="${a}" cy="${z}" r="3.2" stroke="${c}" stroke-width="2" fill="#122237"/>`})
    s+=`<circle cx="${last[0]}" cy="${last[1]}" r="8" fill="${c}" opacity=".2"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${c}"/>`;group=[]
   }
  })
 })
 box.innerHTML=s+'<path id="guide" stroke="#7791b5" stroke-dasharray="3 3"/></svg>'
 box.onpointermove=e=>{let i=Math.min(span-1,Math.max(0,Math.round((e.clientX-box.getBoundingClientRect().left-left)/step))),t=$('#tip');$('#guide').setAttribute('d','M'+x(i)+' 8V'+b);t.style.cssText='display:block;left:'+Math.min(innerWidth-184,e.clientX+12)+'px;top:'+Math.min(innerHeight-120,e.clientY+12)+'px';t.innerHTML=iso(dates[i])+values[i].map((v,k)=>'<div style="color:'+['#27ddfb','#ac9aff'][k]+'">'+(geo?['品牌提及率','推荐率']:['内容发布','原创文章'])[k]+'　'+(v==null?(!geo&&!isWorkday(d)?'休假':'暂无数据'):v+(geo?'%':[' 篇次',' 篇'][k]))+'</div>').join('')}
 box.onpointerleave=()=>{$('#tip').style.display='none';$('#guide')?.removeAttribute('d')}
}
function alerts(items){return items.map(a=>`<div class="alert"><span class="square" style="--tone:${a.tone}">${ic(a.icon)}</span><div class="grow"><span class="cut">${esc(a.title)}</span><small>${people[a.o]}　<span style="color:${a.tone}">${a.n}</span></small></div>${btn('处理',"issue('"+a.id+"')",'tiny')}</div>`).join('')||'<div class="empty">当前没有待处理异常</div>'}
function team(){
 if(period===3&&pastWorkDays(finish,1)[0]<start)return panel('团队执行进度','<div class="empty">周末休假</div>')
 return panel('团队执行进度',table(['成员 · 个人看板','主要方向','进行中任务','完成 / 计划','完成率'],people.map((p,i)=>{
 let list=workTasks().filter(t=>t.owner===i&&planInside(t.due)),a=list.filter(t=>t.state===2).length,t=list.find(t=>t.state===1)
 return tr([memberLink(i),roles[i],'<span class="cut" style="max-width:15vw">'+esc(t?.title||'—')+'</span>',a+' / '+list.length,progress(a,list.length,colors[i])],'openMember('+i+')')
 })),btn('任务明细','go(1)','link'))
}
function targets(){
 let c=[colors[0],colors[1],colors[2]],v=c.map((_,i)=>achievement(i))
 return panel('目标达成率',`<div class="ringwrap"><div class="rings"><svg viewBox="0 0 220 220">${c.map((color,i)=>{let r=98-i*15,amount=v[i][0]/v[i][1]||0;return `<g transform="rotate(-90 110 110)" fill="none" stroke-width="10"><circle cx="110" cy="110" r="${r}" stroke="#233450"/><circle cx="110" cy="110" r="${r}" pathLength="100" stroke="${color}" stroke-dasharray="${amount*100} 100" stroke-linecap="round"/></g>`}).join('')}</svg><div class="center"><strong>${pct(...v[0])}</strong><small>今日达成</small></div></div><div class="ringtext">${v.map(([a,b],i)=>'<div>'+inf('<i class="dot" style="--tone:'+c[i]+'"></i>'+periods[i]+'目标',pct(a,b))+'<small>'+a+' / '+b+' 项</small></div>').join('')}</div></div>`,btn('设置目标','goals()','link'))
}
function home(){let a=issues();return metrics()+'<div class="grid">'+chartPanel()+panel('待办与异常 '+badge(a.length,'var(--gold)'),'<div class="alerts">'+alerts(a.slice(0,4))+'</div>',btn('查看全部','allIssues()','link'))+team()+targets()+'</div>'}
const filter=(list,v,name,s)=>sel(list,v,name+'=+this.value;limit=35;render()',s,true),
findBox=()=>`<input type="search" id="search" placeholder="搜索标题" aria-label="搜索标题" value="${esc(query)}" oninput="query=this.value;limit=35;refreshList()">`,
more=n=>n>limit?'<div class="row" style="justify-content:center;margin:12px">'+btn('加载更多（剩余 '+(n-limit)+' 条）','limit+=40;refreshList()')+'</div>':'',
dateRange=()=>iso(range()[0])+' 至 '+iso(range()[1])
function tasksView(){
 return metrics()+'<div class="subbar">'+filter(kinds,kind,'kind','类型')+filter(people,owner,'owner','成员')+filter(statusList.concat('已逾期'),stat,'stat','状态')+findBox()+btn('全部未完成','future()')+btn('设置目标','goals()')+'</div><div id="results">'+taskList()+'</div>'
}
function taskList(){
 let list=workTasks().filter(t=>(stat===2?inside(t.done):stat===3?isLate(t):planInside(t.due))&&(stat<0||stat===3||stat===t.state)&&(owner<0||owner===t.owner)&&(kind<0||kind===t.k)&&t.title.includes(query.trim())).reverse().sort((a,b)=>a.state-b.state)
 return panel('任务明细 '+badge(list.length),table(['任务名称','类型','负责人','截止日期','完成日期','状态','操作'],list.slice(0,limit).map(t=>{
 let late=t.due<(t.done??0)
 return tr(['<span class="cut" style="max-width:30vw">'+esc(t.title)+'</span>',kinds[t.k],ava(t.owner),iso(t.due),t.done==null?'—':iso(t.done),badge(late?(t.state===2?'逾期完成':'已逾期'):statusList[t.state],late?'var(--red)':['var(--gold)',colors[0],colors[3]][t.state]),t.state===2?'查看':'编辑'],'edit('+t.id+')')
 }))+more(list.length),'<small>'+(stat===2?'按完成日期':stat===3?'截至演示日的全部逾期任务':'按截止日期')+'</small>')
}
function cards(labels,nums,desc=[],actions=[]){return `<div class="cards" style="--n:${labels.length}">${labels.map((s,i)=>`<${actions[i]?'button onclick="'+actions[i]+'"':'div'} class="metric" style="--tone:${colors[i]}"><div class="row">${s}</div><strong style="color:${colors[i]}">${nums[i]}</strong><div class="small">${desc[i]||''}</div></${actions[i]?'button':'div'}>`).join('')}</div>`}
const pubsIn=()=>db.pubs.filter(p=>inside(p.d)&&matchQ(art(p.a).q)&&(channel<0||p.c===channel))
function contentView(){
 let ps=pubsIn()
 return cards(['发布篇次','累计阅读','累计互动','搜索收录率','获 AI 引用链接'],[ps.length,num(sum(ps,p=>p.reads)),num(sum(ps,p=>p.likes)),rate(ps,p=>p.indexed),ps.filter(p=>cites(p.id).length).length],['按发布日期','所选发布链接','点赞、评论及分享','已收录链接 / 发布链接','去重链接数'])+
 '<div class="subbar">'+filter(lines,biz,'biz','业务线')+filter(channels,channel,'channel','渠道')+sel(['全部阶段',...stages],stage,'stage=+this.value;render()','稿件阶段')+findBox()+btn('全部待审','pending()')+'</div><div id="results">'+articleList()+'</div><div style="margin-top:var(--gap)">'+panel('渠道表现',table(['发布渠道','发布篇次','阅读','互动','已收录','收录率','获引用链接'],channels.map((c,i)=>{let v=ps.filter(p=>p.c===i);return v.length?tr([c,v.length,num(sum(v,p=>p.reads)),sum(v,p=>p.likes),v.filter(p=>p.indexed).length,rate(v,p=>p.indexed),v.filter(p=>cites(p.id).length).length],'channel='+i+';render()'):''}).filter(Boolean)),'<small>按发布日期汇总</small>')+'</div>'
}
function articleList(){
 let list=db.articles.filter(a=>matchQ(a.q)&&(inside(a.d)&&channel<0||posts(a.id).some(p=>inside(p.d)&&(channel<0||p.c===channel)))&&a.title.includes(query.trim())&&(!stage||stage===level(a)+1)).reverse()
 return panel('稿件追踪 '+badge(list.length),table(['文章标题','作者','创作日期','关键词','发布渠道','收录链接','AI 引用次数','最新阶段'],list.slice(0,limit).map(a=>{let ps=posts(a.id),l=level(a);return tr(['<span class="cut" style="max-width:29vw">'+esc(a.title)+'</span>',people[a.owner],md(a.d),topics[a.q][0],new Set(ps.map(p=>p.c)).size,ps.filter(p=>p.indexed).length,sum(ps,p=>cites(p.id).length),badge(stages[l],[colors[4],colors[1],colors[0],colors[3],colors[2]][l])],'article('+a.id+')')}))+more(list.length),'<small>期间创作或发布 · 展示全流程累计数据</small>')
}
function refreshList(){$('#results').innerHTML=page===1?taskList():articleList()}
const goalHit=a=>a.hit,rec=a=>a.rank>0,quoted=a=>a.cite!=null
function monitor(){
 let xs=samples(),base=db.answers.filter(a=>a.d===(db.baseline??-56)&&matchQ(a.q)),used=base.filter(a=>xs.some(v=>v.q===a.q&&v.p===a.p)),common=used.map(a=>xs.filter(v=>v.q===a.q&&v.p===a.p)).map(v=>v.filter(goalHit).length/v.length),avg=common.length?sum(common,v=>v)/common.length:0,diff=used.length?Math.round(100*(avg-used.filter(goalHit).length/used.length)):null
 let cardsTop=cards(['有效回答','品牌提及率','品牌推荐率','自有内容引用率','提及率较首次基线'],[xs.length,rate(xs,goalHit),rate(xs,rec),rate(xs,quoted),diff===null?'—':(diff>0?'+':'')+diff+' pp'],[new Set(xs.map(a=>a.q)).size+' 个问题',xs.filter(goalHit).length+' 条提及',xs.filter(rec).length+' 条明确推荐',xs.filter(quoted).length+' 条引用已发布链接',md(db.baseline??-56)+' · 同题同平台等权'])
 return cardsTop+'<div class="subbar">'+sel(lines,biz,'biz=+this.value;topic=-1;render()','业务线',true)+sel(topics.map(t=>t[0]),topic,'topic=+this.value;biz=topic<0?-1:Math.floor(topic/4);render()','关键词',true)+btn('查看 AI 回答','evidence()')+btn('指标说明','definitions()')+'</div><div class="grid">'+chartPanel(true)+panel('竞品提及率','<div class="stack" style="margin:15px 0">'+brands.map((s,i)=>{let n=xs.filter(a=>i?a.rivals[i-1]:a.hit).length;return '<div>'+inf(s,n+' / '+xs.length)+progress(n,xs.length,colors[i])+'</div>'}).join('')+'</div>','<small>同一回答可提及多家</small>')+'</div><div class="stack" style="margin-top:var(--gap)">'+panel('平台表现',table(['平台','有效回答','提及率','推荐率','推荐前三率','自有内容引用率','回答证据'],platforms.map((s,i)=>{let v=xs.filter(a=>a.p===i);return tr([s,v.length,rate(v,goalHit),rate(v,rec),rate(v,a=>rec(a)&&a.rank<=3),rate(v,quoted),'查看'],'evidence('+i+')')})))+panel('关键词与问题',table(['业务线','关键词','监测问题','频次','有效回答','提及率','推荐率','优化建议'],topics.map(([kw,q],i)=>{if(!matchQ(i))return '';let v=xs.filter(a=>a.q===i);return tr([lines[Math.floor(i/4)],kw,q,freqName(db.freq[i]),v.length,rate(v,goalHit),rate(v,rec),!v.length?'暂无样本':v.filter(goalHit).length/v.length<.45?badge('补充业务信源',colors[4]):v.filter(rec).length/v.length<.4?'补充对比依据':'持续观察'],'question('+i+')')}).filter(Boolean)),'<small>成都范围 · 点击查看详情</small>')+'</div>'
}
const freqName=n=>({1:'每日',7:'每周',30:'每 30 天'})[n]
function reportData(){
 let done=completed(),ts=workTasks().filter(t=>inside(t.due)),ps=pubsIn(),xs=samples(),g=goal(period)
 return [['复盘周期',dateRange()],['实际完成',done.length+' 项'],['到期任务完成',ts.filter(t=>t.state===2).length+' / '+ts.length],['按时完成',ts.filter(t=>t.done!=null&&t.done<=t.due).length+' / '+ts.length],['阅读量',num(sum(ps,p=>p.reads))],['互动量',num(sum(ps,p=>p.likes))],['链接收录率',rate(ps,p=>p.indexed)],['有效回答',xs.length],['品牌提及率',rate(xs,goalHit)],['品牌推荐率',rate(xs,rec)],['自有内容引用率',rate(xs,quoted)],...kinds.map((s,k)=>[s,counts()[k]+' / '+g[k]]),...people.map((p,i)=>[p,done.filter(t=>t.owner===i).length+' 项'])]
}
function report(){
 if(period===3&&pastWorkDays(finish,1)[0]<start)return panel('运营复盘','<div class="empty">周末休假，不计算任务达成率。自动监测结果可在 GEO 监测查看。</div>')
 let r=reportData(),tasks=completed(),g=goal(period),c=counts()
 return cards(['实际完成','到期任务完成','按时完成','链接收录率','品牌提及率'],[1,2,3,6,8].map(i=>r[i][1]))+'<div class="grid">'+panel('分类完成情况',table(['类型','实际完成',period===3?'到期计划':'目标','达成率'],kinds.map((s,i)=>tr([s,c[i]+units[i],g[i],progress(c[i],g[i],colors[i])]))),btn('调整目标','goals()','link'))+panel('传播与监测','<div class="stack">'+r.slice(4,11).map(v=>inf(...v)).join('')+'</div>')+'</div><div class="stack" style="margin-top:var(--gap)">'+panel('成员产出明细',table(['成员',...kinds,'实际完成','逾期交付'],people.map((p,i)=>{let v=tasks.filter(t=>t.owner===i);return tr([ava(i),...kinds.map((_,k)=>v.filter(t=>t.k===k).length),v.length,v.filter(t=>t.done>t.due).length])})))+panel('复盘重点','<div class="note">'+kinds.map((s,i)=>g[i]>c[i]?s+'还差 '+(g[i]-c[i])+units[i]:'').filter(Boolean).join('，').replace(/^$/,'各项计划均已达成')+'。当前有 '+issues().length+' 组待处理事项。内容传播与 AI 表现同期变化仅供分析，不能直接归因于发布量。</div>',btn('查看异常','allIssues()','link'))+'</div>'
}
function render(){
 $('#tip').style.display='none';head();$('main').innerHTML=page===6?personalView():page===5?calendarView():toolbar()+[home,tasksView,contentView,monitor,report][page]();draw()
}
function go(i){
 const hash=i===6?'#member/'+(member+1):i===5?'#calendar':''
 if(hash!==location.hash)history.pushState(null,'',location.pathname+location.search+hash)
 page=i;kind=owner=stat=biz=channel=topic=-1;stage=0;query='';limit=35;closeD();render();window.scrollTo(0,0)}
