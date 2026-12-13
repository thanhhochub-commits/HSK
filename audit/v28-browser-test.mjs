// V28 release gate: test the real site, no production account, no payment, no external API.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless:true});
const results=[];
try {
 for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
  const context=await browser.newContext({viewport});
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   return url.hostname==='127.0.0.1'?route.continue():route.abort();
  });
  // Mock only the OS speech interface: check actual application click wiring and language selection.
  // This does NOT certify audible output, tones, pronunciation, or physical-device support.
  await context.addInitScript(()=>{
   const audit=window.__v28SpeechAudit={spoken:[],alerts:[],voices:[
    {name:'Cantonese',lang:'zh-HK'},{name:'English',lang:'en-US'},
    {name:'Taiwan Mandarin',lang:'zh-TW'},{name:'Mandarin',lang:'zh-CN'}]};
   Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {constructor(text){this.text=text;}}});
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
    getVoices:()=>audit.voices, cancel:()=>{}, addEventListener:()=>{}, removeEventListener:()=>{},
    speak:u=>{audit.spoken.push({text:u.text,lang:u.lang,voice:u.voice?.lang,rate:u.rate});audit.current=u;u.onstart?.();if(!audit.hold)u.onend?.();}
   }});
   window.alert=message=>audit.alerts.push(String(message));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const open=async hash=>{
   await page.goto('http://127.0.0.1:8765/index.html#'+hash,{waitUntil:'domcontentloaded'});
   await page.locator('main[data-view]').waitFor();
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3);
   assert(!overflow,'Horizontal page overflow: '+hash+' @ '+viewport.width);
  };
  await open('home');
  const stats=await page.evaluate(()=>window.HSKDuckVocabularyAudit);
  assert(stats,'Vocabulary model missing');
  assert.equal(stats.missing,0);assert.equal(stats.overlap,0);
  assert.equal(stats.unique,11866,'Runtime vocabulary count changed; review identity and coverage before updating baseline');
  const authored=await page.evaluate(()=>window.HSK_EXTRA_V27.lessonOverrides.length);
  assert.equal(authored,stats.extraPacks,'Authored records differ from actual runtime packs');
  assert.equal(authored,653);
  const editorial=await page.evaluate(()=>window.HSKDuckV28EditorialAudit);
  assert.equal(editorial.reviewed.length,37);
  assert.equal(editorial.remainingFlagged,0);
  for(const key of ['5:1010','79:303'])assert(editorial.meaningReviewed.includes(key),'New contextual gloss correction not applied: '+key);
  if(viewport.width===1440){
   const textbooks=await page.evaluate(()=>window.HSKDuckAuditTextbooksV28());
   console.log('TEXTBOOK_AUDIT',JSON.stringify(textbooks));
   assert.equal(textbooks.lessons,170);
   assert.deepEqual(textbooks.missing,[]);
   assert.deepEqual(textbooks.invalid,[]);
  }
  for(const route of ['roadmap','vocab','grammar','listening','exam','progress','account','pro','settings']){
   await open(route);
   assert.equal(await page.locator('main').getAttribute('data-view'),route);
  }
  for(const level of [1,2,3,4,5,6,79]){
   const id=await page.evaluate(level=>window.HSK_EXTRA_V27.lessonOverrides.find(x=>x.level===level)?.id,level);
   await open('textbook-lesson?id='+id);
   await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
   console.log('LESSON_GRAMMAR',viewport.width,id,await page.evaluate(()=>location.hash));
   await page.locator('.duck-reviewed-knowledge').waitFor();
   assert.equal(await page.locator('.duck-reviewed-knowledge .duck-grammar-example').count(),2);
   assert(await page.locator('.duck-reviewed-knowledge [data-action=duckGrammarSpeak]').count()>0,'Missing speech button '+id);
   // Hash navigation can reuse the same document; restore voices between lessons.
   await page.evaluate(()=>{const a=window.__v28SpeechAudit;a.voices=[
    {name:'Cantonese',lang:'zh-HK'},{name:'English',lang:'en-US'},
    {name:'Taiwan Mandarin',lang:'zh-TW'},{name:'Mandarin',lang:'zh-CN'}];a.spoken.length=0;a.alerts.length=0;});
   const speakButton=page.locator('.duck-reviewed-knowledge [data-action=duckGrammarSpeak]').first();
   const expectedSentence=await speakButton.getAttribute('data-sentence');
   assert(expectedSentence?.trim(),'Missing pronunciation sentence '+id);
   await speakButton.click();
   const spoken=await page.evaluate(()=>window.__v28SpeechAudit.spoken.at(-1));
   assert.equal(spoken?.text,expectedSentence);
   assert.equal(spoken?.lang,'zh-CN');
   assert.equal(spoken?.voice,'zh-CN');
   assert(Number.isFinite(spoken?.rate)&&spoken.rate>0);
   // A Cantonese-only or non-Chinese voice list must not produce misleading Mandarin audio.
   await page.evaluate(()=>{const a=window.__v28SpeechAudit;a.voices=[{name:'Cantonese',lang:'zh-HK'},{name:'English',lang:'en-US'}];a.spoken.length=0;a.alerts.length=0;});
   await speakButton.click();
   const unavailable=await page.evaluate(()=>({spoken:window.__v28SpeechAudit.spoken,alerts:window.__v28SpeechAudit.alerts}));
   assert.equal(unavailable.spoken.length,0);
   assert(unavailable.alerts.some(x=>x.includes('Mandarin')),'Missing Mandarin unavailable warning');
   console.log('SPEECH_BUTTON_WIRING_PASS',viewport.width,level);

  }
  // HSK5 lesson 18 source headings verified from original scan, and Capstone printed numbering gap.
  await open('textbook-lesson?id=book-5-18');
  await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
  await page.locator('.duck-reviewed-knowledge').waitFor();
  const headings=await page.locator('.duck-reviewed-knowledge .duck-roadmap-grammar-point h3').allTextContents();
  assert.deepEqual(headings.slice().sort(),['极其','其余','（由此）可见…','目前 / 现在'].sort());
  assert.equal(await page.locator('.duck-reviewed-knowledge .duck-grammar-example').count(),8);
  assert.match(await page.locator('.duck-curriculum-source').innerText(),/trang in 162/);
  await open('textbook-lesson?id=book-79-15');
  await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
  await page.locator('.duck-reviewed-knowledge').waitFor();
  assert.match(await page.locator('.duck-curriculum-source').innerText(),/sách đánh số từ 3 sang 5/);
  console.log('CURRICULUM_SOURCE_GAPS_PASS',viewport.width);
  // Both legitimate same-sound words must appear together as the correct answer.
  for(const [id,pair] of [["extra-79-verb-70","启程 / 起程"],["extra-79-adjective-5","纯朴 / 淳朴"]]){
   await open('textbook-lesson?id='+id);
   await page.locator('[data-action=duckLessonStage][data-value=practice]').first().click();
   await page.locator('.duck-apply-choices').waitFor();
   const contextMode=page.locator('.duck-apply-choices [data-mode="context"]');
   await contextMode.click();
   const question=page.locator('#duckV8Quiz fieldset').filter({hasText:pair});
   assert.equal(await question.count(),1,'Expected one unambiguous combined question '+id);
   assert.match(await question.locator('legend').innerText(),/Chọn cặp từ đều/);
   await question.getByText(pair,{exact:true}).click();
   assert.equal(await question.locator('input:checked').count(),1);
   console.log('CURRICULUM_PAIRED_WORD_PASS',viewport.width,id);
  }
  // Exercise real scoring, incomplete submissions, and persisted lesson mastery.
  const lesson=await page.evaluate(()=>window.HSK_EXTRA_V27.lessonOverrides[0]);
  await open('textbook-lesson?id='+lesson.id);
  await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
  await page.locator('#duckV8Quiz').waitFor();
  const submit=page.locator('[data-action=duckV8Submit][data-value=grammar]');
  await submit.click();
  assert.match(await page.locator('#duckV8Feedback').innerText(),/Vui lòng/);
  const choices=page.locator('#duckV8Quiz label');
  let correct=-1,wrong=-1;
  for(let i=0;i<await choices.count();i++){
   if((await choices.nth(i).innerText()).trim()===lesson.rule)correct=i;
   else wrong=i;
  }
  assert(correct>=0&&wrong>=0,'Expected distinct grammar options');
  await choices.nth(wrong).click();await submit.click();
  assert.match(await page.locator('#duckV8Feedback').innerText(),/Cần ôn lại/);
  await choices.nth(correct).click();await submit.click();
  assert.match(await page.locator('#duckV8Feedback').innerText(),/Kết quả đã được lưu/);
  // Persist feedback and the functional Continue action, not just its text.
  await page.locator('[data-action=duckLessonStage][data-value=read]').first().click();
  await page.locator('.duck-lesson-workspace[data-study-mode=read]').waitFor();
  await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
  await page.locator('.duck-lesson-workspace[data-study-mode=grammar]').waitFor();
  assert.equal(await page.locator('#duckV8Quiz input:checked').count(),1);
  assert.match(await page.locator('#duckV8Feedback').innerText(),/Kết quả đã được lưu/);
  const restoredAction=page.locator('#duckV8Feedback [data-action=duckResume]');
  assert.equal((await restoredAction.innerText()).trim(),'Tiếp tục học');
  await restoredAction.click();
  await page.locator('.duck-lesson-workspace[data-study-mode=flash]').waitFor();
  console.log('CURRICULUM_DRAFT_ACTION_PASS',viewport.width);
  // Reopen the completed grammar stage so the separate resume regression still exercises its saved value.
  await page.locator('[data-action=duckLessonStage][data-value=grammar]').first().click();
  await open('textbook-lesson?id='+lesson.id);
  await page.locator('.duck-summary-item[data-value=grammar]').waitFor();
  assert.match(await page.locator('.duck-summary-item[data-value=grammar]').innerText(),/Đã hoàn thành/);
  console.log('SCORING_PERSISTENCE_PASS',viewport.width);
  // A passed stage must not trap Continue on a completed activity.
  const summary=page.locator('.duck-summary-top [data-action=duckLessonStage]');
  assert.equal(await summary.getAttribute('data-value'),'flash','Continue must select unfinished vocabulary rather than passed grammar');
  await summary.click();
  await page.locator('.duck-lesson-workspace[data-study-mode=flash]').waitFor();
  await page.locator('[data-action=duckLessonStage][data-value=read]').first().click();
  await page.locator('.duck-lesson-workspace[data-study-mode=read]').waitFor();
  await page.locator('[data-action=duckLessonExit]').first().click();
  await page.locator('.duck-summary-top').waitFor();
  assert.equal(await summary.getAttribute('data-value'),'read','Continue must preserve an unfinished stage intentionally selected by learner');
  await summary.click();
  await page.locator('.duck-lesson-workspace[data-study-mode=read]').waitFor();
  console.log('CURRICULUM_RESUME_UNFINISHED_PASS',viewport.width);

  // Dictation: reveal and incorrect answers never count; correct submission is idempotent.
  await open('textbook-lesson?id='+lesson.id);
  await page.locator('[data-action=duckLessonStage][data-value=listen]').first().click();
  const listen=page.locator('.duck-listen-shared');
  await listen.waitFor();
  const listenId=await listen.getAttribute('data-listen-item');
  const readProgress=()=>page.evaluate(id=>window.HSKDuckLocalAuditV28.listenDone(id),lesson.id);
  const initial=await readProgress();
  await listen.locator('[data-action=duckV812Reveal]').click();
  const answer=(await page.locator('#duckListenAnswer b').innerText()).trim();
  assert(answer,'Missing dictation answer');
  assert.equal(await readProgress(),initial,'Reveal must not award completion');
  await listen.locator('[data-action=duckV812Reveal]').click();
  await page.locator('#duckLinkedInput').fill('not the Chinese sentence');
  await listen.locator('[data-action=duckV8Dictation]').click();
  assert.match(await page.locator('#duckLinkedFeedback').innerText(),/Chưa khớp/);
  assert.equal(await readProgress(),initial);
  // Start, change rate while playing, stop, ignore stale completion, and handle speech errors.
  await page.evaluate(()=>{const a=window.__v28SpeechAudit;a.voices=[{name:'Mandarin',lang:'zh-CN'}];a.hold=true;a.spoken.length=0;});
  const play=listen.locator('[data-action=duckV8Listen]');
  await play.click();
  assert.equal(await play.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.__v28SpeechAudit.spoken.at(-1).text),answer);
  await page.evaluate(()=>{window.__v28SpeechAudit.previous=window.__v28SpeechAudit.current;});
  await listen.locator('#duckListenRate').selectOption('0.7');
  assert.equal(await page.evaluate(()=>window.__v28SpeechAudit.spoken.at(-1).rate),0.7);
  await page.evaluate(()=>window.__v28SpeechAudit.previous.onend?.());
  assert.equal(await play.getAttribute('aria-pressed'),'true','Stale speech event interrupted current playback');
  await play.click();
  assert.equal(await play.getAttribute('aria-pressed'),'false');
  await play.click();
  await page.evaluate(()=>window.__v28SpeechAudit.current.onerror?.());
  assert.equal(await play.getAttribute('aria-pressed'),'false');
  assert.match(await page.locator('#duckV8AudioStatus').innerText(),/Không phát được/);
  await page.evaluate(()=>{window.__v28SpeechAudit.hold=false;});
  await page.locator('#duckLinkedInput').fill(answer);
  await listen.locator('[data-action=duckV8Dictation]').click();
  assert.match(await page.locator('#duckLinkedFeedback').innerText(),/Chính xác/);
  assert.equal(await readProgress(),initial+1);
  const xp=await page.evaluate(()=>window.HSKDuckLocalAuditV28.xp());
  await listen.locator('[data-action=duckV8Dictation]').click();
  assert.equal(await readProgress(),initial+1);
  assert.equal(await page.evaluate(()=>window.HSKDuckLocalAuditV28.xp()),xp,'Repeat answer must not grant XP twice');
  assert.match(await page.locator('#duckLinkedFeedback').innerText(),/Chính xác/,'Grading switched away from displayed sentence');
  await play.click();
  assert.equal(await page.evaluate(()=>window.__v28SpeechAudit.spoken.at(-1).text),answer,'Replay switched away from displayed sentence');
  await listen.locator('[data-action=duckV812Reveal]').click();
  assert.equal((await page.locator('#duckListenAnswer b').innerText()).trim(),answer,'Reveal switched away from displayed sentence');

  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('main[data-view]').waitFor();
  assert.equal(await readProgress(),initial+1,'Dictation mastery not persisted');
  await open('listening?id='+lesson.id+'&audio='+encodeURIComponent(listenId));
  await page.locator('.duck-listen-shared').waitFor();
  assert.match(await page.locator('#duckLinkedFeedback').innerText(),/đã trả lời đúng/);
  assert.equal(await page.locator('#duckListenRate').inputValue(),'0.7');
  console.log('DICTATION_PLAYBACK_PERSISTENCE_PASS',viewport.width);
  // Actual lesson UI regression: 结果 is a noun in HSK3/4 and a verb in HSK6.
  for(const [lessonId,py] of [["book-3-15","jiéguǒ"],["book-6-23","jiēguǒ"],["extra-4-noun-6","jiéguǒ"]]){
   await open('textbook-lesson?id='+lessonId);
   await page.locator('[data-action=duckLessonStage][data-value=flash]').first().click();
   const resultCard=page.locator('.flash-layout > .flash-central');
   await resultCard.waitFor();
   let found=false;
   for(let i=0;i<50;i++){
    const current=await resultCard.locator('.flash-v714-front .hanzi').textContent();
    if(current.trim()==='结果'){
     assert.equal((await resultCard.locator('.flash-v714-front .duck-focus-pinyin').textContent()).trim(),py);
     const readingNote=page.locator('.duck-focus-layout .duck-reading-note-v28');
     assert.equal(await readingNote.count(),1);
     assert.equal(await readingNote.isVisible(),false,"Reading note must be hidden on front face");
     await resultCard.click();
     await readingNote.waitFor({state:"visible"});
     assert.match(await readingNote.innerText(),/jiēguǒ: kết trái; jiéguǒ: kết quả/);
     assert.match(await readingNote.innerText(),/Cây ăn quả bắt đầu kết trái/);
     await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
     await resultCard.click();
     await readingNote.waitFor({state:"hidden"});
     await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
     found=true;break;
    }
    await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
    await page.locator('[data-action=flashAgain]').click();
    await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
   }
   assert(found,'Expected 结果 in lesson flashcards: '+lessonId);
   console.log('CURRICULUM_RESULT_UI_PASS',viewport.width,lessonId,py);
  }
  // Flashcard queue: retry, remember, undo, reload. Check real UI click handlers.
  await open('textbook-lesson?id='+lesson.id);
  await page.locator('[data-action=duckLessonStage][data-value=flash]').first().click();
  await page.locator('.duck-lesson-workspace[data-study-mode=flash] .flash-central').waitFor();
  const flashState=()=>page.evaluate(id=>window.HSKDuckLocalAuditV28.flash(id),lesson.id);
  const start=await flashState();
  assert(start.queue.length>1,'Expected multiple fresh flashcards');
  const card=page.locator('.flash-layout > .flash-central');
  await card.click();
  assert.equal(await card.getAttribute('aria-pressed'),'true');
  await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
  await page.locator('[data-action=flashAgain]').click();
  await page.waitForFunction(({id,n})=>window.HSKDuckLocalAuditV28.flash(id).again===n,{id:lesson.id,n:start.again+1});
  const retry=await flashState();
  assert.deepEqual(retry.queue,start.queue.slice(1).concat(start.queue[0]));
  assert.equal(retry.done,start.done);assert.deepEqual(retry.passed,start.passed);
  await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
  await page.locator('[data-action=prevflash]').click();
  await page.waitForFunction(({id,n})=>window.HSKDuckLocalAuditV28.flash(id).again===n,{id:lesson.id,n:start.again});
  assert.deepEqual(await flashState(),start,'Undo retry should restore queue and state');
  await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
  await page.locator('[data-action=nextflash]').click();
  await page.waitForFunction(({id,n})=>window.HSKDuckLocalAuditV28.flash(id).done===n,{id:lesson.id,n:start.done+1});
  const remembered=await flashState();
  assert.deepEqual(remembered.queue,start.queue.slice(1));
  assert(remembered.passed.includes(start.queue[0]));
  assert.equal(remembered.passed.length,start.passed.length+1);
  await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
  await page.locator('[data-action=prevflash]').click();
  await page.waitForFunction(({id,n})=>window.HSKDuckLocalAuditV28.flash(id).done===n,{id:lesson.id,n:start.done});
  assert.deepEqual(await flashState(),start,'Undo remembered word must restore progress and XP');
  await page.waitForFunction(()=>!window.HSKDuckLocalAuditV28.flashBusy());
  await page.locator('[data-action=nextflash]').click();
  await page.waitForFunction(({id,n})=>window.HSKDuckLocalAuditV28.flash(id).done===n,{id:lesson.id,n:start.done+1});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('main[data-view]').waitFor();
  assert(await page.evaluate(({id,word})=>window.HSKDuckLocalAuditV28.flash(id).passed.includes(word),{id:lesson.id,word:start.queue[0]}),'Remembered word did not persist');
  console.log('FLASHCARD_QUEUE_UNDO_PERSISTENCE_PASS',viewport.width);


  await open('grammar');
  const first=page.locator('[data-action=duckGrammarPoint]').first();
  await first.click();await page.locator('.duck-grammar-detail').first().waitFor();
  assert.equal(await page.locator('.duck-grammar-detail .duck-grammar-example').count(),2);
  const next=page.locator('.duck-grammar-detail-nav [data-action=duckGrammarPoint]').last();
  if(await next.count()){const previous=await page.evaluate(()=>location.hash);await next.click();assert.notEqual(await page.evaluate(()=>location.hash),previous);}
  if(viewport.width===1440){
   const audit=await page.evaluate(()=>window.HSKDuckAuditFullLessons());
   console.log('FULL_SUPPLEMENT_AUDIT',JSON.stringify({...audit,noExamplesCount:audit.noExamples.length,noExamples:undefined}));
   assert.equal(audit.count,653);assert.deepEqual(audit.empty,[]);
   const curriculum=await page.evaluate(()=>window.HSKDuckAuditCurriculumV28());
   console.log('CURRICULUM_FULL_AUDIT',JSON.stringify({...curriculum,reviewCandidates:undefined,reviewCount:curriculum.reviewCandidates.length}));
   for(const candidate of curriculum.reviewCandidates)console.log('CURRICULUM_REVIEW_CANDIDATE',JSON.stringify(candidate));
   assert.equal(curriculum.lessons,823);
   assert.deepEqual(curriculum.issues,[],'Every curriculum stage must have structurally valid content');
   assert.deepEqual(curriculum.reviewCandidates.filter(x=>x.includes("repeated-prompt")),[],"No ambiguous repeated prompts in curriculum");
   const requiredReadingNotes=["倒车","结果","穿着","供养","一行","都会","难处","正当","一晃","地道","琢磨","上","精神","运气","摆设","买卖","裁缝","公道","大意","大方","结实","踏实","标识","流血","人家"];
   assert.deepEqual([...new Set(curriculum.contextualNotes.map(x=>x[1]))].sort(),requiredReadingNotes.sort());
   assert(curriculum.contextualNotes.filter(x=>x[1]==="上").every(x=>x[2]!=="shang"),"Standalone 上 must not have neutral tone");
   assert.deepEqual(curriculum.lessonCorrections.map(x=>[x[1],x[2]]).sort(),[["脚踏实地","jiǎotàshídì"],["任性","rènxìng"]].sort());
   console.log('CURRICULUM_CONTEXTUAL_READING_PASS',JSON.stringify(curriculum.contextualNotes.map(x=>x.slice(0,3))),JSON.stringify(curriculum.lessonCorrections));
   console.log("CURRICULUM_SOURCE_RESTORATIONS",JSON.stringify(curriculum.sourceRestorations));
   console.log("CURRICULUM_PINYIN_REPAIRS",JSON.stringify(curriculum.pinyinRepairs));
   console.log("CURRICULUM_READING_AUDIT",JSON.stringify({pairs:curriculum.readingPairs,candidates:curriculum.readingCandidates}));
   assert.deepEqual(curriculum.sourceRestorations.map(x=>x[1]).sort(),["过年","过去","绿"].sort());
   assert.deepEqual(curriculum.pinyinRepairs.map(x=>[x[1],x[2]]).sort(),[["固执","gùzhí"],["格式","géshì"],["试探","shìtàn"]].sort());
   assert(curriculum.readingPairs>=1736,"Reading audit must include all runtime reading pairs");



  }
  assert.deepEqual(errors,[],'Browser exceptions at '+viewport.width);
  results.push({viewport,stats,status:'PASS'});
  await context.close();
 }
 console.log('BROWSER_AUDIT_PASS',JSON.stringify(results));
}finally{await browser.close();}
