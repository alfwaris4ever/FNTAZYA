/* لعبة: G.drive (ملف مستقل). أي دالة أو بيانات هنا خاصة بهذه اللعبة فقط. */
/* 3+5) محرك القيادة الجانبية — القيادة المجنونة (Drive Mad) وتسلق التلال (Hill Climb Racing) */
const DRIVE_CLASSIC=mode=>(root,c)=>{
  const hill=mode==='hill',W=1000,H=560,ST=10,GR=900,VM=hill?c.f(430,540):c.f(520,600),len=Math.round(c.f(hill?2600:2600,hill?7600:5800));
  const T=[],gapS=[];let y=380;const push=v=>T.push(v);
  const flat=n=>{for(let i=0;i<n;i+=ST)push(y)},slope=(n,dh)=>{const y0=y;for(let i=0;i<n;i+=ST)push(y0+dh*i/n);y=y0+dh},
    hump=(n,hh)=>{const y0=y;for(let i=0;i<n;i+=ST)push(y0-hh*(1-Math.cos(2*Math.PI*i/n))/2)},gap=n=>{gapS.push(T.length*ST);for(let i=0;i<n;i+=ST)push(NaN)};
  flat(500);const amp=c.f(40,hill?200:120);
  while(T.length*ST<len){const r=Math.random();
    if(hill){if(r<.5){const hh=rnd(amp*.4,amp)*(Math.random()<.7?1:-.6);hump(Math.max(rnd(400,900),Math.abs(hh)*4.5),hh)}else{const dh=clamp(rnd(-amp,amp),170-y,480-y);slope(Math.max(rnd(300,700),Math.abs(dh)*2.4),dh)}}
    else if(c.lv>=3&&r<c.f(.12,.38)){flat(300);slope(160,-rnd(30,55));gap(Math.round(c.f(60,165)/ST)*ST);y+=rnd(0,45);flat(220)}
    else if(r<.5){const hh=rnd(amp*.3,amp)*(Math.random()<.75?1:-.7);hump(Math.max(rnd(260,600),Math.abs(hh)*5),hh)}
    else if(r<.7&&c.lv>=5){for(let k=rnd(2,4);k--;){hump(70,c.f(12,28));flat(50)}}
    else{const dh=clamp(rnd(-amp,amp),170-y,480-y);slope(Math.max(rnd(200,400),Math.abs(dh)*2.8),dh)}}
  flat(700);const FIN=T.length*ST-500;
  const gr=X=>{const i=X/ST,i0=Math.floor(i);if(i0<0)return T[0];if(i0>=T.length-1)return T[T.length-1];const a=T[i0],b=T[i0+1];if(a!==a||b!==b)return 1e6;return a+(b-a)*(i-i0)};
  const pick=[];for(let X=600;X<FIN;X+=hill?rnd(110,170):rnd(160,260)){const g=gr(X);if(g<1e5)pick.push({x:X,y:g-45,k:'🪙'})}
  if(hill)for(let X=900;X<FIN;X+=rnd(800,1150)){let g=gr(X);if(g<1e5)pick.push({x:X,y:g-50,k:'⛽'})}
  let lives=c.lv<10?3:c.lv<20?2:1;const L0=lives,R=17,LEN=66;let w1,w2,fuel=100,coins=0,cp=120,camX=0,camY=0,acc=0,boom=0,still=0;
  function place(X){let s=X;while(gr(s)>1e5||gr(s+LEN)>1e5)s+=ST;w1={x:s,y:gr(s)-R-3};w2={x:s+LEN,y:gr(s+LEN)-R-3};[w1,w2].forEach(w=>{w.ox=w.x;w.oy=w.y})}
  place(120);camY=w1.y-H*.58;
  const res=()=>({got:Math.min(100,Math.floor(((w1.x+w2.x)/2-120)/(FIN-120)*100)),total:100,label:'نسبة الطريق %'});
  const A=arena(root,c,{W,H,hud:`<span class="pill">🏁 <b class="pr">0</b>%</span><span class="pill lv2">${'❤️'.repeat(lives)}</span>${hill?'<span class="pill">⛽ <b class="fu">100</b>%</span>':''}<span class="pill">🪙 <b class="co">0</b></span>`,
    pads:[{k:'ArrowLeft',l:'🛑',side:'l',big:1,a:'فرامل'},{k:'ArrowRight',l:'⛽',side:'r',big:1,a:'بنزين'}]});
  function collide(w){const g=gr(w.x);if(w.y+R<=g)return false;const pen=w.y+R-g;if(pen>38){w.x=w.ox;return false}
    const a4=gr(w.x-4),b4=gr(w.x+4),s=a4<1e5&&b4<1e5?(b4-a4)/8:a4<1e5?(g-a4)/4:b4<1e5?(b4-g)/4:0,n=Math.hypot(1,s),tx=1/n,ty=s/n;w.y=g-R;const vx=w.x-w.ox,vy=w.y-w.oy,vt=vx*tx+vy*ty;w.ox=w.x-tx*vt;w.oy=w.y-ty*vt;w.t=[tx,ty,vt];return true}
  function step(h,thr){for(const w of[w1,w2]){const vx=(w.x-w.ox)*.9995,vy=(w.y-w.oy)*.9995;w.ox=w.x;w.oy=w.y;w.x+=vx;w.y+=vy+GR*h*h;w.on=false}
    for(let it=0;it<3;it++){const dx=w2.x-w1.x,dy=w2.y-w1.y,d=Math.hypot(dx,dy)||1,k=(d-LEN)/d/2;w1.x+=dx*k;w1.y+=dy*k;w2.x-=dx*k;w2.y-=dy*k;if(collide(w1))w1.on=true;if(collide(w2))w2.on=true}
    const go=thr&&(!hill||fuel>0);
    for(const w of[w1,w2])if(w.on){const[tx,ty,vt]=w.t;if(go&&(thr>0?vt<VM*h:vt>-VM*.5*h)){const a=(thr>0?1400:-1100)*h*h;w.x+=tx*a;w.y+=ty*a}else if(!go){w.ox+=(w.x-w.ox)*.006;w.oy+=(w.y-w.oy)*.006}}
    if(!w1.on&&!w2.on){const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,a0=Math.atan2(w2.y-w1.y,w2.x-w1.x),an=thr?-thr*1.8*h:-Math.sign(a0)*Math.min(Math.abs(a0),2*h),cs=Math.cos(an),sn=Math.sin(an);
      for(const w of[w1,w2])for(const[p,q]of[['x','y'],['ox','oy']]){const rx=w[p]-mx,ry=w[q]-my;w[p]=mx+rx*cs-ry*sn;w[q]=my+rx*sn+ry*cs}}}
  function crash(why){boom=1;sfx.bad();lives--;A.set('.lv2',lives?'❤️'.repeat(lives):'💔');if(!lives)return A.lose(why,res());c.after(()=>{place(cp);boom=0;fuel=100},900)}
  A.loop(dt=>{const x=A.x;
    let thr=(A.k('ArrowRight','KeyD','ArrowUp','KeyW')?1:0)-(A.k('ArrowLeft','KeyA','ArrowDown','KeyS')?1:0);if(A.ptr.down)thr=A.ptr.x>W/2?1:-1;
    if(!boom){acc+=dt;while(acc>=1/120){step(1/120,thr);acc-=1/120}
      const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,dx=(w2.x-w1.x)/LEN,dy=(w2.y-w1.y)/LEN,hx=mx+dy*40,hy=my-dx*40;
      if(gr(hx)<hy+4&&gr(hx)<1e5)crash('انقلبت السيارة!');else if(my>1300)crash('سقطت في الحفرة!');
      if(hill&&thr){fuel=Math.max(0,fuel-dt*c.f(6,10.5));A.set('.fu',Math.round(fuel))}
      if(hill&&fuel<=0){still=Math.abs(w1.x-w1.ox)<.2?still+dt:0;if(still>1.2)return A.lose('نفد البنزين ⛽',res())}
      {const cd=Math.floor(mx/500)*500;if(cd>cp&&gr(cd)<1e5&&!gapS.some(g=>g>cd&&g<cd+520))cp=cd}
      for(const p of pick)if(!p.got&&Math.hypot(p.x-mx,p.y-my)<45){p.got=1;if(p.k==='⛽'){fuel=100;A.set('.fu',100);sfx.good()}else{coins++;A.set('.co',coins);beep(1200,.05,'triangle',.08)}}
      A.set('.pr',res().got);if(mx>=FIN)return A.win(coins*5+lives*30+100,`وصلت لخط النهاية! 🏁 وجمعت ${coins} عملة`,{got:100,total:100,perfect:true,label:'نسبة الطريق %'});
      camX=mx-W*.32;camY+=(my-H*.58-camY)*Math.min(1,dt*4)}
    const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#7dd3fc');sky.addColorStop(1,'#e0f2fe');x.fillStyle=sky;x.fillRect(0,0,W,H);
    x.fillStyle='#b9d8a8';for(let i=-1;i<6;i++){const bx=i*260-(camX*.2%260);x.beginPath();x.arc(bx,H*.8,170,Math.PI,0);x.fill()}
    x.save();x.translate(-camX,-camY);const i0=Math.max(0,Math.floor(camX/ST)-1),i1=Math.min(T.length-1,Math.ceil((camX+W)/ST)+1),bot=camY+H+20;
    let run=camX<0?[[camX-20,T[0]]]:[];const flush=()=>{if(run.length>1){x.beginPath();x.moveTo(run[0][0],bot);run.forEach(([a,b])=>x.lineTo(a,b));x.lineTo(run[run.length-1][0],bot);x.closePath();x.fillStyle=hill?'#8b5a2b':'#a16207';x.fill();
      x.beginPath();run.forEach(([a,b],j)=>j?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle='#22c55e';x.lineWidth=12;x.lineJoin='round';x.stroke()}run=[]};
    for(let i=i0;i<=i1;i++){const v=T[i];if(v===v)run.push([i*ST,v]);else flush()}flush();
    for(let k=0;k<8;k++){x.fillStyle=k%2?'#111':'#fff';x.fillRect(FIN,gr(FIN)-150+k*16,14,16)}emo(x,'🏁',FIN+30,gr(FIN)-160,50);
    pick.forEach(p=>{if(!p.got&&p.x>camX-40&&p.x<camX+W+40)emo(x,p.k,p.x,p.y,p.k==='⛽'?40:30)});
    const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,an=Math.atan2(w2.y-w1.y,w2.x-w1.x);x.save();x.translate(mx,my);x.rotate(an);
    x.fillStyle=hill?'#ef4444':'#f97316';x.beginPath();x.roundRect(-46,-30,92,24,8);x.fill();x.fillStyle='#fde68a';x.beginPath();x.roundRect(-14,-52,34,24,8);x.fill();emo(x,boom?'😵':'😃',2,-41,22);x.restore();
    for(const w of[w1,w2]){x.save();x.translate(w.x,w.y);x.rotate(w.x/R);x.fillStyle='#1f2937';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.strokeStyle='#9ca3af';x.lineWidth=4;x.beginPath();x.moveTo(-R+5,0);x.lineTo(R-5,0);x.moveTo(0,-R+5);x.lineTo(0,R-5);x.stroke();x.restore()}
    if(boom)emo(x,'💥',mx,my-20,80);x.restore();
    hintTxt(A,x,isTouch()?'⛽ للتقدّم · 🛑 للرجوع وفي الهواء لتعديل السيارة':'➡️ للتقدّم · ⬅️ للرجوع · في الهواء لتعديل السيارة')});
};

/* ===== القيادة المجنونة (مستوحاة من Drive Mad على Poki): نسخة مطوّرة =====
   الصعوبة: السهل يبدأ من مستوى «الصعب القديم»، والوسط أصعب، والصعب مثير بعقبات أكثر وأسرع.
   العقبات: قفزات فوق حفر، جسور خشبية تنهار بعد المرور، مصاعد تطلع وتنزل فوق الحفر، نوابض تقذف الشاحنة، أسهم تسريع، براميل متفجرة، ومطبات.
   الشقلبة في الهواء تعطي عملات إضافية. */
function dmAudio(){if(!sound.on)return null;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume?.()}catch(e){return null}
  const A=actx,out=A.createGain();out.gain.value=0;out.connect(A.destination);const o=A.createOscillator(),o2=A.createOscillator(),lp=A.createBiquadFilter(),g=A.createGain();
  o.type='sawtooth';o2.type='square';lp.type='lowpass';lp.frequency.value=600;g.gain.value=.04;const g2=A.createGain();g2.gain.value=.4;o.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(out);o.start();o2.start();let st=false;
  return{set(on,rpm){if(st)return;out.gain.setTargetAtTime(on?1:0,A.currentTime,.1);const f=45+rpm*85;o.frequency.setTargetAtTime(f,A.currentTime,.06);o2.frequency.setTargetAtTime(f/2,A.currentTime,.06);lp.frequency.setTargetAtTime(400+rpm*1200,A.currentTime,.06)},
    stop(){if(st)return;st=true;out.gain.setTargetAtTime(0,A.currentTime,.05);setTimeout(()=>{try{o.stop();o2.stop();out.disconnect()}catch(e){}},400)}}}
