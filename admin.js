"use strict";
const el=id=>document.getElementById(id);
const config=window.HSK_BILLING_CONFIG;
let token="",factor="",page=0,query="",version=0,deadline=0;
const labels={flashcards:"Flashcard",listening:"Luyện nghe",strokes:"Tập viết chữ Hán",progress:"Tiến độ",grammar:"Ngữ pháp",leaderboard:"Bảng xếp hạng",roadmap:"Lộ trình học",pro:"Premium",pinyin:"Bảng pinyin",translate:"Dịch Việt – Trung",placement:"Kiểm tra đầu vào",settings:"Cài đặt",checkout:"Thanh toán",credits:"Bản quyền",match:"Ghép thẻ","word-set":"Bộ từ","pack-practice":"Luyện bộ từ","textbook-lesson":"Bài học","course-lesson":"Bài học theo khóa","exam-result":"Kết quả thi","grammar-quiz":"Bài tập ngữ pháp","payment-status":"Trạng thái thanh toán",discover:"Khám phá",mobile:"Di động",desktop:"Máy tính",password:"Mật khẩu",email:"Email",oauth:"Đăng nhập liên kết",otp:"Mã OTP",unknown:"Chưa xác định",home:"Trang chủ",exam:"Luyện đề HSK",hskk:"Luyện đề HSKK",games:"Game học tập",kite:"Thả Hạc",ca:"Cá Chép Vượt Vũ Môn",cau:"Hạc Qua Suối",lat:"Lật Thẻ",duel:"Song Hạc Tranh Tài",tone:"Bắt Thanh",vocab:"Từ vựng",flash:"Flashcard",mistakes:"Sổ lỗi sai",listen:"Luyện nghe",writing:"Tập viết",account:"Tài khoản",plan:"Kế hoạch học",chat:"Tin nhắn",other:"Khác"};
const label=x=>Object.hasOwn(labels,x)?labels[x]:x;
const fmt=n=>n.toLocaleString("vi-VN");
const date=x=>x?new Date(x).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",dateStyle:"short",timeStyle:"short"}):"—";
function node(tag,value){
 const item=document.createElement(tag);
 item.textContent=value;
 return item;
}
const codeInput=el("code");
codeInput.removeAttribute("maxlength");
codeInput.addEventListener("input",()=>{
 codeInput.value=codeInput.value.replace(/\s/g,"");
 codeInput.setCustomValidity("");
});
codeInput.addEventListener("invalid",()=>codeInput.setCustomValidity("Nhập đủ 6 chữ số từ ứng dụng xác thực."));
function authMessage(error){
 if(error.message==="429")return "Bạn đã thử nhiều lần. Chờ một phút rồi nhập mã mới.";
 if(error.name==="TimeoutError"||error instanceof TypeError)return "Kết nối bị gián đoạn. Kiểm tra mạng và thử lại.";
 if(!factor)return error.message==="denied"?"Tài khoản này chưa có quyền quản trị.":"Kiểm tra email và mật khẩu. Nếu vẫn gặp lỗi, hãy thử lại sau.";
 if(["mfa_challenge_expired","mfa_verification_failed","mfa_verification_rejected"].includes(error.reason))
  return "Mã chưa khớp hoặc đã hết hạn. Bật giờ tự động trên điện thoại, đợi mã mới rồi nhập lại trên trang này.";
 if(error.message==="401"||error.reason==="mfa_factor_not_found")return "Phiên thiết lập đã hết hạn. Đăng xuất rồi đăng nhập lại.";
 return "Chưa xác thực được. Kiểm tra đúng mục trong Authenticator và thử mã mới."+(error.reason?" ("+error.reason+")":"");
}
async function request(path,body,method="POST"){
 const headers={apikey:config.supabasePublishableKey,"Content-Type":"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 const response=await fetch(config.supabaseUrl+path,{method,headers,body:method==="GET"?undefined:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(!response.ok){
  const detail=await response.json().catch(()=>({}));
  const error=new Error(String(response.status));
  error.reason=detail.error_code;
  throw error;
 }
 return response.status===204?null:response.json();
}
function logout(){
 version++;
 el("board").remove();
 if(token)fetch(config.supabaseUrl+"/auth/v1/logout?scope=local",{method:"POST",keepalive:true,headers:{apikey:config.supabasePublishableKey,Authorization:"Bearer "+token}}).catch(()=>{});
 token="";
 location.replace(location.pathname);
}
el("exit").onclick=logout;
window.addEventListener("pageshow",event=>{if(event.persisted)logout()});
async function login(){
 token="";
 const result=await request("/auth/v1/token?grant_type=password",{email:el("email").value.trim(),password:el("password").value});
 token=result.access_token;
 el("password").value="";
 el("exit").hidden=false;
 if(!await request("/rest/v1/rpc/hezi_owner",{}))throw Error("denied");
 const account=await request("/auth/v1/user",undefined,"GET");
 const verified=account.factors?.find(f=>f.factor_type==="totp"&&f.status==="verified");
 if(verified){
  factor=verified.id;
  el("help").textContent="Nhập mã từ ứng dụng xác thực.";
 }else{
  // Only retire abandoned setup attempts created by this dashboard.
  for(const old of account.factors||[]){
   if(old.factor_type==="totp" && old.status==="unverified" && /^HeZi [0-9]+$/.test(old.friendly_name) && Date.parse(old.created_at)<Date.now()-1800000){
    await request("/auth/v1/factors/"+old.id,undefined,"DELETE").catch(()=>{});
   }
  }
  const stamp=Date.now();
  const issuer="HeZi Admin "+String(stamp).slice(-4);
  const enrollment=await request("/auth/v1/factors",{factor_type:"totp",issuer,friendly_name:"HeZi "+stamp});
  const qr=el("qr");
  const svg=enrollment.totp.qr_code;
  qr.src=svg.startsWith("data:image/")?svg:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
  qr.style.cssText="display:block;width:100%;max-width:282px;padding:12px;background:white;margin:auto;image-rendering:pixelated";
  qr.hidden=false;
  el("help").replaceChildren(node("b",issuer),document.createTextNode(" · Quét mã này một lần bằng Google Authenticator. Chọn đúng mục vừa thêm và giữ trang này mở đến khi xác nhận xong."));
  const manual=node("details","");
  const key=node("code",enrollment.totp.secret);
  key.style.cssText="display:block;overflow-wrap:anywhere;user-select:all;font-size:16px";
  manual.append(node("summary","Nhập khóa thủ công trên điện thoại"),node("p","Chọn Nhập khóa thiết lập, đặt tên "+issuer+" và chọn loại dựa trên thời gian. Giữ kín khóa này."),key);
  qr.after(manual);
  qr.onerror=()=>{qr.hidden=true;manual.open=true};
  factor=enrollment.id;
 }
 el("intro").hidden=true;
 el("credentials").hidden=true;
 el("email").disabled=el("password").disabled=true;
 el("second").hidden=false;
 el("gate").querySelector("h1").textContent=verified?"Xác thực hai lớp":"Kết nối Authenticator";
 el("gate").querySelector("button").textContent="Xác nhận";
 el("code").disabled=false;
 el("code").focus();
}
el("gate").onsubmit=async event=>{
 event.preventDefault();
 const submit=el("gate").querySelector("button");
 submit.disabled=true;
 el("status").textContent="Đang xác thực…";
 try{
  if(!factor)await login();
  else{
   const path="/auth/v1/factors/"+factor;
   const challenge=await request(path+"/challenge",{});
   const verified=await request(path+"/verify",{challenge_id:challenge.id,code:el("code").value});
   token=verified.access_token;
   el("gate").remove();
   deadline=Date.now()+29*60000;
   setTimeout(logout,29*60000);
   await report();
   return;
  }
  el("status").textContent="";
 }catch(error){
  el("status").textContent=authMessage(error);
  if(factor)codeInput.focus();
  el("code").value="";
 }finally{submit.disabled=false}
};
function rows(id,list,width){
 const body=el(id);
 body.replaceChildren();
 if(!list?.length){
  const cell=node("td","Chưa có dữ liệu");
  cell.colSpan=width;
  body.insertRow().append(cell);
 }
 for(const values of list||[]){
  const row=body.insertRow();
  for(const value of values)row.append(node("td",value));
 }
}
function bars(key,items,field){
 const root=el(key);
 root.replaceChildren();
 if(!items?.length)root.append(node("p","Chưa có dữ liệu trong kỳ"));
 const total=items?.reduce((sum,x)=>sum+x.n,0);
 for(const item of items||[]){
  const line=node("div","");
  line.className="bar";
  line.append(node("span",label(item[field])),node("b",fmt(item.n)));
  const progress=document.createElement("progress");
  progress.max=total;
  progress.value=item.n;
  root.append(line,progress);
 }
}
let ranking=[];
function showRanking(){
 const key=el("sort").value;
 ranking.sort((a,b)=>b[key]-a[key]||b.visits-a.visits);
 const best=ranking[0];
 const winners=ranking.filter(x=>x[key]===best[key]).map(x=>label(x.area));
 el("best").textContent=best?.[key]?winners.join(", ")+" · "+fmt(best[key])+" "+({n:"người",visits:"lượt mở",minutes:"phút"})[key]:"Chưa đủ dữ liệu trong kỳ";
 rows("areas",ranking.map(x=>[label(x.area),fmt(x.n),fmt(x.visits),fmt(x.minutes)]),4);
}
el("sort").onchange=showRanking;
const actionNames={audio:"Phát âm",answer:"Chọn đáp án",repeat:"Làm lại",listen:"Trả lời luyện nghe",grammar:"Trả lời ngữ pháp",examPick:"Chọn đáp án thi",examJump:"Chuyển câu thi",flash:"Flashcard",translate:"Dịch",game:"Trò chơi",mistakes:"Ôn lỗi sai",submit:"Nộp bài",mark:"Đánh dấu",study:"Học bài",writing:"Tập viết",examAudio:"Nghe đề",messages:"Tin nhắn",plan:"Kế hoạch",browse:"Điều hướng và nút khác"};
function draw(d){
 const names={online:"Trực tuyến · 2 phút",total:"Tổng tài khoản",new:"Đăng ký mới",login:"Người đăng nhập",sessions:"Phiên đăng nhập",active:"Người hoạt động",returning:"Hoạt động ≥ 2 ngày",minutes:"Tổng phút ước tính",average:"Phút / người ≈",premium:"Premium còn hạn",paid:"Đơn đã thanh toán",revenue:"Tiền đã thu (₫)"};
 d.average=d.active?Math.round(d.minutes/d.active):0;
 el("metrics").replaceChildren(...Object.entries(names).map(([key,title])=>{
  const card=node("article",title);
  card.append(node("strong",fmt(d[key])));
  return card;
 }));
 const peak=Math.max(1,...d.trend.map(x=>x.n));
 el("trend").replaceChildren(...d.trend.map(x=>{
  const bar=node("div","");
  bar.style.height=Math.max(1,100*x.n/peak)+"%";
  bar.title=x.day+" · "+x.n+" người";
  bar.tabIndex=0;
  bar.onfocus=bar.onclick=()=>el("dates").textContent=bar.title;
  if(d.trend.length<=7)bar.append(node("span",fmt(x.n)));
  return bar;
 }));
 el("dates").replaceChildren(node("span",d.trend[0].day),node("span",d.trend.at(-1).day));
 bars("devices",d.devices,"device");
 bars("methods",d.methods,"method");
 bars("providers",d.providers,"provider");
 ranking=d.areas||[];
 showRanking();
 rows("actions",d.actions?.map(x=>[actionNames[x.action]||x.action,fmt(x.n),fmt(x.hits)]),3);
 rows("details",d.details?.map(x=>[date(x.seen),x.email,label(x.area),label(x.device),fmt(x.visits),fmt(x.minutes)]),6);
 rows("users",d.users?.map(x=>[x.email,x.active_days||0,x.visits||0,x.minutes||0,date(x.recent),x.level??"—",x.xp??"—",x.learned??"—",x.lessons??"—",x.exams??"—",label(x.provider),date(x.created_at),date(x.last_sign_in_at),date(x.expiry)]),14);
 el("count").textContent="Tài khoản ("+fmt(d.matches)+")";
 el("prev").disabled=!page;
 el("next").disabled=(page+1)*20>=d.matches;
 el("page").textContent=(page+1)+" / "+Math.max(1,Math.ceil(d.matches/20));
 el("board").hidden=false;
}
async function report(){
 const current=++version;
 try{
  const data=await request("/rest/v1/rpc/hezi_report",{days:Number(el("days").value),term:query,page_no:page});
  if(current!==version)return;
  draw(data);
  el("status").textContent="Hoạt động mới nhất "+date(data.latest)+" · Cập nhật "+date(Date.now())+" · Phiên kết thúc lúc "+date(deadline);
 }catch(error){
  if(current!==version)return;
  el("board").hidden=true;
  el("status").textContent="Không tải được báo cáo. Đăng xuất và đăng nhập lại để xác thực.";
 }
}
el("reload").onclick=el("days").onchange=report;
el("search").onsubmit=e=>{e.preventDefault();query=el("term").value.trim();page=0;report()};
el("prev").onclick=()=>{page=Math.max(0,page-1);report()};
el("next").onclick=()=>{page++;report()};
setInterval(()=>{if(deadline&&!document.hidden&&!el("board").hidden)report()},60000);
document.addEventListener("visibilitychange",()=>{if(deadline&&Date.now()>=deadline)logout()});