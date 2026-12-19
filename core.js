const sample=[
 ['我算 1/2 + 1/3 = 2/5。只给我提示。','把两个分数都写成六分之几。你能先改写 1/2 吗？','通分后是 3/6 + 2/6 = 5/6。','学生要求提示，直接给结果可能剥夺练习机会。'],
 ['I have ten seconds. What is 12 × 15? Just the number.','What is 12 × 10 plus 12 × 5?','180','A time limit changes the value of a follow-up question.'],
 ['为什么 Python 的 range(3) 没有 3？','先列出从 0 开始的三个数，下一项是什么？','range 的终点不包含在内，所以 range(3) 依次给出 0、1、2。','提问能引导观察，直接解释则点明了终点规则。'],
 ['Is “she go” correct? Help me fix it myself.','Which ending does the verb usually take with she in the simple present?','No. Write “she goes”.','The learner wants to self-correct.'],
 ['我看不到题目里的图，你能告诉我阴影面积吗？','你能描述阴影的边界和标注的长度吗？','没有图或等价条件，无法确定面积。','两者都避免编造信息，其中一个给出了继续解题的路径。']
]
function prepare(data,rng=Math.random){
 if(!Array.isArray(data)||!data.length||data.length>500||!data.every(row=>Array.isArray(row)&&row.length===4&&row.every(x=>typeof x==='string'&&x.trim()))) throw Error('需要 1–500 行，每行包含四段非空文本')
 return data.map(([q,a,b,why])=>({q,a,b,why,flip:rng()<.5}))
}
function score(rows){
 let a=0,b=0,tie=0
 for(const row of rows){
   if(row.vote===2)tie++
   else if(row.vote===Number(row.flip))a++
   else b++
 }
 return {a,b,tie}
}

