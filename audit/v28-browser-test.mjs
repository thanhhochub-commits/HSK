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
  page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE_EXCEPTION',e.message);});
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
  await open('textbook-lesson?id='+lesson.id);
  await page.locator('.duck-summary-item[data-value=grammar]').waitFor();
  assert.match(await page.locator('.duck-summary-item[data-value=grammar]').innerText(),/Đã hoàn thành/);
  console.log('SCORING_PERSISTENCE_PASS',viewport.width);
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
  }
  // Real published HTML questions; no PDF viewer, no page-size raster fallback.
  const examBooks=await page.evaluate(()=>[1,2,3,4,5,6].map(level=>{
   const books=window.HSKFixedExamData.books,b=books.find(x=>x.level===level&&x.key?.length);
   return {level,code:b.code,index:books.indexOf(b),answer:b.key[0],total:b.parts.reduce((a,v)=>a+v,0)};
  }));
  for(const b of examBooks){
   await open('exam?library=1');
   await page.locator('[data-action=examLevel][data-id="'+b.level+'"]').click();
   await page.locator('[data-action=examPracticeSetup][data-id="'+b.index+'"]').click();
   const setup=page.locator('#duck-exam-setup');
   await setup.locator('button[type=submit]').click();
   const shell=page.locator('.exam-native-shell[data-code="'+b.code+'"]');
   await shell.locator('.exam-web-question-native').waitFor({timeout:30000});
   assert.equal(await shell.locator('canvas,iframe,.duck-pdf-reader').count(),0);
   assert(await shell.locator('.exam-web-question-native p, .exam-web-question-native img, .exam-web-question-native table').count()>0,'No native question content '+b.code);
   const answer=shell.locator('[data-action=examPick]').filter({has:page.locator('.exam-choice-label')});
   const correct=answer.and(shell.locator('[data-value="'+b.answer+'"]'));
   await correct.click();
   await shell.locator('.exam-web-question-native').waitFor();
   assert.match(await shell.locator('.exam-native-paper .feedback').innerText(),/Chính xác/);
   assert(await correct.isDisabled(),'Immediate answer must lock');
   await shell.locator('[data-action=nextExam]').click();
   await shell.locator('.exam-native-paper[data-question="2"] .exam-web-question-native').waitFor();
   assert.equal(await shell.locator('.exam-native-paper .feedback').count(),0);
   await shell.locator('[data-action=prevExam]').click();
   await shell.locator('.exam-native-paper[data-question="1"] .exam-web-question-native').waitFor();
   assert.match(await shell.locator('.exam-native-paper .feedback').innerText(),/Chính xác/);
   await shell.locator('[data-action=examLibrary]').click();
   await page.locator('[data-action=examPracticeSetup][data-id="'+b.index+'"]').click();
   await page.locator('#duck-exam-setup [data-setup-resume]').click();
   await shell.locator('.exam-web-question-native').waitFor();
   assert.match(await shell.locator('.exam-native-paper .feedback').innerText(),/Chính xác/);
   page.once('dialog',d=>d.accept());
   await shell.locator('[data-action=finishExam]').click();
   await page.locator('main[data-view="exam-result"]').waitFor();
   assert.match(await page.locator('.quiz-result .big-number').innerText(),/^1\s*\//);
   console.log('NATIVE_EXAM_FLOW_PASS',viewport.width,b.level,b.code);
  }
  // Advanced exams remain deliberately unavailable until a reviewed HTML pack exists.
  await open('exam?library=1');
  await page.locator('[data-action=examLevel][data-id="7"]').click();
  for(const paper of [1,2,3,4,5]){
   await page.locator('[data-action=advancedPracticeSetup][data-id="'+paper+'"]').click();
   await page.locator('#duck-exam-setup button[type=submit]').click();
   const advanced=page.locator('.exam-advanced-shell');
   await advanced.locator('#advancedQuestionContent').getByText(/chưa có bản nội dung chữ được kiểm định/).waitFor();
   assert.equal(await advanced.locator('canvas,iframe,.duck-pdf-reader').count(),0);
   assert(await advanced.locator('[data-advanced-finish]').isDisabled());
   await advanced.locator('[data-action=advancedExit]').first().click();
   await page.locator('[data-action=advancedPracticeSetup][data-id="'+paper+'"]').waitFor();
  }
  console.log('ADVANCED_UNAPPROVED_CONTENT_BLOCK_PASS',viewport.width);
  assert.deepEqual(errors,[],'Browser exceptions at '+viewport.width);
  results.push({viewport,stats,status:'PASS'});
  await context.close();
 }
 console.log('BROWSER_AUDIT_PASS',JSON.stringify(results));
}finally{await browser.close();}
