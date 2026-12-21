/* Bounded ambient animation, rendered only while the home screen is visible. */
(function () {
  'use strict';
  const SN = window.SN;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const zones = [[.25,.10,.76,.24],[.035,.29,.13,.75],[.87,.28,.97,.75],[.05,.88,.24,.96],[.78,.88,.95,.96]];
  const colors = {
    mint:['#fff4ba','#c5e991','#ffffff'],honey:['#ffe598','#ffd67a','#fff9d6'],
    sakura:['#ffe4ec','#f6acc5','#fff9dd'],night:['#ffe5a0','#d4cdff','#fff4cd'],
  };
  let home,canvas,ctx,stage,modals,frame=0,last=0,elapsed=0;
  let width=0,height=0,ratio=1,theme='',particles=[],taps=[],glows=[];
  let down=null,lastTap=-1000,wind=0,ready=false;
  function glow(color) {
    const sprite=document.createElement('canvas');sprite.width=sprite.height=48;
    const c=sprite.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,color);g.addColorStop(.2,color+'c0');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(0,0,48,48);return sprite;
  }
  function populate() {
    glows=(colors[theme]||colors.mint).map(glow);
    particles=Array.from({length:30},(_,i)=>{
      const zone=zones[i<14?0:1+(i%4)];
      return {zone,x:zone[0]+Math.random()*(zone[2]-zone[0]),y:zone[1]+Math.random()*(zone[3]-zone[1]),
        phase:Math.random()*Math.PI*2,speed:.003+Math.random()*.006,size:.27+Math.random()*.28,
        color:i%3,kind:theme==='night'?'firefly':i%5===0?'float':i%7===0?'spark':'dust'};
    });
  }
  function resize() {
    const bounds=stage.getBoundingClientRect();width=bounds.width;height=bounds.height;
    ratio=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  }
  function clear() {
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  function sync() {
    const next=document.documentElement.dataset.theme||'mint';
    if(next!==theme){theme=next;populate();}
    const idle=document.hidden||!home.classList.contains('on')||SN.store.d.calm||reduced.matches||!!modals.querySelector('.modal.on');
    if(home.classList.contains('home-resting')!==idle)home.classList.toggle('home-resting',idle);
    canvas.dataset.state=idle?'idle':'running';
    if(idle){cancelAnimationFrame(frame);frame=0;last=0;taps=[];down=null;clear();}
    else if(!frame)frame=requestAnimationFrame(draw);
  }
  function star(radius) {
    ctx.beginPath();
    for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?radius*.25:radius;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
    ctx.closePath();ctx.fill();
  }
  function draw(now) {
    frame=requestAnimationFrame(draw);
    if(last&&now-last<33)return;
    const dt=last?Math.min((now-last)/1000,.06):0;last=now;elapsed+=dt;
    clear();ctx.setTransform(ratio,0,0,ratio,0,0);
    const palette=colors[theme]||colors.mint,u=width/100;
    for(const p of particles){
      const z=p.zone;p.y-=p.speed*dt;p.x+=(Math.sin(elapsed*.45+p.phase)*.002+wind*.001)*dt;
      if(p.y<z[1])p.y=z[3];if(p.x<z[0])p.x=z[2];if(p.x>z[2])p.x=z[0];
      const edge=Math.min(1,(p.y-z[1])*35,(z[3]-p.y)*35);
      const pulse=.35+.65*(.5+.5*Math.sin(elapsed*(p.kind==='firefly'?1.3:.8)+p.phase));
      const size=p.size*u;
      ctx.save();ctx.translate(p.x*width,p.y*height);ctx.globalAlpha=edge*pulse;ctx.fillStyle=palette[p.color];
      if(p.kind==='firefly'){
        ctx.globalAlpha*=.75;ctx.drawImage(glows[p.color],-size*4,-size*4,size*8,size*8);
        ctx.beginPath();ctx.arc(0,0,size*.55,0,Math.PI*2);ctx.fill();
      }else if(p.kind==='spark'){
        ctx.rotate(elapsed*.12+p.phase);star(size*1.6);
      }else if(p.kind==='float'&&theme!=='honey'){
        ctx.rotate(Math.sin(elapsed*.7+p.phase)*.7+p.phase);
        ctx.beginPath();ctx.ellipse(0,0,size*1.5,size*.7,0,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha*=.5;ctx.strokeStyle='#fff8e1';ctx.lineWidth=.6;
        ctx.beginPath();ctx.moveTo(-size,0);ctx.lineTo(size,0);ctx.stroke();
      }else{
        ctx.globalAlpha*=.7;ctx.drawImage(glows[p.color],-size*2,-size*2,size*4,size*4);
        ctx.beginPath();ctx.arc(0,0,size*.55,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    taps=taps.filter(t=>t.age<1.1);
    for(const tap of taps){
      tap.age+=dt;const k=tap.age/1.1;
      ctx.save();ctx.globalAlpha=Math.max(0,1-k)*.65;ctx.strokeStyle=palette[0];ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(tap.x*width,tap.y*height,(1+k*8)*u,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7,r=(1+k*9)*u;
        ctx.save();ctx.translate(tap.x*width+Math.cos(a)*r,tap.y*height+Math.sin(a)*r-k*2*u);
        ctx.fillStyle=palette[i%3];ctx.rotate(a+k);star(Math.max(0,1-k)*u*.9);ctx.restore();
      }
      ctx.restore();
    }
  }
  function init() {
    if(ready)return;ready=true;
    home=document.getElementById('scr-home');canvas=home.querySelector('.home-ambient');
    stage=document.getElementById('stage');modals=document.getElementById('modals');ctx=canvas.getContext('2d');
    const butterfly=home.querySelector('.home-butterfly'),companion=butterfly.cloneNode(true);
    companion.classList.add('companion');butterfly.parentElement.appendChild(companion);
    resize();new ResizeObserver(resize).observe(stage);
    new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['class']});
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    new MutationObserver(sync).observe(document.getElementById('app'),{attributes:true,attributeFilter:['class']});
    new MutationObserver(sync).observe(modals,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
    home.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse'){const b=stage.getBoundingClientRect();wind=(e.clientX-b.left)/b.width-.5;}
    },{passive:true});
    home.addEventListener('pointerdown',e=>{
      if(canvas.dataset.state!=='running'||e.target.closest('button,a,input,select'))return;
      down={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()};
    },{passive:true});
    home.addEventListener('pointerup',e=>{
      const start=down;down=null;
      if(!start||start.id!==e.pointerId||canvas.dataset.state!=='running'||e.target.closest('button,a,input,select'))return;
      const now=performance.now();
      if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>9||now-start.time>700||now-lastTap<180)return;
      const b=stage.getBoundingClientRect();lastTap=now;
      taps.push({x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,age:0});
      if(taps.length>4)taps.shift();
    },{passive:true});
    home.addEventListener('pointercancel',()=>{down=null;},{passive:true});sync();
  }
  SN.homeAtmosphere={init};
})();
