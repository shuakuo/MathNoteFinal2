// Every question generator returns an independently computed answer and worked solution.
(() => {
 const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a, choose=a=>a[R(0,a.length-1)], NZ=(a,b)=>{let n=0;while(!n)n=R(a,b);return n;};
 const sign=n=>n<0?'− '+Math.abs(n):'+ '+n;
 const sq=n=>n*n;
 const skills={
 'linear-equation-one-variable': [
 ['等量公理與移項','移項時要在兩邊同時做相反運算。'],
 ['係數與除法','最後須將等式兩邊同除以未知數的係數。'],
 ['兩邊含未知數','先集中未知數與常數，再除以係數。']],
 'simultaneous-linear-equations':[
 ['加減消去法','將兩式相加減消去一個未知數，再代回。'],
 ['代入消去法','將已知關係代入另一個方程式。'],
 ['聯立方程式驗算','將兩個未知數代回兩式，確認同時成立。']],
 'arithmetic-sequence':[
 ['求公差','用後一項減去前一項。'],
 ['第 n 項公式','第 n 項與首項相隔 n−1 個公差。'],
 ['負公差','公差帶負號，數列逐項遞減。']],
 'pythagorean-theorem':[
 ['求斜邊','先求兩股平方和，再取正平方根。'],
 ['求股長','用斜邊平方減去已知股長平方。'],
 ['對角線應用','長方形的對角線是直角三角形的斜邊。']],
 'quadratic-equation':[
 ['平方差與雙根','記得正、負兩根；雙根順序不影響答案。'],
 ['因式分解','乘積為零時，至少一個因式為零。'],
 ['重根','完全平方等於零時只有一個相異根。']],
 'probability':[
 ['樣本空間','列出所有等可能基本結果。'],
 ['事件機率','符合事件結果數除以全部等可能結果數。'],
 ['機率與分數','分母為全部球數，分子為指定顏色球數。']]
 };
 const video={
 'linear-equation-one-variable':{title:'等量公理解一元一次方程式',url:'https://www.youtube.com/watch?v=TGnElBYeoss',source:'桃園市政府教育局國中教育科'},
 'simultaneous-linear-equations':{title:'二元一次聯立方程式：代入與加減消去',url:'https://stv.naer.edu.tw/watch/327493',source:'國家教育研究院愛學網'},
 'arithmetic-sequence':{title:'等差數列的第 n 項',url:'https://www.junyiacademy.org/video/MEaWpVadbZI?parent-topic-id=n-m8b-c01-1',source:'均一教育平台'},
 'pythagorean-theorem':{title:'國中數學：畢氏定理',url:'https://www.youtube.com/watch?v=FdoKEOk6vY8',source:'臺中市政府教育局教學影片'},
 'quadratic-equation':{title:'一元二次方程式：因式分解及公式解',url:'https://www.youtube.com/watch?v=o_ktAG0HtUA',source:'YouTube 數學教學影片'},
 'probability':{title:'認識機率',url:'https://www.junyiacademy.org/video/gTgdld1KGao?parent-topic-id=j-m9a-c07-2_y23',source:'均一教育平台'},
 };
 const get=(id,skill,level)=>{
 const s=skills[id]; if(!s)return null; skill=Math.max(0,Math.min(2,skill)); level=Math.max(1,Math.min(3,level));
 const k=level===1?5:level===2?9:15; let x=NZ(-k,k), y=NZ(-k,k), a=R(2,k), b=R(2,k), c=R(-k,k); let q;
 const Q=(question,answer,steps,labels=['x'],unordered=false)=>({question,answer:Array.isArray(answer)?answer:[answer],steps,labels,unordered});
 switch(id){
 case 'linear-equation-one-variable':
 if(skill===0){q=Q('x '+sign(c)+' = '+(x+c),x,['等式兩邊減去 '+c,'x = '+x]);}
 else if(skill===1){q=Q(a+'x '+sign(c)+' = '+(a*x+c),x,['兩邊減去 '+c+'：'+a+'x = '+a*x,'兩邊同除以 '+a+'，x = '+x]);}
 else {b=R(1,a-1);q=Q(a+'x '+sign(c)+' = '+b+'x '+sign((a-b)*x+c),x,['集中未知數：'+(a-b)+'x = '+(a-b)*x,'x = '+x]);}break;
 case 'simultaneous-linear-equations':
 if(skill===0){q=Q('x + y = '+(x+y)+'；x − y = '+(x-y),[x,y],['兩式相加：2x = '+2*x,'x = '+x+'，代回求得 y = '+y],['x','y']);}
 else if(skill===1){y=a*x;q=Q('y = '+a+'x；x + y = '+(x+y),[x,y],['代入：'+(a+1)+'x = '+(x+y),'x = '+x+'，y = '+y],['x','y']);}
 else {q=Q(a+'x + y = '+(a*x+y)+'；x + y = '+(x+y),[x,y],['第一式減第二式：'+(a-1)+'x = '+(a-1)*x,'x = '+x+'，y = '+y],['x','y']);}break;
 case 'arithmetic-sequence':{
 const d=skill===2?-a:a, n=R(3,k+3), first=R(1,k*2);
 if(skill===0){q=Q([first,first+d,first+2*d].join('、')+'、…，求公差。',d,[(first+d)+' − '+first+' = '+d],['公差']);}
 else {q=Q('首項 '+first+'，公差 '+d+'，求第 '+n+' 項。',first+(n-1)*d,['aₙ = a₁ + (n − 1)d',first+' + '+(n-1)+' × ('+d+') = '+(first+(n-1)*d)],['第 '+n+' 項']);}break;}
 case 'pythagorean-theorem':{
 const triples=level===1?[[3,4,5],[5,12,13],[6,8,10]]:level===2?[[8,15,17],[7,24,25],[9,12,15]]:[[12,35,37],[20,21,29],[16,30,34],[15,20,25]];
 const [m,n,h]=choose(triples);
 if(skill===1)q=Q('斜邊 '+h+'，一股 '+m+'，求另一股。',n,['股長² = '+sq(h)+' − '+sq(m)+' = '+sq(n),'取正平方根：'+n],['股長']);
 else q=Q((skill===2?'長方形長 '+n+'、寬 '+m+'，求對角線長。':'兩股長為 '+m+'、'+n+'，求斜邊。'),h,['長度² = '+sq(m)+' + '+sq(n)+' = '+sq(h),'取正平方根：'+h],[skill===2?'對角線':'斜邊']);break;}
 case 'quadratic-equation':
 if(skill===0)q=Q('x² − '+sq(a)+' = 0，求兩根。',[-a,a],['x² = '+sq(a),'x = ±'+a],['根一','根二'],true);
 else if(skill===1){while(y===x)y=NZ(-k,k);q=Q('x² '+sign(-x-y)+'x '+sign(x*y)+' = 0，求兩根。',[x,y],['因式分解：(x '+sign(-x)+')(x '+sign(-y)+') = 0','x = '+x+' 或 '+y],['根一','根二'],true);}
 else q=Q('x² '+sign(-2*x)+'x '+sign(sq(x))+' = 0，求重根。',x,['因式分解：(x '+sign(-x)+')² = 0','x = '+x]);break;
 case 'probability':{
 const total=R(4,k+6), good=R(1,total-1);
 if(skill===0)q=Q('有 '+total+' 張編號不同的卡片，等機率抽一張，抽到指定一張的機率？',1/total,['全部 '+total+' 種；指定一張為 1 種','P = 1/'+total],['機率']);
 else q=Q('盒中有 '+good+' 顆紅球、'+(total-good)+' 顆白球，等機率抽一顆，抽到紅球的機率？',good/total,['全部 '+total+' 顆，紅球 '+good+' 顆','P = '+good+'/'+total],['機率']);break;}
 }
 return {...q,skill,level,topic:s[skill][0],hint:s[skill][1],lessonId:id};
 };
 window.MATH_ADAPTIVE={skills,video,get};
})();