const DRIVE_MAD=(root,c)=>{
  const D=c.run.diff,k=(D*10+c.run.stage-1)/29,W=1000,H=560,ST=10,GR=900,VM=560+k*90,len=Math.round(3400+k*3600);
  const T=[],gapS=[],bridges=[],plats=[],springs=[],boosts=[],tnts=[];let y=380;const push=v=>T.push(v);
  const flat=n=>{for(let i=0;i<n;i+=ST)push(y)},slope=(n,dh)=>{const y0=y;for(let i=0;i<n;i+=ST)push(y0+dh*i/n);y=y0+dh},
    hump=(n,hh)=>{const y0=y;for(let i=0;i<n;i+=ST)push(y0-hh*(1-Math.cos(2*Math.PI*i/n))/2)},gap=n=>{gapS.push(T.length*ST);for(let i=0;i<n;i+=ST)push(NaN)};
  const amp=90+k*90,X=()=>T.length*ST;
  /* العقبات المتاحة تزيد مع الصعوبة */
  const pool=[['hump',3],['slope',2],['gap',2+k*2],['bridge',1.5+k],['bumps',1+k],['spring',1.2],['boost',1]];
  if(D>=1||k>.3)pool.push(['plat',1.2+k*1.5],['tnt',.6+k]);if(D>=2)pool.push(['double',1.4],['bridge',1.5]);
  const tot=pool.reduce((a,b)=>a+b[1],0),choose=()=>{let r=Math.random()*tot;for(const p of pool){if((r-=p[1])<=0)return p[0]}return 'hump'};
  flat(500);
  while(X()<len){const t=choose();
    if(t==='hump'){const hh=rnd(amp*.35,amp)*(Math.random()<.75?1:-.7);hump(Math.max(rnd(260,600),Math.abs(hh)*4.5),hh)}
    else if(t==='slope'){const dh=clamp(rnd(-amp,amp),170-y,470-y);slope(Math.max(rnd(200,400),Math.abs(dh)*2.6),dh)}
    else if(t==='gap'||t==='double'){const n=t==='double'?2:1;for(let q=0;q<n;q++){flat(260);const gw=Math.round(Math.min(200,125+k*85+rnd(-10,10))/ST)*ST;if(gw>170)boosts.push(X()-120);slope(160,-rnd(30,55));gap(gw);y+=rnd(0,40);flat(t==='double'?160:220)}}
    else if(t==='bridge'){flat(200);const n=Math.round(rnd(240,380+k*160)/ST),i0=T.length;for(let i=0;i<n;i++)push(y+Math.sin(Math.PI*i/n)*10);bridges.push({i0,i1:T.length,y,t:-1,fallen:false,save:T.slice(i0)});gapS.push(i0*ST);flat(220)}
    else if(t==='plat'){flat(240);const gw=Math.round(rnd(200,300)/ST)*ST,x0=X();gap(gw);plats.push({x0,x1:x0+gw,base:y,amp:60+k*30,per:3.2-k*1.1,ph:Math.random()*6.28});flat(240)}
    else if(t==='bumps'){for(let q=rnd(3,5);q--;){hump(70,14+k*22);flat(45)}}
    else if(t==='spring'){flat(160);springs.push({x:X(),t:0});flat(80);hump(rnd(500,700),-(60+k*60));flat(160)}
    else if(t==='boost'){flat(120);boosts.push(X());flat(260)}
    else if(t==='tnt'){flat(220);tnts.push({x:X(),boom:0});flat(240)}}
  flat(700);const FIN=T.length*ST-500;
  let simT=0;
  const platY=p=>p.base+20+p.amp*Math.sin(simT*2*Math.PI/p.per+p.ph);
  const gr=Xx=>{const i=Xx/ST,i0=Math.floor(i);let g;if(i0<0)g=T[0];else if(i0>=T.length-1)g=T[T.length-1];else{const a=T[i0],b=T[i0+1];g=(a!==a||b!==b)?1e6:a+(b-a)*(i-i0)}
    if(g>1e5)for(const p of plats)if(Xx>=p.x0&&Xx<=p.x1)return platY(p);return g};
  const pick=[];for(let Xx=600;Xx<FIN;Xx+=rnd(150,240)){const g=gr(Xx);if(g<1e5&&!plats.some(p=>Xx>=p.x0-20&&Xx<=p.x1+20))pick.push({x:Xx,y:g-45,k:'🪙'})}
  let lives=[3,3,2][D];const R=19,LEN=70;let w1,w2,coins=0,cp=120,camX=0,camY=0,acc=0,boom=0,shake=0,airRot=0,lastAng=0,wasAir=false,toast='',toastT=0,au=null;const parts=[];
  function place(Xx){let s=Xx;while(gr(s)>1e5||gr(s+LEN)>1e5)s+=ST;w1={x:s,y:gr(s)-R-3};w2={x:s+LEN,y:gr(s+LEN)-R-3};[w1,w2].forEach(w=>{w.ox=w.x;w.oy=w.y});airRot=0;wasAir=false;
    /* الجسور التي انهارت بعد نقطة البداية ترجع */
    bridges.forEach(b=>{if(b.i0*ST>Xx-50&&b.fallen){for(let i=b.i0;i<b.i1;i++)T[i]=b.save[i-b.i0];b.fallen=false;b.t=-1}});tnts.forEach(t=>{if(t.x>Xx)t.boom=0})}
  place(120);camY=w1.y-H*.58;
  const res=()=>({got:Math.min(100,Math.floor(((w1.x+w2.x)/2-120)/(FIN-120)*100)),total:100,label:'نسبة الطريق %'});
  const A=arena(root,c,{W,H,hud:`<span class="pill">🏁 <b class="pr">0</b>%</span><span class="pill lv2">${'❤️'.repeat(lives)}</span><span class="pill">🪙 <b class="co">0</b></span>`,
    pads:[{k:'ArrowLeft',l:'🛑',side:'l',big:1,a:'فرامل'},{k:'ArrowRight',l:'⛽',side:'r',big:1,a:'بنزين'}]});
  const puff=(px,py,col,n,sp,life=.6,sz=6,up=0)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,s=sp*(.3+Math.random()*.7);parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,t:life,l:life,col,sz:sz*(.6+Math.random()*.8)})}};
  const say=(t2)=>{toast=t2;toastT=1.3};
  function collide(w){const g=gr(w.x);if(w.y+R<=g)return false;const pen=w.y+R-g;if(pen>38){w.x=w.ox;return false}
    const a4=gr(w.x-4),b4=gr(w.x+4),s=a4<1e5&&b4<1e5?(b4-a4)/8:a4<1e5?(g-a4)/4:b4<1e5?(b4-g)/4:0,n=Math.hypot(1,s),tx=1/n,ty=s/n;w.y=g-R;const vx=w.x-w.ox,vy=w.y-w.oy,vt=vx*tx+vy*ty;w.ox=w.x-tx*vt;w.oy=w.y-ty*vt;w.t=[tx,ty,vt];return true}
  function step(h,thr){simT+=h;for(const w of[w1,w2]){const vx=(w.x-w.ox)*.9995,vy=(w.y-w.oy)*.9995;w.ox=w.x;w.oy=w.y;w.x+=vx;w.y+=vy+GR*h*h;w.on=false}
    for(let it=0;it<3;it++){const dx=w2.x-w1.x,dy=w2.y-w1.y,d=Math.hypot(dx,dy)||1,kk=(d-LEN)/d/2;w1.x+=dx*kk;w1.y+=dy*kk;w2.x-=dx*kk;w2.y-=dy*kk;if(collide(w1))w1.on=true;if(collide(w2))w2.on=true}
    for(const w of[w1,w2])if(w.on){const[tx,ty,vt]=w.t;if(thr&&(thr>0?vt<VM*h:vt>-VM*.5*h)){const a=(thr>0?1450:-1100)*h*h;w.x+=tx*a;w.y+=ty*a}else if(!thr){w.ox+=(w.x-w.ox)*.006;w.oy+=(w.y-w.oy)*.006}}
    if(!w1.on&&!w2.on){const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,a0=Math.atan2(w2.y-w1.y,w2.x-w1.x),an=thr?-thr*1.9*h:-Math.sign(a0)*Math.min(Math.abs(a0),1.6*h),cs=Math.cos(an),sn=Math.sin(an);
      for(const w of[w1,w2])for(const[p,q]of[['x','y'],['ox','oy']]){const rx=w[p]-mx,ry=w[q]-my;w[p]=mx+rx*cs-ry*sn;w[q]=my+rx*sn+ry*cs}}
    /* النوابض وأسهم التسريع */
    for(const sp of springs)if(sp.t<=0)for(const w of[w1,w2])if(w.on&&Math.abs(w.x-sp.x)<26){sp.t=.6;[w1,w2].forEach(q=>{q.oy=q.y+8;q.ox=q.x-2});beep(300,.12,'triangle',.09);setTimeout(()=>beep(700,.12,'triangle',.07),70);say('🚀 قفزة!');break}
    for(const bx of boosts)for(const w of[w1,w2])if(w.on&&w.x>bx-30&&w.x<bx+60){const vx=w.x-w.ox;if(vx<VM*1.5*h){w.ox-=.09;}}
  }
  function crash(why){boom=1;shake=.6;sfx.bad();puff((w1.x+w2.x)/2,(w1.y+w2.y)/2-20,'#f97316',24,300,.7,9);lives--;A.set('.lv2',lives?'❤️'.repeat(lives):'💔');if(!lives){au?.stop();return A.lose(why,res())}c.after(()=>{place(cp);boom=0},1000)}
  /* الخلفية: جبال وغيوم وأشجار بطبقات تتحرك بسرعات مختلفة */
  const seed=[...Array(40)].map(()=>Math.random());
  function bg(x){const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#38bdf8');sky.addColorStop(.7,'#bae6fd');sky.addColorStop(1,'#e0f2fe');x.fillStyle=sky;x.fillRect(0,0,W,H);
    x.fillStyle='#fff7c2';x.beginPath();x.arc(W*.82,H*.2,40,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<5;i++){const cx=((seed[i]*1400-camX*.08)%1400+1400)%1400-200,cy=60+seed[i+5]*120,r=22+seed[i+10]*18;x.beginPath();x.arc(cx,cy,r,0,7);x.arc(cx+r,cy-r*.4,r*1.2,0,7);x.arc(cx+r*2.2,cy,r,0,7);x.rect(cx,cy,r*2.2,r);x.fill()}
    for(const[L,col,sp,hh]of[[0,'#94a3b8',.12,200],[1,'#7fb069',.3,120]]){x.fillStyle=col;x.beginPath();x.moveTo(0,H);const off=camX*sp;for(let px=0;px<=W;px+=20){const v=(px+off)*.004+L*3;x.lineTo(px,H*.72-hh*(.5+.3*Math.sin(v)+.2*Math.sin(v*2.3+L)))}x.lineTo(W,H);x.fill()}}
  function truck(x,mx,my,an){x.save();x.translate(mx,my);x.rotate(an);
    /* ممتصات الصدمات */
    x.strokeStyle='#475569';x.lineWidth=6;x.beginPath();x.moveTo(-LEN/2,0);x.lineTo(-LEN/2+6,-24);x.moveTo(LEN/2,0);x.lineTo(LEN/2-6,-24);x.stroke();
    const bd=x.createLinearGradient(0,-48,0,-14);bd.addColorStop(0,'#fb923c');bd.addColorStop(1,'#c2410c');x.fillStyle=bd;x.beginPath();x.roundRect(-52,-38,104,24,8);x.fill();
    x.fillStyle='#ea580c';x.beginPath();x.moveTo(-8,-38);x.lineTo(-2,-60);x.lineTo(30,-60);x.lineTo(40,-38);x.fill();x.fillStyle='#bae6fd';x.beginPath();x.moveTo(-1,-40);x.lineTo(3,-56);x.lineTo(27,-56);x.lineTo(35,-40);x.fill();
    emo(x,boom?'😵':'😃',17,-46,20);x.fillStyle='#fde047';x.fillRect(46,-34,6,7);x.fillStyle='#111827';x.fillRect(-56,-24,8,8);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-46,-35,60,4);x.restore()}
  function wheel(x,w){x.save();x.translate(w.x,w.y);x.rotate(w.x/R);x.fillStyle='#111827';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.strokeStyle='#374151';x.lineWidth=3;for(let i=0;i<10;i++){const a=i*Math.PI/5;x.beginPath();x.moveTo(Math.cos(a)*(R-4),Math.sin(a)*(R-4));x.lineTo(Math.cos(a)*R,Math.sin(a)*R);x.stroke()}
    x.fillStyle='#9ca3af';x.beginPath();x.arc(0,0,R*.5,0,7);x.fill();x.fillStyle='#e5e7eb';x.beginPath();x.arc(0,0,R*.22,0,7);x.fill();x.restore()}
  let started=false;
  A.loop(dt=>{const x=A.x;if(!au&&started)au=dmAudio();
    let thr=(A.k('ArrowRight','KeyD','ArrowUp','KeyW')?1:0)-(A.k('ArrowLeft','KeyA','ArrowDown','KeyS')?1:0);if(A.ptr.down)thr=A.ptr.x>W/2?1:-1;if(thr)started=true;
    shake=Math.max(0,shake-dt*1.5);toastT=Math.max(0,toastT-dt);springs.forEach(s=>s.t=Math.max(0,s.t-dt));
    parts.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt});for(let i=parts.length-1;i>=0;i--)if(parts[i].t<=0)parts.splice(i,1);
    const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,an=Math.atan2(w2.y-w1.y,w2.x-w1.x);
    if(!boom){acc+=dt;while(acc>=1/120){step(1/120,thr);acc-=1/120}
      const dx=(w2.x-w1.x)/LEN,dy=(w2.y-w1.y)/LEN,hx=mx+dy*44,hy=my-dx*44;
      if(gr(hx)<hy+4&&gr(hx)<1e5)crash('انقلبت الشاحنة!');else if(my>1400)crash('سقطت في الحفرة!');
      /* الشقلبة: نجمع دوران الشاحنة في الهواء */
      const air=!w1.on&&!w2.on;if(air){airRot+=angDiff(lastAng,an);wasAir=true}else if(wasAir){if(Math.abs(airRot)>5.3&&!boom){const n=Math.round(Math.abs(airRot)/6.28)||1;coins+=5*n;A.set('.co',coins);sfx.good();say(`🤸 شقلبة! +${5*n}`)}airRot=0;wasAir=false}lastAng=an;
      if(thr>0&&(w1.on||w2.on)&&Math.random()<.5)puff(w1.x-10,w1.y+R-4,'rgba(161,98,7,.6)',1,60,.5,6,60);
      /* الجسور: تبدأ بالانهيار بعد ما تلمسها الشاحنة */
      for(const b of bridges){if(!b.fallen&&b.t<0&&[w1,w2].some(w=>w.x>=b.i0*ST&&w.x<=b.i1*ST&&w.on))b.t=[1.1,.8,.55][D];if(b.t>0){b.t-=dt;if(b.t<=0){b.fallen=true;for(let i=b.i0;i<b.i1;i++){if(i%4===0)puff(i*ST,b.y,'#92400e',2,80,1,8);T[i]=NaN}beep(140,.2,'sawtooth',.06)}}}
      /* البراميل المتفجرة: تقذف الشاحنة في الهواء */
      for(const t of tnts)if(!t.boom&&Math.hypot(t.x-mx,gr(t.x)-20-my)<52){t.boom=1;shake=.7;puff(t.x,gr(t.x)-20,'#f97316',30,380,.7,10);puff(t.x,gr(t.x)-20,'#facc15',20,250,.5,7);beep(90,.3,'sawtooth',.12);[w1,w2].forEach(q=>{q.oy=q.y+11;q.ox=q.x+1.5});say('💥 بووم!')}
      {const cd=Math.floor(mx/500)*500;if(cd>cp&&gr(cd)<1e5&&!bridges.some(b=>cd>=b.i0*ST-60&&cd<=b.i1*ST+20)&&!plats.some(p=>p.x0>cd-50&&p.x0<cd+520)&&!gapS.some(g=>g>cd&&g<cd+520))cp=cd}
      for(const p of pick)if(!p.got&&Math.hypot(p.x-mx,p.y-my)<45){p.got=1;coins++;A.set('.co',coins);beep(1200,.05,'triangle',.08);puff(p.x,p.y,'#facc15',6,120,.4,4)}
      A.set('.pr',res().got);if(mx>=FIN){au?.stop();return A.win(coins*5+lives*30+100,`وصلت لخط النهاية! 🏁 وجمعت ${coins} عملة`,{got:100,total:100,perfect:true,label:'نسبة الطريق %'})}
      camX+=(mx-W*.32-camX)*Math.min(1,dt*8);camY+=(my-H*.58-camY)*Math.min(1,dt*4)}
    au?.set(sound.on&&!document.hidden&&!boom,Math.min(1,Math.abs(w1.x-w1.ox)/(VM/120))*.8+(thr?.2:0));
    bg(x);x.save();if(shake>0)x.translate((Math.random()-.5)*18*shake,(Math.random()-.5)*18*shake);x.translate(-camX,-camY);
    const i0=Math.max(0,Math.floor(camX/ST)-1),i1=Math.min(T.length-1,Math.ceil((camX+W)/ST)+1),bot=camY+H+40;
    let run=camX<0?[[camX-20,T[0]]]:[];const flush=()=>{if(run.length>1){x.beginPath();x.moveTo(run[0][0],bot);run.forEach(([a,b])=>x.lineTo(a,b));x.lineTo(run[run.length-1][0],bot);x.closePath();
      const dg=x.createLinearGradient(0,camY+H*.4,0,bot);dg.addColorStop(0,'#a16207');dg.addColorStop(1,'#713f12');x.fillStyle=dg;x.fill();
      x.beginPath();run.forEach(([a,b],j)=>j?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle='#16a34a';x.lineWidth=16;x.lineJoin='round';x.stroke();x.strokeStyle='#4ade80';x.lineWidth=5;x.stroke()}run=[]};
    const inBridge=i=>bridges.some(b=>!b.fallen&&i>=b.i0&&i<b.i1);
    /* الحفر: وادي عميق داكن تحت الفراغات والجسور */
    let pit=null;const pitDraw=(a,b,py)=>{const pg=x.createLinearGradient(0,py,0,py+260);pg.addColorStop(0,'#5b3a17');pg.addColorStop(1,'#140c05');x.fillStyle=pg;x.fillRect((a-1)*ST,py+6,(b-a+1)*ST,bot-py);x.fillStyle='rgba(0,0,0,.25)';x.fillRect((a-1)*ST,py+6,8,bot-py);x.fillRect(b*ST-8,py+6,8,bot-py)};
    for(let i=i0;i<=i1;i++){const v=T[i];if(v===v&&!inBridge(i)){if(pit){pitDraw(pit[0],i,pit[1]);pit=null}run.push([i*ST,v])}else{if(!pit){let j=i-1;while(j>0&&!(T[j]===T[j]&&!inBridge(j)))j--;pit=[i,T[j]]}flush()}}flush();if(pit)pitDraw(pit[0],i1+1,pit[1]);
    /* الجسور الخشبية */
    for(const b of bridges)if(!b.fallen&&b.i1*ST>camX-50&&b.i0*ST<camX+W+50){const shk=b.t>0?(Math.random()-.5)*4:0;for(let i=b.i0;i<b.i1;i+=3){x.fillStyle=(i/3|0)%2?'#b45309':'#92400e';x.fillRect(i*ST+shk,T[i]-2,ST*3-2,14)}x.strokeStyle='#78350f';x.lineWidth=3;x.beginPath();x.moveTo(b.i0*ST,b.y-30);x.lineTo(b.i1*ST,b.y-30);x.stroke()}
    /* المصاعد */
    for(const p of plats)if(p.x1>camX-50&&p.x0<camX+W+50){const py=platY(p);x.fillStyle='#64748b';x.fillRect(p.x0+10,py,8,700);x.fillRect(p.x1-18,py,8,700);x.fillStyle='#facc15';x.beginPath();x.roundRect(p.x0,py-4,p.x1-p.x0,16,4);x.fill();x.fillStyle='#111827';for(let q=p.x0+6;q<p.x1-10;q+=24){x.beginPath();x.moveTo(q,py-4);x.lineTo(q+12,py-4);x.lineTo(q+4,py+12);x.lineTo(q-8,py+12);x.fill()}}
    /* النوابض وأسهم التسريع والبراميل */
    for(const sp of springs){const g=gr(sp.x),cm=sp.t>.3?14:0;x.fillStyle='#ef4444';x.beginPath();x.roundRect(sp.x-26,g-26+cm,52,10,4);x.fill();x.strokeStyle='#e5e7eb';x.lineWidth=4;x.beginPath();for(let q=0;q<5;q++){x.lineTo(sp.x+(q%2?-14:14),g-16+cm*(1-q/5)+q*(16-cm)/5)}x.stroke();x.fillStyle='#475569';x.fillRect(sp.x-28,g-6,56,6)}
    for(const bx of boosts){const g=gr(bx+15);if(g>1e5)continue;const gl=.6+.4*Math.sin(A.t*10);for(let q=0;q<3;q++){x.fillStyle=`rgba(34,211,238,${gl})`;x.beginPath();x.moveTo(bx+q*22,g-14);x.lineTo(bx+q*22+14,g-7);x.lineTo(bx+q*22,g);x.lineTo(bx+q*22+6,g-7);x.fill()}}
    for(const t of tnts)if(!t.boom){const g=gr(t.x);x.fillStyle='#dc2626';x.beginPath();x.roundRect(t.x-16,g-44,32,44,6);x.fill();x.fillStyle='#7f1d1d';x.fillRect(t.x-16,g-36,32,4);x.fillRect(t.x-16,g-12,32,4);x.fillStyle='#fff';x.font='900 11px system-ui';x.textAlign='center';x.fillText('TNT',t.x,g-20);if(Math.sin(A.t*12)>0)emo(x,'✨',t.x,g-52,16)}
    for(let q=0;q<8;q++){x.fillStyle=q%2?'#111':'#fff';x.fillRect(FIN,gr(FIN)-150+q*16,14,16)}emo(x,'🏁',FIN+30,gr(FIN)-160,50);
    pick.forEach(p=>{if(!p.got&&p.x>camX-40&&p.x<camX+W+40)emo(x,'🪙',p.x,p.y+Math.sin(A.t*4+p.x)*3,30)});
    parts.forEach(p=>{x.globalAlpha=Math.max(0,p.t/p.l);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.sz,0,7);x.fill()});x.globalAlpha=1;
    const mx2=(w1.x+w2.x)/2,my2=(w1.y+w2.y)/2;truck(x,mx2,my2,Math.atan2(w2.y-w1.y,w2.x-w1.x));wheel(x,w1);wheel(x,w2);if(boom)emo(x,'💥',mx2,my2-20,90);x.restore();
    if(toastT>0){x.globalAlpha=Math.min(1,toastT*2);txt(x,toast,W/2,H*.3,46,'#7c3aed');x.globalAlpha=1}
    hintTxt(A,x,isTouch()?'⛽ للتقدّم · 🛑 للرجوع، وفي الهواء لتعديل الشاحنة':'➡️ للتقدّم · ⬅️ للرجوع، وفي الهواء لتعديل الشاحنة · جرّب الشقلبة 🤸')});
};
G.drive=mode=>mode==='hill'?DRIVE_CLASSIC(mode):DRIVE_MAD;
