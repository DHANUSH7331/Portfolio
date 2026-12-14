/* Westeros visual effects: snowfall, sword cursor trail and Dracarys interaction */
(function(){
  "use strict";
  var canvas=document.getElementById("got-snow");
  var ctx=canvas&&canvas.getContext("2d");
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var flakes=[],w=0,h=0,dpr=Math.min(window.devicePixelRatio||1,1.6);
  function resize(){
    if(!canvas||!ctx)return;
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px";canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var count=Math.min(150,Math.round(w*h/9500));
    flakes=Array.from({length:count},function(){return{x:Math.random()*w,y:Math.random()*h,r:.5+Math.random()*2.1,v:.35+Math.random()*1.15,s:(Math.random()-.5)*.55,a:.25+Math.random()*.55};});
  }
  function snow(){
    if(!ctx||reduce)return;
    ctx.clearRect(0,0,w,h);
    flakes.forEach(function(f){
      f.y+=f.v;f.x+=f.s+Math.sin(f.y*.009)*.22;
      if(f.y>h+5){f.y=-5;f.x=Math.random()*w;}
      if(f.x>w+5)f.x=-5;if(f.x< -5)f.x=w+5;
      ctx.beginPath();ctx.fillStyle="rgba(231,243,250,"+f.a+")";ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    });
    requestAnimationFrame(snow);
  }
  resize();window.addEventListener("resize",resize,{passive:true});if(!reduce)snow();
  /* A real DOM sword follows the pointer; larger than a cursor asset so it remains visible. */
  if(!reduce&&window.matchMedia("(hover:hover) and (pointer:fine)").matches){
    var sword=document.createElement("div");
    sword.id="got-sword-cursor";
    sword.setAttribute("aria-hidden","true");
    sword.innerHTML='<svg viewBox="0 0 64 64"><defs><linearGradient id="swordsteel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#b7d0df"/><stop offset="1" stop-color="#536f83"/></linearGradient></defs><path d="M32 2L39 34L32 43L25 34Z" fill="url(#swordsteel)" stroke="#e8f4fa" stroke-width="1.4"/><path d="M32 7L32 41" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M15 36L49 29L51 34L16 42Z" fill="#c8a66a" stroke="#f0d8a7" stroke-width="1.5"/><path d="M29 40L35 39L38 55L32 61L26 55Z" fill="#334c5e" stroke="#dceaf2" stroke-width="1.4"/><path d="M27 47L36 45M28 52L37 50" stroke="#c8a66a" stroke-width="2"/><circle cx="32" cy="59" r="3" fill="#d9e7ef" stroke="#fff"/></svg>';
    document.body.appendChild(sword);
    document.documentElement.classList.add("got-sword-cursor");
    document.addEventListener("pointermove",function(e){
      sword.classList.add("visible");
      sword.style.left=e.clientX+"px";
      sword.style.top=e.clientY+"px";
    },{passive:true});
    document.addEventListener("pointerdown",function(){
      sword.classList.remove("strike");
      void sword.offsetWidth;
      sword.classList.add("strike");
    });
    document.addEventListener("pointerleave",function(){sword.classList.remove("visible");});
  }
  var btn=document.getElementById("got-dracarys");
  if(btn)btn.addEventListener("click",function(e){
    var burst=document.createElement("span");burst.className="got-fireburst";
    burst.style.left=e.clientX+"px";burst.style.top=e.clientY+"px";document.body.appendChild(burst);
    window.setTimeout(function(){burst.remove();},900);
    btn.textContent="DRACARYS ✦";
    window.setTimeout(function(){btn.innerHTML='DRACARYS <span aria-hidden="true">✦</span>';},1100);
  });
  if(!reduce&&window.matchMedia("(hover:hover) and (pointer:fine)").matches){
    var trail=null,last=0;
    document.addEventListener("pointermove",function(e){
      var now=Date.now();if(now-last<85)return;last=now;
      if(!trail){trail=document.createElement("i");trail.className="got-cursor-spark";document.body.appendChild(trail);}
      trail.style.left=e.clientX+"px";trail.style.top=e.clientY+"px";
      trail.style.opacity=".8";
      window.setTimeout(function(){if(trail)trail.style.opacity="0";},160);
    },{passive:true});
  }
})();
