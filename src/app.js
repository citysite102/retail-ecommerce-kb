var root=document.getElementById("root");
var SEED={status:{},updated:""};
try{SEED=JSON.parse(document.getElementById("state").textContent)||SEED;}catch(e){}
var LSKEY="nr-state";
var state={status:{},updated:""};
function lsSet(){try{localStorage.setItem(LSKEY,JSON.stringify(state));}catch(e){}}
try{var l0=JSON.parse(localStorage.getItem(LSKEY)||"null");if(l0&&l0.status)state={status:l0.status,updated:l0.updated||""};}catch(e){}
var open={},showAns={},view={name:"home",ch:null},filt="all",query="",quizCh="all",quizPick=null,saveMode="wait",msg="",cur="";
var IDX={},CH={},ALL=[],TIDX={};
D.forEach(function(s,ci){s.no=ci+1;s.n="第 "+(ci+1)+" 章";s.short=s.t.split("：")[0];CH[s.id]=s;s.nodes.forEach(function(n,ni){n.no=(ci+1)+"."+(ni+1);n.ch=s;IDX[n.id]=n;ALL.push(n);TIDX[n.t]=n;});});
function esc(x){return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function st(id){return state.status[id]||0;}
function lk(x){
  return esc(x).replace(/〈([^〉]+)〉/g,function(m,t){var n=TIDX[t.replace(/&amp;/g,"&")];return n?'<a class="xr" href="#'+n.id+'" title="'+n.no+' '+t+'">〈'+t+'〉</a>':m;}).replace(/「([^」]+)」一章/g,function(m,t){var c=null;D.forEach(function(s){if(!c&&s.t.indexOf(t.replace(/&amp;/g,"&"))==0)c=s;});return c?'<a class="xr" href="#'+c.id+'">「'+t+'」一章</a>':m;});
}
function cnt(list,v){return list.filter(function(n){return st(n.id)==v;}).length;}
var SL=["未開始","學習中","已掌握"];

function summary(){
  var L=[TITLE+"進度（"+new Date().toLocaleDateString("zh-TW")+"）"];
  D.forEach(function(s){
    var g=s.nodes.filter(function(n){return st(n.id)==1;}).map(function(n){return n.t;});
    L.push(s.n+" "+s.t+"："+cnt(s.nodes,2)+"/"+s.nodes.length+" 已掌握"+(g.length?"；學習中："+g.join("、"):""));
  });
  return L.join("\n");
}
function saveText(){
  if(saveMode=="cloud")return "進度已存到你的帳號，換裝置也看得到。每個人的進度各自獨立。";
  if(saveMode=="local")return "進度只存在這個瀏覽器。";
  if(saveMode=="saving")return "儲存中";
  return "正在讀取你的進度";
}
function navHtml(){
  var n2=cnt(ALL,2),n1=cnt(ALL,1),T=ALL.length;
  var h='<div class="pg"><div class="bar"><i class="b2" style="width:'+(n2/T*100)+'%"></i><i class="b1" style="width:'+(n1/T*100)+'%"></i></div><span>已掌握 '+n2+' / '+T+'　學習中 '+n1+'</span></div>';
  h+='<a class="nv plain'+(view.name=="home"?" cur":"")+'" href="#home">總覽與使用方式</a><div class="navh">章節</div>';
  D.forEach(function(s){var c=cnt(s.nodes,2);h+='<a class="nv'+(view.name=="ch"&&view.ch==s.id?" cur":"")+(c==s.nodes.length?" full":"")+'" href="#'+s.id+'"><span class="cn">'+s.no+'</span><span>'+esc(s.short)+'</span><span class="cc">'+c+'/'+s.nodes.length+'</span></a>';});
  h+='<div class="navh">工具</div>';
  [["quiz","題庫"],["glossary","縮寫對照"],["sources","查證來源與閱讀材料"]].forEach(function(x){h+='<a class="nv plain'+(view.name==x[0]?" cur":"")+'" href="#'+x[0]+'">'+x[1]+'</a>';});
  h+='<div class="save">'+esc(saveText())+'</div>';
  return h;
}
function ansBlock(n,cls){
  if(!ANS[n.id])return "";
  return '<div><button class="btn" data-ans="'+n.id+'">'+(showAns[n.id]?"收起參考答案":"顯示參考答案")+'</button></div>'+(showAns[n.id]?'<p class="ans">'+lk(ANS[n.id])+'</p>':'');
}
function nodeHtml(n){
  var v=st(n.id),o=open[n.id];
  var h='<article class="node'+(o?" open":"")+'" id="'+n.id+'"><button class="nh" data-open="'+n.id+'" aria-expanded="'+(o?"true":"false")+'"><span class="no">'+n.no+'</span><span class="t'+(ASKED[n.id]?" asked":"")+'">'+esc(n.t)+'</span><span class="meta">'+(v?'<span class="tag st'+v+'">'+SL[v]+'</span>':'')+(ASKED[n.id]?'<span class="tag asked">常見卡關</span>':'')+'<span class="tag">'+V[n.v]+'</span></span></button>';
  if(!o)return h+'</article>';
  h+='<div class="nb"><p class="intro">'+lk(n.k)+'</p>';
  if(n.list)h+='<div><h4>重點拆解</h4><ol>'+n.list.map(function(x){return '<li>'+lk(x)+'</li>';}).join("")+'</ol></div>';
  if(n.fx)h+='<div class="fx"><h4>公式與計算基準</h4>'+n.fx.map(function(f){return '<p class="f1">'+lk(f[0])+'</p><p class="f2">'+lk(f[1])+'</p>';}).join("")+'</div>';
  if(n.tbls)h+=n.tbls.map(function(t){return '<div class="tw"><table><caption>'+esc(t.cap)+'</caption><thead><tr>'+t.head.map(function(c){return '<th>'+esc(c)+'</th>';}).join("")+'</tr></thead><tbody>'+t.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+lk(c)+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table></div>';}).join("");
  if(n.inf)h+='<div class="inf"><h4>推論分析（待驗證，不是事實）</h4><ol>'+n.inf.map(function(x){return '<li>'+lk(x)+'</li>';}).join("")+'</ol></div>';
  if(PD[n.id])h+='<div class="pd"><h4>和產品設計的連結</h4><dl><dt>會碰到的系統</dt><dd>'+lk(PD[n.id][0])+'</dd><dt>要做的決定</dt><dd>'+lk(PD[n.id][1])+'</dd></dl></div>';
  h+='<div><h4>對照</h4><dl><dt>Amazon</dt><dd>'+lk(n.a)+'</dd><dt>阿里巴巴</dt><dd>'+lk(n.b)+'</dd>'+'</dl></div>';
  h+='<div class="qbox"><h4>自我檢核</h4><p>'+lk(n.q)+'</p>'+ansBlock(n)+'</div>';
  if(n.s.length)h+='<p class="src">來源：'+n.s.map(function(k){return '<a href="'+esc(S[k][1])+'" target="_blank" rel="noopener">'+esc(S[k][0])+'</a>（'+S[k][2]+'）';}).join("；")+'</p>';
  else h+='<p class="src">這一則是教科書層級的通識，沒有附時效性來源。</p>';
  var i=ALL.indexOf(n),nx=ALL[i+1];
  h+='<div class="foot"><div class="row"><div class="seg" role="group" aria-label="學習狀態">'+SL.map(function(lb,k){return '<button data-set="'+n.id+'" data-v="'+k+'" class="'+(v==k?"on"+k:"")+'">'+lb+'</button>';}).join("")+'</div>'+'</div>'+(nx?'<a class="btn" href="#'+nx.id+'">下一則：'+nx.no+' '+esc(nx.t)+'</a>':'')+'</div></div></article>';
  return h;
}
function homeHtml(){
  var n2=cnt(ALL,2),n1=cnt(ALL,1),T=ALL.length,nx=null;
  for(var i=0;i<ALL.length;i++){if(st(ALL[i].id)<2){nx=ALL[i];break;}}
  var h='<p class="eyebrow">自學教材</p><h1>'+TITLE+'</h1><p class="lead">從零售基本功、電商運作流程，到 2026 年的競爭與 AI。以 Amazon 和阿里巴巴為主軸，對照台灣的 momo、酷澎、蝦皮、PChome，也涵蓋品牌官網、垂直平台和跨境。共 '+D.length+' 章、'+T+' 個知識點，每一則都有檢核題和參考答案。</p>';
  h+='<section class="panel"><h2>你的進度</h2><div class="bar"><i class="b2" style="width:'+(n2/T*100)+'%"></i><i class="b1" style="width:'+(n1/T*100)+'%"></i></div><div class="stats"><span>已掌握 <b>'+n2+'</b> / '+T+'</span><span>學習中 <b>'+n1+'</b></span><span>未開始 <b>'+(T-n1-n2)+'</b></span></div>';
  h+='<div class="next">'+(nx?'建議的下一則：<a href="#'+nx.id+'">'+nx.no+' '+esc(nx.t)+'</a>':'全部知識點都已標記為掌握。')+'</div>';
  h+='<div class="row"><button class="btn" data-act="copy">複製進度摘要</button><span class="msg">'+esc(msg||saveText())+'</span></div></section>';
  h+='<section class="panel"><h2>怎麼用這份教材</h2><ol><li>從左邊目錄選一章。每章開頭列出讀完應該會的事。</li><li>點開知識點。先讀開頭那一段，再看重點拆解。標示「推論分析」的段落是判斷，不是事實，可以不同意。</li><li>讀完做「自我檢核」，自己先答，再打開參考答案對照。</li><li>把狀態標成學習中或已掌握，方便下次接著讀。</li><li>標題是紫紅色的是常見卡關點，多數人第一次讀會停下來的地方，建議多花一點時間。</li><li>整章讀完到「題庫」選那一章，一次做完全部題目。</li></ol><p class="note">標籤說明：「已查證」附 2026 年 11 月查到的來源連結；「通識」是教科書層級、變動慢的內容；「推論」是根據事實做的判斷，請當成假設，可以不同意。這份教材依公開的財報、官方資料和新聞報導整理，推論的部分是整理者的判斷，不代表任何公司的立場。數字以各來源發布當時為準，引用前請回原始來源確認。</p></section>';
  h+='<section class="panel"><h2>依角色的閱讀路徑</h2><div class="tw"><table><thead><tr><th>角色</th><th>建議順序</th><th>重點</th></tr></thead><tbody>'+ROLES.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>';}).join("")+'</tbody></table></div></section>';
  h+='<section class="panel"><h2>學習地圖</h2><div class="map">'+D.map(function(s){return '<div class="maprow"><a href="#'+s.id+'">'+s.no+'　'+esc(s.short)+'</a><div class="dots">'+s.nodes.map(function(n){return '<a class="dot s'+st(n.id)+(ASKED[n.id]?" asked":"")+'" href="#'+n.id+'" title="'+n.no+' '+esc(n.t)+'" aria-label="'+n.no+' '+esc(n.t)+'"></a>';}).join("")+'</div><span class="cnt">'+cnt(s.nodes,2)+'/'+s.nodes.length+'</span></div>';}).join("")+'</div><div class="legend"><span>未開始</span><span class="l1">學習中</span><span class="l2">已掌握</span><span class="la">常見卡關</span></div></section>';
  return h;
}
function chHtml(s){
  var i=D.indexOf(s),pv=D[i-1],nx=D[i+1];
  var list=s.nodes.filter(function(n){if(filt=="all")return true;if(filt=="asked")return ASKED[n.id];return st(n.id)==+filt;});
  var h='<div class="hero"><span class="big" aria-hidden="true">'+(s.no<10?"0":"")+s.no+'</span><p class="eyebrow">'+s.n+'</p><h1>'+esc(s.t)+'</h1></div><p class="lead">'+lk(s.why)+'</p>';
  h+='<section class="panel goals"><h2>讀完這一章，你應該能</h2><ul>'+GOALS[s.id].map(function(g){return '<li>'+esc(g)+'</li>';}).join("")+'</ul></section>';
  h+='<div class="row"><div class="chips">'+[["all","全部 "+s.nodes.length],["0","未開始 "+cnt(s.nodes,0)],["1","學習中 "+cnt(s.nodes,1)],["2","已掌握 "+cnt(s.nodes,2)],["asked","常見卡關 "+s.nodes.filter(function(n){return ASKED[n.id];}).length]].map(function(c){return '<button class="chip'+(filt==c[0]?" on":"")+'" data-filt="'+c[0]+'">'+c[1]+'</button>';}).join("")+'</div><button class="btn" data-act="openall">全部展開</button><button class="btn" data-act="closeall">全部收合</button></div>';
  h+='<div class="secs">'+(list.length?list.map(nodeHtml).join(""):'<p class="note">這個篩選條件下沒有知識點。</p>')+'</div>';
  h+='<div class="row"><a class="btn pri" href="#quiz" data-quiz="'+s.id+'">做這一章的 '+s.nodes.length+' 題</a></div>';
  h+='<nav class="pager">'+(pv?'<a href="#'+pv.id+'"><small>上一章</small>'+pv.no+'　'+esc(pv.short)+'</a>':'<span></span>')+(nx?'<a class="r" href="#'+nx.id+'"><small>下一章</small>'+nx.no+'　'+esc(nx.short)+'</a>':'')+'</nav>';
  return h;
}
function quizHtml(){
  var list=quizPick?quizPick.map(function(id){return IDX[id];}):ALL.filter(function(n){return quizCh=="all"||n.ch.id==quizCh;});
  var h='<p class="eyebrow">題庫</p><h1>檢核題與參考答案</h1><p class="lead">每個知識點一題，共 '+ALL.length+' 題。先自己答，再打開參考答案。標示練習題或沒有標準答案的，重點在你的理由。</p>';
  h+='<div class="row"><div class="chips"><button class="chip'+(!quizPick&&quizCh=="all"?" on":"")+'" data-qch="all">全部</button>'+D.map(function(s){return '<button class="chip'+(!quizPick&&quizCh==s.id?" on":"")+'" data-qch="'+s.id+'" title="'+esc(s.short)+'">第 '+s.no+' 章</button>';}).join("")+'</div></div><div class="row"><button class="btn pri" data-act="rand">隨機抽 5 題</button><button class="btn" data-act="ansall">'+(list.every(function(n){return showAns[n.id];})?"全部收起答案":"全部顯示答案")+'</button><span class="msg">'+(quizPick?"隨機 5 題":(quizCh=="all"?"全部章節":esc(CH[quizCh].n+" "+CH[quizCh].short)))+'，共 '+list.length+' 題</span></div>';
  h+='<div class="secs">'+list.map(function(n){return '<div class="qi"><span class="ref"><a href="#'+n.id+'">'+n.no+' '+esc(n.t)+'</a></span><p>'+esc(n.q)+'</p>'+ansBlock(n)+'</div>';}).join("")+'</div>';
  return h;
}
function searchHtml(){
  var q=query.toLowerCase(),hits=[];
  ALL.forEach(function(n){
    var inT=n.t.toLowerCase().indexOf(q)>=0;
    var body=[n.k].concat(n.list||[],n.inf||[],[n.q,ANS[n.id]||"",n.a,n.b]).join(" ");
    var p=body.toLowerCase().indexOf(q);
    if(inT||p>=0)hits.push({n:n,inT:inT,sn:p>=0?(p>24?"…":"")+body.slice(Math.max(0,p-24),p+56)+"…":n.k.slice(0,70)+"…"});
  });
  hits.sort(function(a,b){return (b.inT?1:0)-(a.inT?1:0);});
  var g=GL.filter(function(x){return (x[0]+" "+x[1]).toLowerCase().indexOf(q)>=0;});
  var h='<p class="eyebrow">搜尋</p><h1>「'+esc(query)+'」</h1><p class="lead">找到 '+hits.length+' 個知識點'+(g.length?'、'+g.length+' 個縮寫':'')+'。</p>';
  if(g.length)h+='<section class="panel"><dl class="gl">'+g.map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd>';}).join("")+'</dl></section>';
  h+='<div class="secs">'+hits.map(function(x){return '<a class="hit" href="#'+x.n.id+'"><small>'+x.n.ch.n+'　'+esc(x.n.ch.short)+'</small><b>'+x.n.no+' '+esc(x.n.t)+'</b><div class="sn">'+esc(x.sn)+'</div></a>';}).join("")+'</div>';
  return h;
}
function glossHtml(){return '<p class="eyebrow">工具</p><h1>縮寫對照</h1><p class="lead">正文第一次出現時會寫完整名稱。忘記的時候回來這裡查，也可以用左邊的搜尋。</p><section class="panel"><dl class="gl">'+GL.map(function(g){return '<dt>'+esc(g[0])+'</dt><dd>'+esc(g[1])+'</dd>';}).join("")+'</dl></section>';}
function srcHtml(){
  return '<p class="eyebrow">工具</p><h1>查證來源與閱讀材料</h1><p class="lead">數字以各來源發布當時為準，引用到簡報或文件前請回原文確認。</p><section class="panel"><h2>閱讀材料</h2><ul class="srclist">'+BOOKS.map(function(b){return '<li><a href="'+esc(b[2])+'" target="_blank" rel="noopener">'+esc(b[0])+'</a>：'+esc(b[1])+'</li>';}).join("")+'</ul></section>'+["台灣","中國","國外"].map(function(r){var ks=Object.keys(S).filter(function(k){return S[k][2]==r;});return '<section class="panel"><h2>'+r+'（'+ks.length+'）</h2><ul class="srclist">'+ks.map(function(k){return '<li><a href="'+esc(S[k][1])+'" target="_blank" rel="noopener">'+esc(S[k][0])+'</a></li>';}).join("")+'</ul></section>';}).join("");
}
var navEl,mainEl,qEl;
var prefs={rt:"",fs:"m",ff:"sans"},setsOpen=false;
try{var p0=JSON.parse(localStorage.getItem("nr-prefs")||"null");if(p0)prefs={rt:p0.rt||"",fs:p0.fs||"m",ff:p0.ff||"sans"};}catch(e){}
function applyPrefs(){
  var rt=prefs.rt;if(!rt){try{rt=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"paper";}catch(e){rt="paper";}}
  var r=document.documentElement;r.setAttribute("data-rt",rt);r.setAttribute("data-fs",prefs.fs);r.setAttribute("data-ff",prefs.ff);
  try{localStorage.setItem("nr-prefs",JSON.stringify(prefs));}catch(e){}
}
function renderSets(){
  var el=document.getElementById("sets");if(!el)return;
  if(!setsOpen){el.innerHTML="";return;}
  var rt=document.documentElement.getAttribute("data-rt");
  var o=function(k,v,lb){return '<button class="opt'+(prefs[k]==v?" on":"")+'" data-pref="'+k+'" data-val="'+v+'">'+lb+'</button>';};
  var sw=function(v,c,lb){return '<button class="sw'+(rt==v?" on":"")+'" data-pref="rt" data-val="'+v+'" style="background:'+c+'" aria-label="'+lb+'" title="'+lb+'"></button>';};
  el.innerHTML='<div class="sets"><span class="lab">字級</span><div class="opts">'+o("fs","s","小")+o("fs","m","中")+o("fs","l","大")+o("fs","xl","特大")+'</div><span class="lab">字體</span><div class="opts">'+o("ff","sans","黑體")+o("ff","serif","明體")+'</div><span class="lab">底色</span><div class="opts">'+sw("paper","#efe6da","紙張")+sw("white","#ffffff","白")+sw("dark","#202024","深色")+sw("green","#12382e","墨綠")+'</div></div>';
}
applyPrefs();
var sample=null,tts=null,dict=null,reading="",chatOpen=false,chatCtx="",turns=[],busy=false,listening=false,speakOn=true,ctl=null,draft="",partial="",chatNote="";
function nodeText(n){return n.no+" "+n.t+"\n"+n.k+(n.list?"\n重點：\n"+n.list.join("\n"):"")+(n.fx?"\n公式：\n"+n.fx.map(function(f){return f[0]+"（"+f[1]+"）";}).join("\n"):"")+(n.inf?"\n推論分析（待驗證）：\n"+n.inf.join("\n"):"")+(PD[n.id]?"\n和產品設計的連結："+PD[n.id][0]+"。"+PD[n.id][1]:"")+"\nAmazon："+n.a+"\n阿里巴巴："+n.b;}
function speakLines(text){var out=[],parts=String(text).split(/\n+/);parts.forEach(function(p){p=p.trim();while(p.length){out.push({text:p.slice(0,1800),language:"zh-TW"});p=p.slice(1800);}});return out.slice(0,60);}
function readNode(id){
  if(!tts)return;
  if(reading==id){reading="";tts.stop().catch(function(){});renderMain();return;}
  var n=IDX[id];reading=id;renderMain();
  tts.speak(speakLines(n.t+"。\n"+n.k+(n.list?"\n"+n.list.join("\n"):""))).catch(function(){}).then(function(){if(reading==id){reading="";renderMain();}});
}
function ctxText(){
  var s=view.name=="ch"?CH[view.ch]:null,parts=[];
  if(chatCtx&&IDX[chatCtx])parts.push("使用者正在讀這一則：\n"+nodeText(IDX[chatCtx]));
  if(s){parts.push("所在章節：第 "+s.no+" 章 "+s.t+"。這一章的知識點："+s.nodes.map(function(n){return n.no+" "+n.t;}).join("、"));
    s.nodes.forEach(function(n){if(open[n.id]&&n.id!=chatCtx)parts.push("同章已展開的知識點：\n"+nodeText(n));});}
  parts.push("全書目錄："+D.map(function(c){return "第 "+c.no+" 章 "+c.short;}).join("、"));
  return parts.join("\n\n").slice(0,24000);
}
var RULES="你是一份零售與電商教材的助教，讀者是想了解這個產業的工作者。請遵守：一，用台灣繁體中文回答，口語、直接，像同事在解釋。二，回答會被唸出來，所以預設在 150 字以內，不要用條列符號、表格、Markdown 記號，也不要用破折號。使用者要求詳細時才講長。三，先用白話講結論，再講原因或例子。四，教材裡有寫的內容照教材回答；教材沒寫的可以用你的知識補充，但要明說「這是教材以外的補充」。不確定就說不確定，不要編數字。五，教材裡標示為推論分析的內容是判斷不是事實，轉述時要講清楚。六，使用者的理解有錯時直接指出來並說明為什麼。";
function renderChat(){
  var el=document.getElementById("chatbox");if(!el)return;
  if(!sample){el.innerHTML="";return;}
  if(!chatOpen){el.innerHTML='<button class="fab" data-chat="open">問教材</button>';return;}
  var n=chatCtx&&IDX[chatCtx];
  var h='<section class="chat" aria-label="問教材"><header><b>問教材<small>'+(n?"正在讀："+esc(n.no+" "+n.t):"可以問任何一章的內容")+'</small></b><span><button class="xbtn" data-chat="clear">清空</button><button class="xbtn" data-chat="close">關閉</button></span></header><div class="log" id="chatlog">';
  if(!turns.length)h+='<div class="bub n">'+(dict?"按「說話」直接用講的，講完再按一次送出。也可以打字。":"這個瀏覽器不支援語音輸入，請用打字。")+'<br>例：「用一句話講 SPU 和 SKU 的差別」「考我這一則」</div>';
  turns.forEach(function(t){h+='<div class="bub '+(t.role=="user"?"u":"a")+'">'+esc(t.content)+'</div>';});
  if(busy)h+='<div class="bub a" id="live">想一下</div>';
  if(chatNote)h+='<div class="bub n">'+esc(chatNote)+'</div>';
  h+='</div><div class="cin"><textarea id="chatin" placeholder="'+(listening?"正在聽":"打字或按說話")+'"></textarea><div class="cbar">'+(dict?'<button class="cbtn'+(listening?" live":"")+'" data-chat="mic"'+(busy?" disabled":"")+'>'+(listening?"講完了，送出":"說話")+'</button>':'')+'<button class="cbtn pri" data-chat="send"'+(busy||listening?" disabled":"")+'>送出</button>'+(busy?'<button class="cbtn" data-chat="stop">停止</button>':'')+(tts?'<label><input type="checkbox" id="spk"'+(speakOn?" checked":"")+'>唸出回答</label>':'')+'</div></div></section>';
  el.innerHTML=h;
  var ta=document.getElementById("chatin");if(ta){ta.value=draft+partial;ta.addEventListener("input",function(){if(!listening)draft=ta.value;});ta.addEventListener("keydown",function(e){if(e.key=="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatAct("send");}});}
  var sp=document.getElementById("spk");if(sp)sp.addEventListener("change",function(){speakOn=sp.checked;if(!speakOn&&tts)tts.stop().catch(function(){});});
  var lg=document.getElementById("chatlog");if(lg)lg.scrollTop=lg.scrollHeight;
}
function openChat(id){chatOpen=true;if(id)chatCtx=id;renderChat();}
function send(){
  var text=(draft||"").trim();if(!text||busy||!sample)return;
  draft="";partial="";chatNote="";turns.push({role:"user",content:text});busy=true;renderChat();
  if(tts)tts.stop().catch(function(){});
  ctl=new AbortController();
  var input=[{role:"user",content:RULES+"\n\n以下是教材內容，供你回答時參考：\n\n"+ctxText()}].concat(turns.slice(-12));
  sample(input,{cache:false,signal:ctl.signal,onText:function(u){var lv=document.getElementById("live");if(lv){lv.textContent=u.text;var lg=document.getElementById("chatlog");if(lg)lg.scrollTop=lg.scrollHeight;}}}).then(function(r){
    busy=false;turns.push({role:"assistant",content:r.text});renderChat();
    if(tts&&speakOn)tts.speak(speakLines(r.text)).catch(function(){});
  }).catch(function(e){
    busy=false;var c=e&&e.code;
    if(e&&e.text)turns.push({role:"assistant",content:e.text});
    if(c=="cancelled")chatNote="";
    else if(c=="not_granted"||c=="sampling_disabled"||c=="not_declared"||c=="capability_disabled"){chatNote="這個頁面沒有被允許使用 Claude，所以無法回答。";}
    else if(c=="rate_limited")chatNote="用量已達上限或太頻繁，請稍後再試。";
    else if(c=="session_expired")chatNote="登入已過期，請重新登入。";
    else chatNote="這次沒有成功，請再試一次。";
    renderChat();
  });
}
function chatAct(a){
  if(a=="open"){chatOpen=true;var on=Object.keys(open).filter(function(k){return open[k]&&view.name=="ch"&&IDX[k]&&IDX[k].ch.id==view.ch;});chatCtx=on.length==1?on[0]:chatCtx;renderChat();return;}
  if(a=="close"){chatOpen=false;if(listening&&dict)dict.stop().catch(function(){});if(tts)tts.stop().catch(function(){});renderChat();return;}
  if(a=="clear"){turns=[];chatNote="";renderChat();return;}
  if(a=="stop"){if(ctl)ctl.abort();if(tts)tts.stop().catch(function(){});return;}
  if(a=="send"){send();return;}
  if(a=="mic"&&dict){
    if(listening){dict.stop().catch(function(){}).then(function(){listening=false;partial="";send();if(!busy)renderChat();});return;}
    var pr=dict.start();
    if(tts)tts.stop().catch(function(){});
    listening=true;chatNote="";renderChat();
    pr.catch(function(e){listening=false;var c=e&&e.code;if(c=="not_granted"||c=="unavailable"){dict=null;chatNote="無法使用麥克風，請改用打字。";}else if(c!="stopped")chatNote="語音輸入沒有啟動，請再按一次。";renderChat();});
  }
}
function initVoice(){
  if(!(window.claude&&window.claude.use))return;
  window.claude.use("sample").then(function(x){sample=x;renderChat();if(view.name=="ch")renderMain();}).catch(function(){});
  window.claude.use("tts").then(function(x){tts=x;if(x&&x.onState)x.onState(function(e){if(e.state=="idle"&&reading){reading="";renderMain();}});renderChat();if(view.name=="ch")renderMain();}).catch(function(){});
  window.claude.use("dictation").then(function(x){dict=x;if(!x){renderChat();return;}
    x.onPartial(function(e){partial=e.text||"";var ta=document.getElementById("chatin");if(ta&&listening)ta.value=draft+partial;});
    x.onFinal(function(e){var t=e.text||"";draft=draft?draft+t:t.replace(/^\s+/,"");partial="";var ta=document.getElementById("chatin");if(ta&&listening)ta.value=draft;});
    x.onState(function(e){if(e.state=="idle"&&listening){listening=false;partial="";if(e.reason=="viewer_stopped"&&draft.trim())send();else renderChat();}});
    renderChat();}).catch(function(){});
}
function renderMain(){
  var h;
  if(query)h=searchHtml();
  else if(view.name=="ch")h=chHtml(CH[view.ch]);
  else if(view.name=="quiz")h=quizHtml();
  else if(view.name=="glossary")h=glossHtml();
  else if(view.name=="sources")h=srcHtml();
  else h=homeHtml();
  mainEl.innerHTML='<div class="col">'+h+'</div>';
}
function renderAll(){navEl.innerHTML=navHtml();renderMain();}
function route(t,keep){
  var target=null;
  if(CH[t]){view={name:"ch",ch:t};filt="all";}
  else if(IDX[t]){view={name:"ch",ch:IDX[t].ch.id};filt="all";open[t]=true;target=t;}
  else if(t=="quiz"||t=="glossary"||t=="sources"){view={name:t};}
  else{view={name:"home"};t="home";}
  cur=t;query="";if(qEl)qEl.value="";
  document.body.classList.remove("menu");
  renderAll();
  var el=target?document.getElementById(target):null;
  if(el&&el.scrollIntoView)el.scrollIntoView({block:"start"});else if(!keep)window.scrollTo(0,0);
}
var hist=[];
function renderBack(){var el=document.getElementById("backbox");if(!el)return;el.innerHTML=hist.length?'<button class="backbtn" data-act="back" aria-label="回到上一頁">← 上一頁</button>':'';}
function goBack(){var p=hist.pop();if(!p){renderBack();return;}route(p.t,true);try{if(location.hash!="#"+p.t)location.hash=p.t;}catch(e){}window.scrollTo(0,p.y);renderBack();}
function go(t){if(cur&&t!=cur){hist.push({t:cur,y:window.scrollY||0});if(hist.length>60)hist.shift();}route(t);renderBack();try{if(location.hash!="#"+t)location.hash=t;}catch(e){}}

var db=null,docRef=null,writing=false,again=false,wt=null;
function cloudWrite(){
  if(!docRef)return;
  if(writing){again=true;return;}
  writing=true;
  docRef.set({status:state.status,updated:state.updated}).then(function(){writing=false;if(again){again=false;cloudWrite();}else{saveMode="cloud";navEl.innerHTML=navHtml();}}).catch(function(){writing=false;again=false;docRef=null;saveMode="local";renderAll();});
}
function persist(){
  state.updated=new Date().toISOString();lsSet();
  if(docRef){saveMode="saving";clearTimeout(wt);wt=setTimeout(cloudWrite,1200);}
}
function initCloud(){
  if(!(window.claude&&window.claude.use)){saveMode="local";renderAll();return;}
  var to=setTimeout(function(){if(saveMode=="wait"){saveMode="local";renderAll();}},10000);
  Promise.all([window.claude.use("user"),window.claude.use("db")]).then(function(r){
    db=r[1];var u=r[0];
    return Promise.all([u?u.id():null,u?u.isOwner():false]);
  }).then(function(r){
    var uid=r[0],owner=r[1];
    if(owner&&!Object.keys(state.status).length&&SEED.status&&Object.keys(SEED.status).length){state={status:JSON.parse(JSON.stringify(SEED.status)),updated:SEED.updated||""};lsSet();}
    if(!db||!uid){clearTimeout(to);saveMode="local";renderAll();return;}
    var ref=db.doc("data/users/"+uid+"/progress");
    return ref.get().then(function(snap){
      clearTimeout(to);docRef=ref;saveMode="cloud";
      var d=snap.exists?(snap.data()||{}):null;
      if(d&&(d.updated||"")>=(state.updated||"")){state={status:JSON.parse(JSON.stringify(d.status||{})),updated:d.updated||""};lsSet();}
      else if(Object.keys(state.status).length){if(!state.updated)state.updated=new Date().toISOString();cloudWrite();}
      renderAll();
    });
  }).catch(function(){clearTimeout(to);saveMode="local";renderAll();});
}

root.innerHTML='<div class="topbar"><b>'+TITLE+'</b><button class="aa" data-act="menu">目錄</button></div><div class="shell"><aside class="side" aria-label="目錄"><div class="brandrow"><a class="brand" href="#home">'+TITLE+'<small>2026-12-01 更新</small></a><button class="aa" data-act="sets" aria-label="閱讀設定" title="閱讀設定">Aa</button></div><div id="sets"></div><input class="q" id="q" type="search" placeholder="搜尋知識點、名詞" aria-label="搜尋知識點"><nav id="nav"></nav></aside><div class="scrim" data-act="menu"></div><main class="main" id="main"></main></div><div id="backbox"></div><div id="chatbox"></div>';
navEl=document.getElementById("nav");mainEl=document.getElementById("main");qEl=document.getElementById("q");
var qt=null;
qEl.addEventListener("input",function(){clearTimeout(qt);qt=setTimeout(function(){query=qEl.value.trim();renderMain();if(query){document.body.classList.remove("menu");window.scrollTo(0,0);}},160);});
root.addEventListener("click",function(e){
  var a=e.target.closest("a[href^='#']");
  if(a){e.preventDefault();if(a.dataset.quiz){quizCh=a.dataset.quiz;quizPick=null;}go(a.getAttribute("href").slice(1));return;}
  var t=e.target.closest("[data-open],[data-set],[data-act],[data-ans],[data-filt],[data-qch],[data-pref],[data-read],[data-ask],[data-chat]");if(!t)return;
  var d=t.dataset;
  if(d.ans){showAns[d.ans]=!showAns[d.ans];renderMain();return;}
  if(d.open){open[d.open]=!open[d.open];renderMain();return;}
  if(d.filt){filt=d.filt;renderMain();return;}
  if(d.qch){quizCh=d.qch;quizPick=null;renderMain();return;}
  if(d.set){var v=+d.v;if(v)state.status[d.set]=v;else delete state.status[d.set];persist();renderAll();return;}
  if(d.act=="menu"){document.body.classList.toggle("menu");return;}
  if(d.act=="back"){goBack();return;}
  if(d.act=="sets"){setsOpen=!setsOpen;renderSets();return;}
  if(d.pref){prefs[d.pref]=d.val;applyPrefs();renderSets();return;}
  if(d.read){readNode(d.read);return;}
  if(d.ask){openChat(d.ask);return;}
  if(d.chat){chatAct(d.chat);return;}
  if(d.act=="openall"){CH[view.ch].nodes.forEach(function(n){open[n.id]=true;});renderMain();return;}
  if(d.act=="closeall"){CH[view.ch].nodes.forEach(function(n){delete open[n.id];});renderMain();return;}
  if(d.act=="rand"){var p=ALL.map(function(n){return n.id;}),o=[];while(o.length<5&&p.length){o.push(p.splice(Math.floor(Math.random()*p.length),1)[0]);}quizPick=o;o.forEach(function(id){delete showAns[id];});renderMain();window.scrollTo(0,0);return;}
  if(d.act=="ansall"){var L=quizPick?quizPick.map(function(id){return IDX[id];}):ALL.filter(function(n){return quizCh=="all"||n.ch.id==quizCh;});var allOn=L.every(function(n){return showAns[n.id];});L.forEach(function(n){showAns[n.id]=!allOn;});renderMain();return;}
  if(d.act=="copy"){
    try{navigator.clipboard.writeText(summary()).then(function(){msg="已複製進度摘要";renderMain();}).catch(function(){msg="無法複製，請手動選取";renderMain();});}catch(err){msg="無法複製";renderMain();}
  }
});
window.addEventListener("hashchange",function(){var t=(location.hash||"").slice(1);if(t&&t!=cur)route(t);});
route((location.hash||"").slice(1)||"home");
initCloud();initVoice();renderChat();
