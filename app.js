const $=id=>document.getElementById(id),out=$('out')
let exportData
$('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(exportData,null,2)],{type:'application/json'}))
 link.download='tutorjury.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
let data=sample, batch,index
function add(tag,t){const el=document.createElement(tag);el.textContent=t;out.append(el);return el}
function show(){
 out.replaceChildren()
 const r=batch[index]
 if(!r){
 const s=score(batch)
 $('note').textContent=(data===sample?'引导式 / 直接式':'策略 A / 策略 B')+'　'+s.a+' : '+s.b+'　平局 '+s.tie
 batch.forEach(x=>add('section',x.q+'　→ '+['A','B','平局'][x.vote===2?2:x.vote^Number(x.flip)]+' · '+x.why))
 return
 }
 $('note').textContent=(index+1)+' / '+batch.length
 add('h2',r.q)
 const choices=r.flip?[r.b,r.a]:[r.a,r.b]
 ;[...choices,'同样合适或难以判断'].forEach((v,i)=>{const btn=add('button',v);btn.style.display='block';btn.onclick=()=>{r.vote=i;index++;exportData=batch.slice(0,index);show()}})
}
function start(d){batch=prepare(d);data=d;index=0;exportData=[];show()}
$('reset').onclick=()=>start(data)
$('file').onchange=async e=>{try{start(JSON.parse(await e.target.files[0].text()))}catch(err){$('note').textContent=err.message}}
start(sample)

