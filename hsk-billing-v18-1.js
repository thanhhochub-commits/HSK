// HSK Panda v1.8.1 — production paid plans, browser-token access.
// Server (Supabase + payOS) is the only source of truth for Pro eligibility.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm";

const config=window.HSK_BILLING_CONFIG||{};
const changes=()=>window.dispatchEvent(new Event("hsk-billing-update"));
const PLANS=Object.freeze({
  pro_30:{amount:89000,days:30},
  pro_90:{amount:219000,days:90},
  pro_365:{amount:699000,days:365},
});
const billing={
  configured:false,
  live:false,
  user:null,
  pro:false,
  guestPro:false,
  expiresAt:null,
  lastPayment:null,
  isChecking:false,
  error:"",
  async refresh(){},
  async signOut(){},
  async createPlanCheckout(){throw Error("Chưa kết nối thanh toán")},
  async checkPayment(){throw Error("Chưa kết nối kiểm tra giao dịch")},
  async restoreRecoveryCode(){throw Error("Chưa kết nối được máy chủ")},
  getRecoveryCode(){return null},
};
window.HSKPayment=billing;
changes();

const pubKey=(config.supabasePublishableKey||"").trim();
if(config.supabaseUrl && (pubKey.startsWith("sb_publishable_")||pubKey.startsWith("eyJ"))){
  // Supabase appends "#access_token=…" to the return address, which already ends in "#account": keep only what it reads.
  if(/^#account#.*(access_token|error)=/.test(location.hash))history.replaceState(null,"",location.pathname+location.search+location.hash.slice(8));
  const returning=/(access_token|error)=/.test(location.hash);
  const db=createClient(config.supabaseUrl,pubKey,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true},
  });
  // Count active, signed-in views only. Never send a raw URL or search term.
  let lastInteraction=Date.now(),lastArea="",lastUser="";
  const knownAreas=new Set("home roadmap textbook-lesson discover word-set pack-practice vocab flashcards listening strokes pinyin translate mistakes placement plan grammar exam games chat leaderboard progress pro checkout account payment-status settings grammar-quiz exam-result course-lesson hskk kite lat ca cau duel tone match".split(" "));
  function currentArea(){
    const [route,params]=location.hash.slice(1).split("?");
    const options=new URLSearchParams(params);
    let area=route||"home";
    if(route==="games")area=options.get("play")||"games";
    if(route==="exam"&&options.get("kind")==="hskk")area="hskk";
    return knownAreas.has(area)?area:"other";
  }
  const controls={
    examPick:"examPick",examJump:"examJump",examAudioWhole:"examAudio",
    studySpeak:"audio",speak:"audio",say:"audio",flashSpeakExample:"audio",studyListen:"audio",
    studyAnswer:"answer",duckAnswer:"answer",duckSpeedAnswer:"answer",studyRetry:"repeat",
    duckGrammarAnswer:"grammar",grammarAnswer:"grammar",duckListenAnswer:"listen",
    duckStageSubmit:"submit",duckLinkedSubmit:"submit",duckLinkedMark:"mark",
    studyOpen:"study",studyNext:"study",duckStart:"study",flashAgain:"flash"
  };
  const groups={games:"game",kite:"game",lat:"game",ca:"game",cau:"game",duel:"game",tone:"game",
    flashcards:"flash",translate:"translate",strokes:"writing",chat:"messages",plan:"plan",mistakes:"mistakes"};
  let counts={},actor="";
  function flushActions(){
    const batch=counts;
    counts={};
    if(!actor||actor!==billing.user?.id||navigator.globalPrivacyControl||!Object.keys(batch).length)return;
    db.rpc("hezi_actions",{counts:batch}).then(()=>{},()=>{});
  }
  document.addEventListener("click",event=>{
    if(!event.isTrusted||!billing.user||billing.user.is_anonymous||navigator.globalPrivacyControl)return;
    const target=event.target.closest("button,a[href],[data-action],[data-hp],[role=button]");
    if(!target||target.disabled)return;
    if(actor!==billing.user.id){counts={};actor=billing.user.id}
    const kind=target.dataset.action||target.dataset.hp;
    const key=Object.hasOwn(controls,kind)?controls[kind]:groups[currentArea()]||"browse";
    counts[key]=(counts[key]||0)+1;
  },true);
  setInterval(flushActions,10000);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)flushActions()});
  function recordView(entering){
    const user=billing.user;
    if(!user || user.is_anonymous || document.hidden || navigator.globalPrivacyControl)return;
    const area=currentArea();
    if(area!==lastArea||user.id!==lastUser)entering=true;
    if(entering && area===lastArea && user.id===lastUser)return;
    if(!entering && Date.now()-lastInteraction>120000)return;
    lastArea=area;
    lastUser=user.id;
    db.rpc("hezi_visit",{area_name:area,device_name:matchMedia("(pointer: coarse)").matches?"mobile":"desktop",entering}).then(()=>{},()=>{});
  }
  for(const type of ["keydown","pointerdown","scroll","focus"]){
    window.addEventListener(type,()=>{lastInteraction=Date.now()},{passive:true});
  }
  window.addEventListener("hashchange",()=>recordView(true));
  window.addEventListener("hsk-billing-update",()=>recordView(true));
  document.addEventListener("visibilitychange",()=>recordView(true));
  window.addEventListener("popstate",()=>recordView(true));
  window.navigation?.addEventListener("currententrychange",()=>recordView(true));
  setInterval(()=>recordView(false),30000);
  billing.configured=true;
  billing.live=true;
  // Only the existing signed-in session; never expose a service role key.
  billing.getAiAccessToken=async()=>{const {data,error}=await db.auth.getSession();if(error||!data?.session?.user||data.session.user.is_anonymous)return null;return data.session.access_token||null;};
  // Account leaderboard uses the same authenticated Supabase session as billing.
  const rankRPC=async(name,args)=>{
    const {data,error}=await db.rpc(name,args);
    if(error)throw Error(error.message||"Không kết nối được bảng xếp hạng");
    return data;
  };
  billing.rankRead=period=>rankRPC("hsk_rank_read_v1",{p_period:period});
  billing.rankJoin=(name,join)=>rankRPC("hsk_rank_join_v1",{p_name:name,p_join:join});
  billing.rankFace=uid=>rankRPC("hsk_rank_face_v1",{p_uid:uid});
  billing.rankAward=async(userId,event)=>{
    const {data}=await db.auth.getSession();
    if(data?.session?.user?.id!==userId)throw Error("Phiên đăng nhập đã thay đổi");
    return rankRPC("hsk_rank_add_xp_v1",{p_event:event.id,p_xp:event.xp});
  };
  // The learner's data (table hsk_learning, one row per account; rev guards against two devices saving at once).
  billing.learn={
    async read(){
      const {data,error}=await db.from("hsk_learning").select("data,rev").eq("user_id",billing.user.id).maybeSingle();
      if(error)throw error;
      return data;
    },
    async rev(){
      const {data,error}=await db.from("hsk_learning").select("rev").eq("user_id",billing.user.id).maybeSingle();
      if(error)throw error;
      return data?.rev;
    },
    async write(value,rev){
      const id=billing.user.id;
      const {data,error}=rev
        ?await db.from("hsk_learning").update({data:value,rev:rev+1}).eq("user_id",id).eq("rev",rev).select("rev")
        :await db.from("hsk_learning").insert({user_id:id,data:value,rev:1}).select("rev");
      if(error&&error.code!=="23505")throw error;
      return !error&&data.length===1;
    },
  };
  const recognized=(token)=>/^[a-f0-9]{64}$/.test(String(token||""));
  const currentToken=()=>localStorage.getItem("hsk-panda-plan-token")||
    localStorage.getItem("hsk-panda-guest-token")||"";
  const currentOrder=()=>localStorage.getItem("hsk-panda-plan-order");
  const applyExpiry=(expiry,source)=>{
    const time=Date.parse(expiry||"");
    if(Number.isFinite(time)&&time>Date.now()&&
       (!billing.expiresAt||time>Date.parse(billing.expiresAt))){
      billing.expiresAt=expiry;
      billing.pro=true;
      if(source==="guest")billing.guestPro=true;
    }
  };
  billing.getRecoveryCode=()=>{
    const token=currentToken();
    return recognized(token)?token:null;
  };
  billing.checkPlanStatus=async(token=currentToken())=>{
    if(!recognized(token))throw Error("Chưa có mã phiên thanh toán");
    const {data,error}=await db.functions.invoke("hsk-plan-status",{
      body:{guestToken:token}
    });
    if(error||!data)throw Error(data?.error||error?.message||"Không thể xác nhận quyền học");
    if(data.error)throw Error(data.error);
    billing.lastPayment=data;
    if(data.proActive===true)applyExpiry(data.expiresAt,"guest");
    changes();
    return data;
  };
  billing.checkLegacyTrialStatus=async()=>{
    const token=localStorage.getItem("hsk-panda-guest-token");
    const code=Number(localStorage.getItem("hsk-panda-guest-order"));
    if(!recognized(token)||!Number.isSafeInteger(code))
      throw Error("Không có phiên dùng thử trước đó");
    const {data,error}=await db.functions.invoke("hsk-guest-status",{
      body:{guestToken:token,orderCode:code},
    });
    if(error||!data)throw Error(data?.error||error?.message||"Không thể đọc quyền dùng thử");
    if(data.proActive===true)applyExpiry(data.expiresAt,"guest");
    if(!currentOrder())billing.lastPayment=data;
    changes();
    return data;
  };

  billing.refresh=async()=>{
    billing.pro=false;billing.guestPro=false;billing.expiresAt=null;billing.error="";
    try{
      const {data:sessionData}=await db.auth.getSession();
      billing.user=sessionData?.session?.user||null;
      if(billing.user){
        const {data,error}=await db.from("hsk_access").select("plan_code,expires_at")
          .eq("user_id",billing.user.id).maybeSingle();
        if(!error&&data?.plan_code==="pro")applyExpiry(data.expires_at,"account");
      }
    }catch(error){ /* Guest sessions must work even if optional email auth fails. */ }
    const token=currentToken();
    if(recognized(token)){
      try{await billing.checkPlanStatus(token)}
      catch(error){
        // Legacy 2K transaction predates the 30/90/365 endpoints.
        try{await billing.checkLegacyTrialStatus()}
        catch(_){billing.error=error instanceof Error?error.message:"Lỗi kiểm tra Pro"}
      }
    }
    changes();
    return billing.pro;
  };

  billing.createPlanCheckout=async(planCode)=>{
    const plan=PLANS[planCode];
    if(!plan)throw Error("Gói thanh toán không hợp lệ");
    const token=currentToken();
    const {data,error}=await db.functions.invoke("hsk-plan-checkout",{
      body:{planCode,guestToken:recognized(token)?token:""}
    });
    if(error||!data||!data.orderCode||!data.checkoutUrl||
      !recognized(data.guestToken)||data.planCode!==planCode||
      Number(data.amountVnd)!==plan.amount||Number(data.days)!==plan.days)
      throw Error(data?.error||error?.message||"Chưa tạo được mã QR thanh toán");
    const destination=new URL(data.checkoutUrl);
    if(destination.protocol!=="https:"||!destination.hostname.endsWith(".payos.vn"))
      throw Error("Địa chỉ thanh toán không hợp lệ");
    // Persist BEFORE navigating to payOS so the returning customer can be identified.
    localStorage.setItem("hsk-panda-plan-token",data.guestToken);
    localStorage.setItem("hsk-panda-plan-order",String(data.orderCode));
    window.location.assign(destination.href);
  };

  billing.checkPayment=async()=>{
    billing.isChecking=true;changes();
    try{
      if(recognized(currentToken())){
        return await billing.checkPlanStatus();
      }
      const legacy=await billing.checkLegacyTrialStatus();
      return legacy;
    }finally{billing.isChecking=false;changes()}
  };

  billing.restoreRecoveryCode=async(raw)=>{
    const token=String(raw||"").trim().toLowerCase();
    if(!recognized(token))throw Error("Mã khôi phục phải gồm 64 ký tự.");
    // Confirm with backend first; an arbitrary key never unlocks the UI.
    const {data,error}=await db.functions.invoke("hsk-plan-status",{
      body:{guestToken:token}
    });
    if(error||!data||data.error||data.proActive!==true)
      throw Error(data?.error||error?.message||"Mã này chưa có quyền Pro còn hiệu lực.");
    localStorage.setItem("hsk-panda-plan-token",token);
    if(data.orderCode)localStorage.setItem("hsk-panda-plan-order",String(data.orderCode));
    await billing.refresh();
    return data;
  };

  billing.signOut=async()=>{
    const {error}=await db.auth.signOut();
    if(error)throw error;
    billing.user=null;
    await billing.refresh();
  };

  // Old 2K is no longer purchasable; existing paid legacy trial still works.
  let accessChannel=null;let accessUserId=null;
  const subscribe=async()=>{
    const id=billing.user?.id||null;
    if(id===accessUserId)return;
    if(accessChannel){
      try{await db.removeChannel(accessChannel)}catch(_){}
      accessChannel=null;
    }
    accessUserId=id;
    if(!id)return;
    accessChannel=db.channel("hsk-pro-"+id)
      .on("postgres_changes",{
        event:"*",schema:"public",table:"hsk_access",filter:"user_id=eq."+id,
      },()=>{void billing.refresh().catch(()=>{})}).subscribe();
  };
  db.auth.onAuthStateChange(event=>{
    if(event==="PASSWORD_RECOVERY")billing.recovering=true;
    if(returning&&event==="INITIAL_SESSION")window.location.hash="#account";
    queueMicrotask(()=>{void billing.refresh().then(subscribe).catch(()=>{})});
  });
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden)void billing.refresh().catch(()=>{});
  });
  // Back from the login page out of the browser's memory: the session is new, the page is not.
  window.addEventListener("pageshow",e=>{if(e.persisted)void billing.refresh().then(subscribe).catch(()=>{})});
  window.addEventListener("focus",()=>{void billing.refresh().catch(()=>{})});

  if(new URLSearchParams(window.location.search).has("hsk_payment")){
    window.location.hash="#payment-status";
  }
  await billing.refresh().catch(error=>{
    billing.error=error instanceof Error?error.message:"Không kết nối được máy chủ";
    changes();
  });

  // Provider returns do not grant Pro; only server-confirmed status does.
  let attempts=0,checking=false;
  const reconcile=async()=>{
    if(window.location.hash!=="#payment-status"||!recognized(currentToken())||
      (billing.pro&&billing.lastPayment?.status!=="pending")||checking||attempts>=15)return;
    checking=true;attempts++;
    try{await billing.checkPayment()}catch(_){}
    finally{checking=false}
    if(billing.lastPayment?.status==="pending"&&attempts<15)setTimeout(reconcile,4000);
  };
  window.addEventListener("hashchange",()=>{
    if(window.location.hash==="#payment-status"){attempts=0;void reconcile()}
  });
  if(window.location.hash==="#payment-status")void reconcile();
}
changes();
