"use strict";
const el=id=>document.getElementById(id);
const config=window.HSK_BILLING_CONFIG;
let token="",factor="",page=0,query="",version=0,deadline=0;
const labels={mobile:"Di động",desktop:"Máy tính",password:"Mật khẩu",email:"Email",oauth:"Đăng nhập liên kết",otp:"Mã OTP",unknown:"Chưa xác định",home:"Trang chủ",exam:"Luyện đề HSK",hskk:"Luyện đề HSKK",games:"Game học tập",kite:"Thả Hạc",ca:"Cá Chép Vượt Vũ Môn",cau:"Hạc Qua Suối",lat:"Lật Thẻ",duel:"Song Hạc Tranh Tài",tone:"Bắt Thanh",vocab:"Từ vựng",flash:"Flashcard",mistakes:"Sổ lỗi sai",listen:"Luyện nghe",writing:"Tập viết",account:"Tài khoản",plan:"Kế hoạch học",chat:"Tin nhắn",other:"Khác"};
const label=x=>Object.hasOwn(labels,x)?labels[x]:x;
const fmt=n=>n.toLocaleString("vi-VN");
const date=x=>x?new Date(x).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",dateStyle:"short",timeStyle:"short"}):"—";
function node(tag,value){
 const item=document.createElement(tag);
 item.textContent=value;
 return item;
}
async function request(path,body){
 const headers={apikey:config.supabasePublishableKey,"Content-Type":"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 const response=await fetch(config.supabaseUrl+path,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error(String(response.status));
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
 const result=await request("/auth/v1/token?grant_type=password",{email:el("email").value.trim(),password:el("password").value});
 token=result.access_token;
 el("password").value="";
 el("exit").hidden=false;
 if(!await request("/rest/v1/rpc/hezi_owner",{}))throw Error("denied");
 const verified=result.user.factors?.find(f=>f.factor_type==="totp"&&f.status==="verified");
 if(verified){
  factor=verified.id;
  el("help").textContent="Nhập mã từ ứng dụng xác thực.";
 }else{
  const enrollment=await request("/auth/v1/factors",{factor_type:"totp",issuer:"HSK HeZi",friendly_name:"HeZi "+Date.now()});
  factor=enrollment.id;
  el("qr").src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(enrollment.totp.qr_code);
  el("qr").hidden=false;
  el("help").textContent="Dùng Google Authenticator hoặc ứng dụng tương thích quét mã QR, rồi nhập mã 6 chữ số.";
 }
 el("credentials").hidden=true;
 el("email").disabled=el("password").disabled=true;
 el("second").hidden=false;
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
  el("status").textContent=error.message==="429"?"Quá nhiều yêu cầu. Hãy thử lại sau.":factor?"Hãy kiểm tra mã xác thực và kết nối.":"Hãy kiểm tra thông tin đăng nhập và quyền quản trị.";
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
 rows("areas",d.areas?.map(x=>[label(x.area),fmt(x.n),fmt(x.visits),fmt(x.minutes)]),4);
 rows("users",d.users?.map(x=>[x.email,label(x.provider),date(x.created_at),date(x.last_sign_in_at),date(x.expiry)]),5);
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
  el("status").textContent="Cập nhật "+date(Date.now())+" · Phiên kết thúc lúc "+date(deadline);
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