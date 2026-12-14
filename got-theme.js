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
    sword.innerHTML='<img class="got-sword-image" src="https://w3.pngaura.com/assets/images/posts/transparent/674b40b645295_nazim121_war_sword_clipart_real_white_bg_--ar_32_--stylize_250_--v_5_f35823ae-e81a-4ae0-a329-a2de9d5435a9.png" alt="" draggable="false">';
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
