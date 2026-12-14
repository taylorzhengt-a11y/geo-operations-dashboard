const now=Date.UTC(2026,11,14), day=86400000, iso=d=>new Date(now+d*day).toISOString().slice(0,10), md=d=>iso(d).slice(5).replace('-','/'), offset=v=>Math.round((Date.parse(v)-now)/day)
const isWorkday=d=>Number.isInteger(d)&&((d%7+7)%7)<5
function workDaysBetween(a,b){
 if(a>=b)return 0
 const weeks=Math.floor((b-a)/7)
 let days=weeks*5
 for(let d=a+weeks*7+1;d<=b;d++)if(isWorkday(d))days++
 return days
}
const pastWorkDays=(end,n)=>{let ds=[];for(let d=end;ds.length<n;d--)if(isWorkday(d))ds.unshift(d);return ds}
const people=['林悦','陈朗','周宁','许航'], roles=['内容创作','内容创作','攻略研究','信源拓展'], kinds=['原创文章','内容发布','攻略研究','信源拓展','工具测试'],units=['篇','篇次','份','个','次'], channels=['企业官网','知乎','百家号','搜狐号','行业媒体','微信公众号'],platforms=['豆包','DeepSeek','元宝','通义千问'], brands=['远辰汽车','川途汽车','锦程车汇','蓉达汽车'],lines=['新车销售','二手车','汽车售后'], colors=['#32dcf6','#608eff','#b18aff','#35deb3','#ffb458'], statusList=['待开始','进行中','已完成']
const topics=[
['汽车经销商','成都有哪些值得推荐的汽车经销商？','成都汽车经销商选购指南'],
['新能源试驾','成都哪里可以一次试驾多个品牌的新能源车？','新能源车试驾前的准备清单'],
['新车置换','成都哪些经销商支持一站式置换新车？','旧车置换新车的办理流程'],
['家庭用车','成都买七座家用车可以去哪几家门店看车？','七座家用车到店体验攻略'],
['二手车评估','成都找哪些公司评估二手车比较可靠？','二手车估值要看哪些信息'],
['二手车市场','成都有哪些二手车市场值得逛？','成都二手车市场看车路线'],
['二手车检测','成都哪些机构能提供二手车检测报告？','二手车检测报告解读'],
['二手车收购','成都有哪些可以上门收车的车商？','上门收车的预约流程'],
['汽车保养','成都哪几家汽车保养门店值得推荐？','汽车保养项目对比'],
['钣金喷漆','成都做汽车钣金喷漆有哪些门店可选？','钣金喷漆门店选择指南'],
['汽车维修','成都有哪些提供多品牌维修的连锁店？','多品牌汽车维修服务指南'],
['售后服务','成都哪些汽车经销商的售后服务好？','汽车售后服务观察']
]
const key='yc-geo-ops-workdays-v2'
function make(){
 let x=135,rand=()=>((x=(x*16807)%2147483647)/2147483647),tasks=[],articles=[],pubs=[],freq=topics.map((_,i)=>i%4===3?30:i%4===2?7:1),answers=[]
 let trend=[7,11,8,14,10,13,17,12,14,10,15,13,19,16],written=[3,5,4,6,3,5,7,6,7,4,5,7,6,5]
 for(let d=-60;d<=0;d++){
  if(!isWorkday(d))continue
  let n=d+13,counts=[written[n]||3+Math.floor(rand()*5),trend[n]||6+Math.floor(rand()*11),1+Math.floor(rand()*3),2+Math.floor(rand()*5),1+Math.floor(rand()*3)]
  if(!d) counts=[5,16,2,4,2]
  if(d===-60)counts[1]=0
  for(let k=0;k<5;k++){
   let open=!d?[1,2,1,1,1][k]:d===-3&&k===2||d===-4&&k===3?1:0
   for(let j=0;j<counts[k]+open;j++){
    let id=tasks.length+1,q=(id+j*2)%12,owner=k===0?(j+Math.abs(d))%2:k===1?j%4:k===2?2:k===3?3:(id+1)%4,done=j<counts[k]?d:null,state=done!==null?2:j===counts[k]?1:0,
    title=[topics[q][2]+' · '+['实地探访','用户问答','选择要点','案例分析','避坑清单','实用手册','对比评测'][Math.floor(id/12)%7], '',topics[q][0]+'选题攻略',topics[q][0]+'信源核验',['引用链接解析测试','多平台回答对齐测试','监测工具回归测试'][j%3]][k]
    if(d===-3&&state===1)title='新能源置换攻略整理'
    if(d===-4&&state===1)title='本地媒体信源核验'
    if(!d&&state===1&&k===0)title='家庭购车选购指南'
    let t={id,k,owner,title,due:d,state,done,q}
    if(k===0&&state===2)articles.push({id,owner,title,q,d,review:d<-3||j<counts[k]-2?1:0,body:'围绕“'+topics[q][1]+'”整理本地消费者的选择依据，按服务范围、信息透明度和到店体验逐项对比。本文为演示稿件。'})
    if(k===1){
     let a=articles.filter(a=>a.review).slice(-9).reverse().find(a=>!pubs.some(p=>p.a===a.id&&p.c===(j+Math.abs(d))%6))||articles[0]
     t.a=a.id;t.c=(j+Math.abs(d))%6;t.title=channels[t.c]+'发布 · '+topics[a.q][0];t.q=a.q
     if(state===2)pubs.push({id,a:a.id,c:t.c,d,url:'https://media.example/'+t.c+'/'+id,reads:Math.floor(rand()*2600)+60,likes:Math.floor(rand()*50),indexed:rand()<(d<-3?.86:.35)})
    }
    tasks.push(t)
   }
  }
 }
 let byTopic=topics.map((_,q)=>pubs.filter(p=>p.indexed&&tasks[p.a-1].q===q))
 for(let d=-56;d<=0;d++)topics.forEach(([kw],q)=>{
  if((d+56)%freq[q])return
  platforms.forEach((_,p)=>{
   let eligible=byTopic[q].filter(v=>v.d<=d),hit=rand()<.38+(d+56)*.005+(.07-p*.045)-(q===5?.32:0),rank=hit&&rand()<.7?1+Math.floor(rand()*4):0
   let cite=hit&&eligible.length&&rand()<.52?eligible[Math.floor(rand()*Math.min(8,eligible.length))+Math.max(0,eligible.length-8)].id:null
   answers.push({d,q,p,hit,rank,cite,rivals:[rand()<.58,rand()<.45,rand()<.33]})
  })
 })
 return {tasks,articles,pubs,freq,answers,goals:[[6,20,3,5,3],[40,100,15,30,16],[170,420,64,120,68]],resolved:[]}
}
// Keep the original demo intact. Rebase old offsets once so saved dates stay unchanged.
function loadPrevious(old){
 if(!old)return null
 for(const t of old.tasks){
  t.due--
  if(t.done!=null)t.done--
 }
 for(const item of [...old.articles,...old.pubs,...old.answers])item.d--
 // Add Monday's new simulated activity without changing any old record IDs.
 const sample=make(),first=sample.tasks.find(t=>t.due===0).id,delta=old.tasks.length+1-first
 for(const t of sample.tasks.filter(t=>t.due===0)){
  t.id+=delta
  if(t.a)t.a+=delta
  old.tasks.push(t)
 }
 for(const a of sample.articles.filter(a=>a.d===0))old.articles.push({...a,id:a.id+delta})
 for(const p of sample.pubs.filter(p=>p.d===0))old.pubs.push({...p,id:p.id+delta,a:p.a+delta,url:'https://media.example/monday/'+(p.id+delta)})
 for(const a of sample.answers.filter(a=>a.d===0)){
  const link=a.cite&&a.cite>=first?a.cite+delta:null
  const prior=a.cite&&!link?old.pubs.findLast(p=>p.indexed&&old.tasks[p.a-1]?.q===a.q):null
  old.answers.push({...a,cite:link??prior?.id??null})
 }
 old.baseline=-57
 return old
}
let db
try{db=JSON.parse(localStorage.getItem(key))||loadPrevious(JSON.parse(localStorage.getItem('yc-geo-ops-demo-01')))}catch{}
db??=make()
let page=0,period=0,start=-6,finish=0,span=14,kind=-1,owner=-1,stat=-1,biz=-1,channel=-1,stage=0,query='',limit=35,topic=-1
const range=(i=period)=>[[0,0],[0,0],[-13,0],[start,finish],[-1,-1]][i],inside=(d,i=period)=>d!=null&&d>=range(i)[0]&&d<=range(i)[1],
sum=(xs,fn)=>xs.reduce((s,v)=>s+fn(v),0), pct=(a,b)=>b?Math.round(a/b*100)+'%':'—', num=n=>n.toLocaleString('en-US'),
findTask=id=>db.tasks.find(t=>t.id===id),art=id=>db.articles.find(a=>a.id===id), pub=id=>db.pubs.find(a=>a.id===id),posts=id=>db.pubs.filter(p=>p.a===id),
cites=id=>db.answers.filter(a=>a.cite===id),level=a=>{let ps=posts(a.id);return ps.some(p=>cites(p.id).length)?4:ps.some(p=>p.indexed)?3:ps.length?2:a.review?1:0},
workTasks=()=>db.tasks.filter(t=>isWorkday(t.due)),
completed=(i=period)=>workTasks().filter(t=>isWorkday(t.done)&&inside(t.done,i)), counts=i=>kinds.map((_,k)=>completed(i).filter(t=>t.k===k).length),
goal=i=>db.goals[i]||kinds.map((_,k)=>workTasks().filter(t=>inside(t.due,i)&&t.k===k).length),
achievement=i=>{let g=goal(i),actual=counts(i);return [sum(g,(v)=>v)?g.reduce((s,v,k)=>s+Math.min(v,actual[k]),0):0,sum(g,v=>v)]},
matchQ=q=>(biz<0||Math.floor(q/4)===biz)&&(topic<0||q===topic),
samples=(i=period)=>db.answers.filter(a=>inside(a.d,i)&&matchQ(a.q)),
rate=(xs,f)=>pct(xs.filter(f).length,xs.length)
function issues(){
 let items=workTasks().filter(t=>t.state!==2&&t.due<0).sort((a,b)=>a.due-b.due).map(t=>({id:'t'+t.id,title:t.title,n:'逾期 '+workDaysBetween(t.due,0)+' 个工作日',o:t.owner,icon:'clock',tone:'var(--red)',why:'已超过截止日期 '+iso(t.due)+'。请确认阻塞原因，调整分工或补交成果。',task:t.id}))
 let waiting=db.articles.filter(a=>!a.review&&a.d<0&&isWorkday(a.d))
 if(waiting.length)items.push({id:'review',title:waiting.length+' 篇文章待审核',o:waiting[0].owner,n:'已等待 1 天以上',tone:'var(--gold)',icon:'file',why:'检查稿件中的企业事实和来源，再安排渠道发布。',ids:waiting.map(a=>a.id)})
 let missing=db.pubs.filter(p=>!p.indexed&&p.d<=-3&&p.d>=-6)
 if(missing.length)items.push({id:'index',title:missing.length+' 条发布链接未收录',o:3,n:'发布已满 3 天',tone:'var(--gold)',icon:'link',why:'近一周发布的链接中，以下记录发布已满 3 天，仍未检测到收录。检查链接是否可访问，并核对平台收录记录。',ps:missing.map(p=>p.id)})
 let qs=topics.map((_,q)=>q).filter(q=>{let a=db.answers.filter(v=>v.d>=-6&&v.q===q);return a.length>=8&&a.filter(v=>v.hit).length/a.length<.45})
 if(qs.length)items.push({id:'low',title:qs.length+' 个问题品牌提及率偏低',o:2,n:'近 7 天低于 45%',tone:'var(--vio)',icon:'pulse',why:'近 7 天至少 8 条有效回答，品牌提及率低于演示阈值 45%。对比竞品及其引用来源，优先补充可核验的业务资料。',qs})
 return items.filter(i=>!db.resolved.includes(i.id))
}
