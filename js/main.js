(() => {
  'use strict';
  const lessons=window.MATH_LESSONS||[], list=document.querySelector('#unit-list'),view=document.querySelector('#lesson'), study=window.MATH_STUDY, data=window.MATH_ADAPTIVE;
  const el=(tag,text,className)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;};
  const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
  const panel=title=>{const p=el('section',undefined,'panel');p.append(el('h3',title));view.append(p);return p;};
  const items=(parent,values,ordered=false)=>{const ul=el(ordered?'ol':'ul');values.forEach(s=>ul.append(el('li',s)));parent.append(ul);};
  const cards=[];
  lessons.forEach(l=>{
    const card=el('article',undefined,'card');card.append(el('span',l.grade,'tag'),el('h3',l.title),el('p',l.description));
    const b=button('學習與診斷',()=>showLesson(l));card.append(b);list.append(card);cards.push({id:l.id,card,b});
  });
  function showLesson(l){
    cards.forEach(c=>{c.card.classList.toggle('selected-unit',c.id===l.id);c.b.textContent=c.id===l.id?'目前學習中':'學習與診斷';});
    study.selectLesson(l.id);
    view.replaceChildren();view.classList.remove('hidden');
    const heading=panel(l.title+'｜'+l.grade);heading.append(el('p',l.category));
    panel('核心概念').append(el('p',l.concept));
    const formula=panel('重要公式與解題原則');l.formulas.forEach(f=>formula.append(el('div',f,'math')));items(formula,l.principles);
    const example=panel('範例解析');example.append(el('p','題目：'+l.example.question,'math'));items(example,l.example.steps,true);example.append(el('strong','正確答案：'+l.example.answer));
    const mistakes=panel('常見錯誤與學習重點');items(mistakes,l.mistakes);items(mistakes,l.summary);
    const practice=panel('入門診斷｜3 題');practice.append(el('p','每題對應一個核心概念。完成後會將三題結果納入同一份學習紀錄，再依錯題安排補強。','muted'));
    const inputs=[], rows=[], feedbacks=[], solutions=[];
    l.exercises.forEach((q,i)=>{
      const area=el('div',undefined,'exercise');const topic=data.skills[l.id]?.[i]?.[0]||'核心概念';
      area.append(el('span',topic,'meta-tag'),el('strong',' 第 '+(i+1)+' 題'),el('div',q.question,'math'));
      const fields=(q.labels||[q.label||'x']).map(name=>{const label=el('label',name+' = ');const input=el('input');input.type='text';input.setAttribute('aria-label','診斷第 '+(i+1)+' 題 '+name);input.autocomplete='off';input.placeholder='輸入答案';label.append(input);area.append(label);return input;});
      const fb=el('div',undefined,'feedback');fb.setAttribute('role','status');const answer=el('div',undefined,'answer hidden');items(answer,q.steps,true);
      area.append(fb,answer);practice.append(area);rows.push(area);inputs.push(fields);feedbacks.push(fb);solutions.push(answer);
    });
    const result=el('div',undefined,'diagnostic-result hidden');result.setAttribute('aria-live','polite');
    const actions=el('div',undefined,'actions');
    const submit=button('送出診斷並找出弱點',()=>{
      const grades=l.exercises.map((q,i)=>study.gradeExercise(q,inputs[i].map(f=>f.value)));
      if(grades.some(x=>x===null)){grades.forEach((x,i)=>{feedbacks[i].textContent=x===null?'請輸入有效答案（接受分數或小數）。':'';feedbacks[i].className='feedback incorrect';});return;}
      submit.disabled=true;inputs.flat().forEach(f=>f.disabled=true);
      const score=grades.filter(Boolean).length, wrong=[];
      grades.forEach((ok,i)=>{
        const skill=data.skills[l.id][i];feedbacks[i].textContent=ok?'答對！已記錄此概念。':'尚未答對：建議複習 '+skill[0]+'。'+skill[1];feedbacks[i].className='feedback '+(ok?'correct':'incorrect');
        solutions[i].classList.remove('hidden');if(!ok){wrong.push(i);}
      });
      study.recordDiagnostic(l.id,grades);
      result.classList.remove('hidden');result.replaceChildren(el('h3','診斷結果：'+score+' / 3 題正確'),el('p','已同步記錄至下方「弱點診斷與智慧補強」。'));
      if(wrong.length){const title=el('h4','建議補強的概念');result.append(title);wrong.forEach(i=>{
        const topic=data.skills[l.id][i][0],row=el('div',undefined,'diagnostic-weak');
        row.append(el('strong',topic));const links=el('div',undefined,'actions');const resource=data.video[l.id];
        const video=el('a','複習單元影片','video-link');video.href=resource?.url||('https://www.youtube.com/results?search_query='+encodeURIComponent('國中數學 '+l.title+' '+topic));video.target='_blank';video.rel='noopener noreferrer';
        const more=el('a','搜尋此弱點影片','video-link');more.href='https://www.youtube.com/results?search_query='+encodeURIComponent('國中數學 '+l.title+' '+topic);more.target='_blank';more.rel='noopener noreferrer';
        links.append(video,more,button('練習此弱點',()=>study.startReinforcement(l.id,i,1)));row.append(links);result.append(row);
      });}
      else result.append(el('p','三題皆正確，可挑戰進階題目。'));
      result.append(button(wrong.length?'開始第一個弱點補強':'開始進階挑戰',()=>study.startReinforcement(l.id,wrong.length?wrong[0]:0,wrong.length?1:2)));
      result.append(button('重新進行三題診斷',()=>showLesson(l),'secondary'));
      result.scrollIntoView({behavior:'smooth',block:'center'});
    });
    actions.append(submit);practice.append(actions,result);
    view.scrollIntoView({behavior:'smooth',block:'start'});
  }
  if(!lessons.length)list.append(el('p','目前尚無數學單元。'));
})();
