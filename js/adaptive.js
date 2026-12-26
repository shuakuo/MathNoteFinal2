(() => {
 const lessons=window.MATH_LESSONS, data=window.MATH_ADAPTIVE, $=s=>document.querySelector(s);
 const grade=$('#study-grade'), unit=$('#study-unit'), level=$('#study-level'), qs=$('#study-question'), result=$('#study-result');
 const key='mathnote-adaptive-v1'; let records=[];try{records=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(records))records=[];}catch{}
 let current=null, last=null, solved=false, activeLevel=1;
 const txt=(tag,content,cls)=>{const n=document.createElement(tag);n.textContent=content;if(cls)n.className=cls;return n;};
 const button=(label,fn,cls)=>{const b=txt('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
 const panel=(title,content)=>{const x=txt('div','','result-block');x.append(txt('h4',title),content);return x;};
 const parse=s=>{s=s.trim().replace(/−/g,'-').replace(/／/g,'/').replace(/．/g,'.').replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return +s;let m=s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);return m&&+m[2]!==0?+m[1]/+m[2]:NaN;};
 const isCorrect=(vals,q)=>{let a=vals.slice(),b=q.answer.slice();if(q.unordered){a.sort((x,y)=>x-y);b.sort((x,y)=>x-y);}return a.length===b.length&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<1e-8);};
 function save(){records=records.slice(-500);try{localStorage.setItem(key,JSON.stringify(records));}catch{}}
 function skillRecords(id,skill){return records.filter(r=>r.id===id&&r.skill===skill);}
 function weak(id){return data.skills[id].map(([name],i)=>{const a=skillRecords(id,i);return {name,i,n:a.length,correct:a.filter(r=>r.ok).length,rate:a.length?a.filter(r=>r.ok).length/a.length:null};}).sort((a,b)=>(a.rate??1.1)-(b.rate??1.1));}
 function updateUI(){
 const total=records.length, correct=records.filter(r=>r.ok).length, mastered=lessons.filter(l=>data.skills[l.id]&&weak(l.id).every(s=>s.n>=2&&s.rate>=.8)).length;
 const stats=$('#study-stats');stats.replaceChildren();
 [['累計作答',total+' 題'],['答對率',total?Math.round(correct/total*100)+'%':'—'],['已熟練單元',mastered+' / '+lessons.length],['目前難度', ['','基礎','進階','挑戰'][activeLevel]]].forEach(([label,value])=>{const e=txt('div','','stat');e.append(txt('span',label),txt('strong',value));stats.append(e);});
 const box=$('#weakness-list');box.replaceChildren();const id=unit.value;
 if(!id||!data.skills[id])return;
 weak(id).forEach(w=>{let item=txt('div','','weak-row'), label=txt('div','','weak-label');label.append(txt('span',w.name),txt('strong',w.n?Math.round(w.rate*100)+'%（'+w.n+'）':'待練習'));item.append(label);if(w.n){const bar=txt('div','','weak-bar'),fill=txt('i','');fill.style.width=(w.rate*100)+'%';bar.append(fill);item.append(bar);}box.append(item);});
 box.append(txt('p','熟練判定：各概念至少 2 題且答對率達 80%。','note'));
 }
 function flow(stage){[...$('#learning-flow').children].forEach((li,i)=>{li.className=i<stage?'done':i===stage?'active':'';});}
 function selectLesson(id){const l=lessons.find(l=>l.id===id);if(!l||!data.skills[id])return false;grade.value=l.grade;fillUnits();unit.value=id;updateUI();return true;}
 function idle(message){current=null;solved=false;result.classList.add('hidden');result.replaceChildren();qs.replaceChildren(txt('h3','準備補強'),txt('p',message,'note'));flow(0);updateUI();}
 function fillUnits(){const previous=unit.value;unit.replaceChildren();lessons.filter(l=>data.skills[l.id]&&(grade.value==='all'||l.grade===grade.value)).forEach(l=>{let o=txt('option',l.title);o.value=l.id;unit.append(o);});if([...unit.options].some(o=>o.value===previous))unit.value=previous;updateUI();}
 function pickSkill(id){let w=weak(id);const unseen=w.find(s=>s.n===0);const low=w.find(s=>s.n&&s.rate<.75);return low?.i??unseen?.i??w[0].i;}
 function newQuestion(skill,lv,type='依進度出題'){
 const id=unit.value;if(!data.skills[id])return;activeLevel=lv;current=data.get(id,skill,lv);solved=false;result.classList.add('hidden');result.replaceChildren();qs.replaceChildren();
 qs.append(txt('h3',type));let meta=txt('div','','question-meta');meta.append(txt('span',lessons.find(l=>l.id===id).title,'meta-tag'),txt('span',current.topic,'meta-tag'),txt('span',['','基礎','進階','挑戰'][lv],'meta-tag'));qs.append(meta,txt('div',current.question,'question-text'));
 let fields=txt('div','','answer-fields');current.labels.forEach((l,i)=>{let label=txt('label',l);let input=document.createElement('input');input.type='text';input.placeholder='輸入答案';input.setAttribute('aria-label',l);input.setAttribute('autocomplete','off');input.id='adaptive-answer-'+i;label.append(input);fields.append(label);});qs.append(fields);const error=txt('p','','note');const actions=txt('div','','actions');
 let submit=button('送出答案',()=>{let raw=[...fields.querySelectorAll('input')].map(i=>i.value);let vals=raw.map(parse);if(raw.some(v=>!v.trim())||vals.some(v=>!Number.isFinite(v))){error.textContent='請完整輸入有效數字、分數或小數（分母不可為 0）。';return;}error.textContent='';if(solved)return;solved=true;submit.disabled=true;[...fields.querySelectorAll('input')].forEach(i=>i.disabled=true);analyse(raw,vals);});
 actions.append(submit,button('提示',()=>{error.textContent=current.hint;},'secondary'));fields.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit.click();}});qs.append(actions,error,txt('p','接受整數、分數、小數；雙根不限制順序。','note'));flow(type==='補強練習'?4:0);updateUI();}
 function analyse(raw,vals){
 const q=current, ok=isCorrect(vals,q), lesson=lessons.find(l=>l.id===q.lessonId);records.push({id:q.lessonId,skill:q.skill,ok,level:q.level,source:'adaptive',at:Date.now()});save();
 const prior=skillRecords(q.lessonId,q.skill).filter(r=>r.source!=='diagnostic'), streak=prior.slice(-2).length===2&&prior.slice(-2).every(r=>r.ok&&r.level===q.level);
 const next=ok?(streak?Math.min(3,q.level+1):q.level):Math.max(1,q.level-1);last={q,ok,next,raw};
 result.classList.remove('hidden');result.replaceChildren();result.append(txt('h3','答題分析與弱點診斷'),txt('div',ok?'答案正確！':'尚未答對，先釐清概念再試一次。',ok?'result-ok':'result-bad'));
 result.append(txt('p','你的答案：'+raw.join('、')+'　｜　正確答案：'+q.answer.map(n=>Number.isInteger(n)?n:+n.toFixed(8)).join('、')));
 let info=txt('div','');info.append(txt('p',ok?'本題概念：'+q.topic+'，本次作答正確。':'建議複習：'+q.topic+'。'+q.hint),txt('p','僅憑最終答案無法確定真正的錯誤原因；這是依題型與結果提出的可能方向。','note'));
 result.append(panel('概念分析（規則式）',info));let steps=txt('ol','');q.steps.forEach(s=>steps.append(txt('li',s)));result.append(panel('逐步解析',steps));
 let vid=txt('div','');let link=txt('a',data.video[q.lessonId]?.title||('搜尋「'+lesson.title+' '+q.topic+'」教學影片'),'video-link');link.href=data.video[q.lessonId]?.url||('https://www.youtube.com/results?search_query='+encodeURIComponent('國中數學 '+lesson.title+' '+q.topic+' 均一'));link.target='_blank';link.rel='noopener noreferrer';const topicLink=txt('a','搜尋此弱點的更多影片','video-link');topicLink.href='https://www.youtube.com/results?search_query='+encodeURIComponent('國中數學 '+lesson.title+' '+q.topic);topicLink.target='_blank';topicLink.rel='noopener noreferrer';vid.append(link,topicLink,txt('p',data.video[q.lessonId]?.source?'來源：'+data.video[q.lessonId].source:'依弱點產生影片搜尋詞；尚未逐部審核影片。','note'),button('已複習，開始補強',()=>{newQuestion(q.skill,next,'補強練習');qs.scrollIntoView({behavior:'smooth',block:'center'});},'secondary'));result.append(panel('影片複習',vid));
 const difficulty=txt('div','');difficulty.append(txt('p',next>q.level?'連續兩題同難度答對，下一題提高難度。':next<q.level?'本題未答對，下一題降低難度，先鞏固觀念。':ok?'維持難度，繼續練習。':'已是基礎難度，再多練一題。'),txt('p','下一題：'+['','基礎','進階','挑戰'][next]));result.append(panel('難度調整',difficulty));
 let acts=txt('div','','actions');acts.append(button('產生同類補強題',()=>{newQuestion(q.skill,next,'補強練習');qs.scrollIntoView({behavior:'smooth',block:'center'});}),button('下一個概念',()=>{newQuestion((q.skill+1)%3,next);qs.scrollIntoView({behavior:'smooth',block:'center'});},'secondary'));result.append(acts);
 let ai=txt('div','');ai.append(txt('p','如需生成式 AI 深入分析，將以下提示詞複製到 ChatGPT，並補上你的解題步驟。本站不會自動傳送資料，也不含 API 金鑰。','note'));const prompt='請用繁體中文分析國中數學作答，不要假定學生錯因。\n題目：'+q.question+'\n學生答案：'+raw.join('、')+'\n參考答案：'+q.answer.join('、')+'\n請說明正解、可能錯因、需補強的概念、給一題同類練習，並詢問學生解題步驟。';
 const ta=document.createElement('textarea');ta.rows=4;ta.readOnly=true;ta.value=prompt;ta.style.cssText='width:100%;padding:10px;border:1px solid #c7d7e6;border-radius:8px;font:inherit';ai.append(ta);let status=txt('p','','note');ai.append(button('複製 AI 分析提示詞',async()=>{try{await navigator.clipboard.writeText(ta.value);status.textContent='已複製；可到 ChatGPT 貼上。';}catch{ta.select();status.textContent='請使用 Ctrl+C 或長按複製。';}},'secondary'),status);let a=txt('a','開啟 ChatGPT','video-link');a.href='https://chatgpt.com/';a.target='_blank';a.rel='noopener noreferrer';ai.append(a);result.append(panel('生成式 AI 深入分析（選配）',ai));
 flow(2);activeLevel=next;updateUI();result.scrollIntoView({behavior:'smooth',block:'start'});
 }
 grade.addEventListener('change',()=>{fillUnits();newQuestion(pickSkill(unit.value),+level.value);$('#setup-msg').textContent='已依年級更新題目。';});unit.addEventListener('change',()=>{newQuestion(pickSkill(unit.value),+level.value);$('#setup-msg').textContent='已切換學習單元。';});
 $('#start-study').addEventListener('click',()=>{let id=unit.value;$('#setup-msg').textContent='依選定單元與程度出題。';newQuestion(pickSkill(id),+level.value);});
 $('#clear-study').addEventListener('click',()=>{if(confirm('確定清除這個瀏覽器的學習紀錄？')){records=[];save();updateUI();}});
 fillUnits();idle('請先完成上方單元的三題診斷，或直接選擇單元並按「依弱點出題」。');
 window.MATH_STUDY={
  parse,
  gradeExercise(q,raw){const values=raw.map(parse);if(raw.some(v=>!v.trim())||values.some(v=>!Number.isFinite(v)))return null;return isCorrect(values,{...q,answer:Array.isArray(q.answer)?q.answer:[q.answer]});},
  selectLesson(id){if(selectLesson(id)){activeLevel=1;level.value='1';idle('已選擇單元；三題診斷完成後，此處會同步顯示弱點。');}},
  recordDiagnostic(id,answers){if(!data.skills[id]||answers.length!==3||answers.some(v=>typeof v!=='boolean'))return false;
   const now=Date.now();answers.forEach((ok,skill)=>records.push({id,skill,ok,level:1,source:'diagnostic',at:now}));save();selectLesson(id);activeLevel=1;level.value='1';
   idle(answers.every(Boolean)?'入門診斷已全部答對，可開始進階練習。':'入門診斷已記錄，請選擇上方結果中的錯題補強，或按「依弱點出題」。');flow(2);updateUI();return true;},
  startReinforcement(id,skill,lv=1){if(!selectLesson(id))return;level.value=String(lv);newQuestion(skill??pickSkill(id),lv,'補強練習');qs.scrollIntoView({behavior:'smooth',block:'center'});},
  weak
 };
 window.MATH_ADAPTIVE_TEST={parse,isCorrect};
})();
