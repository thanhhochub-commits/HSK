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
  const authored=await page.evaluate(()=>window.HSK_EXTRA_V27.lessonOverrides.length);
  assert.equal(authored,stats.extraPacks,'Authored records differ from actual runtime packs');
  assert.equal(authored,653);
  const editorial=await page.evaluate(()=>window.HSKDuckV28EditorialAudit);
  assert.equal(editorial.reviewed.length,37);
  assert.equal(editorial.remainingFlagged,0);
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
  assert.deepEqual(errors,[],'Browser exceptions at '+viewport.width);
  results.push({viewport,stats,status:'PASS'});
  await context.close();
 }
 console.log('BROWSER_AUDIT_PASS',JSON.stringify(results));
}finally{await browser.close();}
