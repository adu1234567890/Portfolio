(function(){
var $=function(i){return document.getElementById(i)};

/* 1. Animated number counters */
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-n]").forEach(function(el){
  var t=+el.dataset.n, suffix=t===400?"+":"";
  if(reduce){el.textContent=t.toLocaleString()+suffix;return}
  var s=null;
  function f(ts){
    if(!s)s=ts;
    var p=Math.min((ts-s)/1100,1);
    el.textContent=Math.round(t*p).toLocaleString()+(p===1?suffix:"");
    if(p<1)requestAnimationFrame(f);
  }
  requestAnimationFrame(f);
});

/* 2. Skills list + filter buttons */
var S=[["Python","code"],["SQL","code","db"],["JavaScript (ES6)","code","web"],["OOP","code"],
["Exception handling","code"],["File handling","code"],["SQL Server","db"],["Oracle SQL","db"],
["Joins and subqueries","db"],["Views","db"],["Normalization","db"],["DDL / DML / DQL / DCL / TCL","db"],
["HTML5","web"],["CSS3, Flexbox, Grid","web"],["DOM manipulation","web"],["Fetch API and async JS","web"],
["Responsive design","web"],["JSON","web"],["Selenium with Python","qa"],["XPath and CSS locators","qa"],
["Explicit and implicit waits","qa"],["Manual and black box testing","qa"],["Regression and smoke testing","qa"],
["Test case design","qa"],["Bug life cycle","qa"],["Power BI","data"],["K-Prototypes","data"],
["Random Forest","data"],["Machine learning","data"],["FastAPI","web","data"],["Git","code"],
["YAML","code"],["SDLC","qa"]];
var box=$("skills");
S.forEach(function(s){
  var d=document.createElement("span");
  d.className="sk"; d.textContent=s[0]; d.dataset.g=s.slice(1).join(" ");
  box.appendChild(d);
});
$("filters").addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b)return;
  document.querySelectorAll("#filters button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});
  var f=b.dataset.f;
  box.querySelectorAll(".sk").forEach(function(k){
    k.classList.toggle("dim", f!=="all" && k.dataset.g.split(" ").indexOf(f)<0);
  });
});

/* 3. Support-agent demo: the rules */
var words={
  Billing:["charge","charged","refund","payment","invoice","billing","price","paid"],
  Technical:["error","crash","crashes","bug","broken","not working","down","slow","fails"],
  Account:["password","login","log in","account","email","sign in","locked"],
  Shipping:["order","delivery","shipment","shipped","tracking","package","late"]};
var neg=["unacceptable","angry","terrible","worst","nobody","twice","losing","furious","awful","never","again"];
var pos=["thanks","thank","great","love","happy","perfect","early","awesome"];
var urgent=["urgent","immediately","asap","right now","down","losing"];

function has(t,l){return l.filter(function(w){return t.indexOf(w)>-1})}

function analyse(text){                 // Classifier agent
  var t=text.toLowerCase(), best="General", bc=0, hits=[];
  Object.keys(words).forEach(function(k){
    var h=has(t,words[k]);
    if(h.length>bc){bc=h.length;best=k;hits=h}
  });
  var n=has(t,neg).length, p=has(t,pos).length, u=has(t,urgent).length;
  var sent=n>p?"Negative":p>n?"Positive":"Neutral";
  var score=u*2+n+(best==="Technical"?1:0)-p;
  var pri=score>=4?"Critical":score>=2?"High":score>=1?"Medium":"Low";
  var lvl=pri==="Critical"?3:pri==="High"?2:(sent==="Negative"?1:0);   // escalation level
  return{cat:best,hits:hits,sent:sent,pri:pri,lvl:lvl,q:t.indexOf("?")>-1};
}

var team={Billing:"Billing team",Technical:"Technical support",Account:"Account services",
          Shipping:"Logistics desk",General:"General support"};          // Router agent
var replies={                                                           // Response agent
  Billing:"We’re sorry about the billing problem. We’re checking your payment and will confirm any refund.",
  Technical:"Thanks for reporting this. We’re looking into the error and will share a fix or workaround.",
  Account:"We can help you get back into your account. A secure reset link is on its way.",
  Shipping:"We’re checking your order’s tracking and will update you shortly.",
  General:"Thanks for getting in touch. A member of the team will follow up."};
var escal=["No escalation. The agent reply is enough.",                 // Escalation agent
           "Level 1: flagged to a support lead for review.",
           "Level 2: assigned to a senior agent now.",
           "Level 3: urgent alert to the on-call manager."];

/* 4. Run button: light up each agent in turn */
function show(i,html){var s=$("s"+i); s.classList.add("on"); s.querySelector("p").innerHTML=html}
function reset(){for(var i=0;i<4;i++){$("s"+i).classList.remove("on")}}
var timers=[];

$("run").addEventListener("click",function(){
  var txt=$("msg").value.trim();
  if(!txt){$("msg").focus();return}
  timers.forEach(clearTimeout); timers=[]; reset();
  var r=analyse(txt), step=reduce?0:550;
  var hi=r.pri==="Critical"||r.pri==="High";
  var out=[
    function(){show(0,"Category <span class=\"tag\">"+r.cat+"</span><br>Priority <span class=\"tag"+(hi?" hi":"")+"\">"+r.pri+"</span><br>Sentiment <span class=\"tag\">"+r.sent+"</span>"+(r.hits.length?"<br><small>Matched: "+r.hits.join(", ")+"</small>":""))},
    function(){show(1,"Sent to <b>"+team[r.cat]+"</b>"+(hi?" with a priority flag.":" in the standard queue."))},
    function(){show(2,"“"+replies[r.cat]+"”")},
    function(){show(3,escal[r.lvl])}];
  out.forEach(function(f,i){ if(step) timers.push(setTimeout(f,i*step)); else f(); });
});

/* 5. Example chips fill the textarea */
$("chips").addEventListener("click",function(e){
  var b=e.target.closest("button");
  if(b){$("msg").value=b.dataset.m; $("run").focus()}
});
})();