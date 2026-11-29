/* لعبة: G.drive (ملف مستقل). أي دالة أو بيانات هنا خاصة بهذه اللعبة فقط. */
/* 3+5) القيادة الجانبية: القيادة المجنونة (Drive Mad) وتسلق التلال (Hill Climb Racing)، لكل لعبة محركها الخاص */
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
  function place(Xx){let s=Xx;while(gr(s)>1e5||gr(s+LEN)>1e5)s+=ST;w1={x:s,y:gr(s)-R-3};w2={x:s+LEN,y:gr(s+LEN)-R-3};[w1,w2].forEach(w=>{w.ox=w.px=w.x;w.oy=w.py=w.y});airRot=0;wasAir=false;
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
  function step(h,thr){for(const w of[w1,w2]){w.px=w.x;w.py=w.y}simT+=h;for(const w of[w1,w2]){const vx=(w.x-w.ox)*.9995,vy=(w.y-w.oy)*.9995;w.ox=w.x;w.oy=w.y;w.x+=vx;w.y+=vy+GR*h*h;w.on=false}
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
    let mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,an=Math.atan2(w2.y-w1.y,w2.x-w1.x);
    /* موضع العرض: بين آخر خطوتين فيزيائيتين (حركة ناعمة مهما اختلف معدل الإطارات) */
    const IP=()=>{const al=Math.min(1,acc*120),f=w=>({x:(w.px??w.x)+(w.x-(w.px??w.x))*al,y:(w.py??w.y)+(w.y-(w.py??w.y))*al});return[f(w1),f(w2)]};
    if(!boom){acc+=dt;while(acc>=1/120){step(1/120,thr);acc-=1/120}mx=(w1.x+w2.x)/2;my=(w1.y+w2.y)/2;an=Math.atan2(w2.y-w1.y,w2.x-w1.x);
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
      {const[c1,c2]=IP(),cmx=(c1.x+c2.x)/2,cmy=(c1.y+c2.y)/2;camX+=(cmx-W*.32-camX)*Math.min(1,dt*8);camY+=(cmy-H*.58-camY)*Math.min(1,dt*4)}}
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
    const[J1,J2]=IP(),mx2=(J1.x+J2.x)/2,my2=(J1.y+J2.y)/2;truck(x,mx2,my2,Math.atan2(J2.y-J1.y,J2.x-J1.x));wheel(x,J1);wheel(x,J2);if(boom)emo(x,'💥',mx2,my2-20,90);x.restore();
    if(toastT>0){x.globalAlpha=Math.min(1,toastT*2);txt(x,toast,W/2,H*.3,46,'#7c3aed');x.globalAlpha=1}
    hintTxt(A,x,isTouch()?'⛽ للتقدّم · 🛑 للرجوع، وفي الهواء لتعديل الشاحنة':'➡️ للتقدّم · ⬅️ للرجوع، وفي الهواء لتعديل الشاحنة · جرّب الشقلبة 🤸')});
};


/* ===== تسلّق التلال (مستوحاة من Hill Climb Racing من Fingersoft): نسخة مطوّرة =====
   - 5 عوالم تتبدّل مع المراحل: الريف، الصحراء، الثلج (زلق)، القمر (جاذبية خفيفة)، البركان.
   - هدف كل مرحلة: الوصول لمسافة معيّنة بالأمتار قبل أن ينفد البنزين، مع لوحات كل 100 م.
   - كراج دائم: العملات تُحفظ بين الجولات وتشتري بها ترقيات (المحرك، الإطارات، الخزان، التوازن) وسيارات جديدة.
   - مكافآت: وقت في الهواء، شقلبات، وعملات بقيم 1 و5 و10.
   - انتبه لرأس السائق: إذا لمس الأرض تنتهي المحاولة. */
const HC_ENVS=[
  {n:'الريف',e:'🌳',sky:['#4cb6f5','#d6f0ff'],far:'#8fb3d9',mid:'#6fbf5a',dirt:['#8b5a2b','#5c3a1a'],top:'#3fa34d',top2:'#7ed957',grav:1,grip:1,deco:['🌳','🌲','🏡','🌻','🐄']},
  {n:'الصحراء',e:'🏜️',sky:['#f6b45b','#fde9c4'],far:'#e2a76a',mid:'#e7c27d',dirt:['#c98f45','#8a5a26'],top:'#e8b960',top2:'#f6d58e',grav:1,grip:.92,deco:['🌵','🌵','🐪','🪨','🌴']},
  {n:'الثلج',e:'❄️',sky:['#8ccdf2','#f1f9ff'],far:'#b9cde3',mid:'#dbe8f5',dirt:['#8aa1b8','#5b6f85'],top:'#f8fbff',top2:'#ffffff',grav:1,grip:.62,deco:['⛄','🌲','🌲','🏔️','🦌']},
  {n:'القمر',e:'🌙',sky:['#0b1026','#2a2f5a'],far:'#3b3f63',mid:'#5a5e7d',dirt:['#7c7f96','#4a4d63'],top:'#b8bbcc',top2:'#d7d9e4',grav:.42,grip:.85,deco:['🛸','🪐','👽','🚩','🛰️'],stars:1},
  {n:'البركان',e:'🌋',sky:['#3b0d0d','#a33b1b'],far:'#5a1a12',mid:'#7a2a18',dirt:['#3f2a24','#1f1411'],top:'#f97316',top2:'#fdba74',grav:1,grip:.95,deco:['🌋','🔥','🪨','🌵','🔥'],lava:1}];
const HC_VEH=[
  {id:'jeep',n:'الجيب',price:0,col:'#ef4444',R:18,LEN:70,VM:470,acc:1400,head:46},
  {id:'monster',n:'الشاحنة الوحش',price:350,col:'#2563eb',R:27,LEN:84,VM:430,acc:1550,head:58},
  {id:'racer',n:'سيارة السباق',price:700,col:'#facc15',R:16,LEN:78,VM:620,acc:1500,head:38}];
const HC_UP=[['engine','المحرك','🔧'],['tires','الإطارات','🛞'],['fuel','خزان الوقود','⛽'],['balance','التوازن','🤸']];
const hcCost=(lv)=>Math.round(40*Math.pow(lv+1,1.55));
function hcAudio(){if(!sound.on)return null;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume?.()}catch(e){return null}
  const A=actx,out=A.createGain();out.gain.value=0;out.connect(A.destination);const o=A.createOscillator(),o2=A.createOscillator(),lp=A.createBiquadFilter(),g=A.createGain(),g2=A.createGain();
  o.type='sawtooth';o2.type='square';lp.type='lowpass';g.gain.value=.045;g2.gain.value=.35;o.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(out);o.start();o2.start();let st=false;
  return{set(on,rpm){if(st)return;out.gain.setTargetAtTime(on?1:0,A.currentTime,.1);const f=40+rpm*95;o.frequency.setTargetAtTime(f,A.currentTime,.05);o2.frequency.setTargetAtTime(f/2,A.currentTime,.05);lp.frequency.setTargetAtTime(350+rpm*1300,A.currentTime,.05)},
    stop(){if(st)return;st=true;out.gain.setTargetAtTime(0,A.currentTime,.05);setTimeout(()=>{try{o.stop();o2.stop();out.disconnect()}catch(e){}},400)}}}
const HILL_CLIMB=(root,c)=>{
  const D=c.run.diff,S=c.run.stage,k=(D*10+S-1)/29,ENV=HC_ENVS[(S-1)%HC_ENVS.length],W=1000,H=560,ST=10,PXM=20;
  const target=Math.round((250+k*950)/10)*10,len=(target+160)*PXM;
  /* الكراج المحفوظ */
  let wallet=store.get('hc:coins',0),ups=store.get('hc:up',{engine:0,tires:0,fuel:0,balance:0}),owned=store.get('hc:own',['jeep']),vid=store.get('hc:veh','jeep');if(!owned.includes(vid))vid='jeep';
  let V=HC_VEH.find(v=>v.id===vid);
  /* الأرض */
  const T=[];let y=380;const push=v=>T.push(v);const flat=n=>{for(let i=0;i<n;i+=ST)push(y)};
  const amp=70+k*170+(ENV.grav<1?60:0);flat(400);
  while(T.length*ST<len){const n=rnd(420,900),hh=rnd(amp*.35,amp)*(Math.random()<.65?1:-.8),y0=y,dh=clamp(rnd(-amp,amp)*.8,170-y,470-y),bumpy=Math.random()<.25+k*.3;
    for(let i=0;i<n;i+=ST){let v=y0+dh*i/n-hh*(1-Math.cos(2*Math.PI*i/n))/2;if(bumpy)v+=Math.sin(i/37)*(6+k*10);push(v)}y=y0+dh}
  flat(600);const FIN=target*PXM+200;
  const GR=900*ENV.grav,grip=ENV.grip*(.8+ups.tires*.06),VM=V.VM*(1+ups.engine*.08),ACC=V.acc*(1+ups.engine*.09),R=V.R,LEN=V.LEN,fuelRate=(5.2+k*2.4)*(1-ups.fuel*.11),airCtl=1+ups.balance*.18;
  const gr=X=>{const i=X/ST,i0=Math.floor(i);if(i0<0)return T[0];if(i0>=T.length-1)return T[T.length-1];return T[i0]+(T[i0+1]-T[i0])*(i-i0)};
  /* العملات (5 و25 و100) والبنزين */
  const pick=[];for(let X=500;X<FIN;X+=rnd(380,700)){const n=rnd(3,6),val=Math.random()<.1+k*.08?10:Math.random()<.35?5:1;for(let q=0;q<n;q++){const xx=X+q*34;pick.push({x:xx,y:gr(xx)-48,k:'c',v:val})}}
  const canGap=(150+k*110)*PXM*(1+ups.fuel*.05);for(let X=canGap;X<FIN;X+=canGap*(.85+Math.random()*.3))pick.push({x:X,y:gr(X)-52,k:'f'});
  const deco=[];for(let X=300;X<FIN+800;X+=rnd(220,520))deco.push({x:X,e:ENV.deco[rnd(0,ENV.deco.length-1)],s:rnd(34,60)});
  let lives=[3,2,2][D];const L0=lives;let w1,w2,fuel=100,coins=0,cp=120,camX=0,camY=0,acc=0,boom=0,still=0,shake=0,airT=0,airRot=0,lastAng=0,wasAir=false,toast='',toastT=0,started=false,au=null,best=0;const parts=[];
  function place(X){let s=X;w1={x:s,y:gr(s)-R-3};w2={x:s+LEN,y:gr(s+LEN)-R-3};[w1,w2].forEach(w=>{w.ox=w.px=w.x;w.oy=w.py=w.y});airT=0;airRot=0;wasAir=false;still=0}
  place(120);camY=w1.y-H*.6;
  const meters=()=>Math.max(0,Math.floor(((w1.x+w2.x)/2-120)/PXM));
  const res=()=>({got:Math.min(target,best),total:target,label:'المسافة (م)'});
  const A=arena(root,c,{W,H,hud:`<span class="pill">📏 <b class="pr">0</b> / ${target} م</span><span class="pill lv2">${'❤️'.repeat(lives)}</span><span class="pill">🪙 <b class="co">0</b></span>`,
    pads:[{k:'ArrowLeft',l:'🛑',side:'l',big:1,a:'فرامل'},{k:'ArrowRight',l:'⛽',side:'r',big:1,a:'بنزين'}]});
  const say=t=>{toast=t;toastT=1.4};
  const puff=(px,py,col,n,sp,life=.6,sz=6,up=0)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,s=sp*(.3+Math.random()*.7);parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,t:life,l:life,col,sz:sz*(.6+Math.random()*.8)})}};
  function addCoins(n){coins+=n;A.set('.co',coins)}
  /* ===== الكراج: يظهر قبل كل جولة (إلا في التدريب) ===== */
  const gar=h(`<div class="overlay hc-gar" style="z-index:7"><div class="ov-card" style="max-width:min(96%,640px);padding:16px 18px;max-height:96%;overflow:auto"></div></div>`);
  function renderGar(){const box=gar.firstElementChild;
    box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">🏁 الكراج</h2><div style="font-weight:900;font-size:1.25em;background:#fef3c7;color:#92400e;border-radius:14px;padding:4px 12px">🪙 ${wallet}</div></div>
      <p style="margin:6px 0 10px;font-weight:800">${ENV.e} عالم ${ENV.n} · الهدف <b>${target} م</b>${ENV.grav<1?' · جاذبية خفيفة 🌙':''}${ENV.grip<.8?' · الأرض زلقة ❄️':''}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">${HC_VEH.map(v=>{const own=owned.includes(v.id),sel=v.id===vid;return `<button class="hc-v" data-v="${v.id}" style="border:3px solid ${sel?'#22c55e':'#e5e7eb'};border-radius:14px;background:${sel?'#dcfce7':'#fff'};padding:6px;cursor:pointer;font-weight:800;color:#1d2350">
        <div style="height:30px;display:grid;place-items:center"><span style="display:inline-block;width:46px;height:16px;border-radius:6px;background:${v.col};box-shadow:-14px 12px 0 -4px #111,14px 12px 0 -4px #111"></span></div>${v.n}<div style="font-size:.8em;color:${own?'#16a34a':'#b45309'}">${sel?'✓ مختارة':own?'اختر':'🪙 '+v.price}</div></button>`}).join('')}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${HC_UP.map(([id,n,e])=>{const lv=ups[id],mx=lv>=5,cost=hcCost(lv),can=!mx&&wallet>=cost;return `<div style="border:2px solid #e5e7eb;border-radius:14px;padding:8px;text-align:center;color:#1d2350"><div style="font-weight:900">${e} ${n}</div>
        <div style="display:flex;gap:3px;justify-content:center;margin:5px 0">${[0,1,2,3,4].map(i=>`<i style="width:18px;height:8px;border-radius:4px;background:${i<lv?'#22c55e':'#e5e7eb'}"></i>`).join('')}</div>
        <button class="hc-u" data-u="${id}" ${can?'':'disabled'} style="border:0;border-radius:10px;padding:5px 10px;font-weight:900;cursor:${can?'pointer':'default'};background:${mx?'#e5e7eb':can?'#f59e0b':'#fde68a'};color:#1d2350;opacity:${can||mx?1:.6}">${mx?'الأعلى ✓':'ترقية 🪙 '+cost}</button></div>`}).join('')}</div>
      <div class="ov-btns" style="margin-top:12px"><button class="play-btn hc-go">▶ انطلق</button></div><div style="font-size:.8em;color:#64748b;margin-top:4px">العملات التي تجمعها تبقى معك لترقية سيارتك 🚗</div>`;
    box.querySelectorAll('.hc-v').forEach(b=>b.onclick=()=>{const v=HC_VEH.find(q=>q.id===b.dataset.v);if(!owned.includes(v.id)){if(wallet<v.price){sfx.bad();return}wallet-=v.price;owned.push(v.id);store.set('hc:own',owned);store.set('hc:coins',wallet);sfx.win()}else sfx.pop();vid=v.id;store.set('hc:veh',vid);rebuild()});
    box.querySelectorAll('.hc-u').forEach(b=>b.onclick=()=>{const id=b.dataset.u,cost=hcCost(ups[id]);if(ups[id]>=5||wallet<cost)return;wallet-=cost;ups[id]++;store.set('hc:up',ups);store.set('hc:coins',wallet);sfx.good();rebuild()});
    box.querySelector('.hc-go').onclick=go}
  /* تغيير السيارة أو الترقية يعيد بناء الجولة بنفس المرحلة */
  function rebuild(){const run={...c.run};gar.remove();startGame(cur.g,run.diff,run.stage)}
  function go(){if(started)return;started=true;gar.remove();au=hcAudio();sfx.pop()}
  if(c.run.practice)started=true;else{renderGar();root.append(gar);c.on(window,'keydown',e=>{if(!started&&e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}})}
  function collide(w){const g=gr(w.x);if(w.y+R<=g)return false;const pen=w.y+R-g;if(pen>40){w.x=w.ox;return false}
    const a4=gr(w.x-4),b4=gr(w.x+4),s=(b4-a4)/8,n=Math.hypot(1,s),tx=1/n,ty=s/n;w.y=g-R;const vx=w.x-w.ox,vy=w.y-w.oy,vt=vx*tx+vy*ty;w.ox=w.x-tx*vt;w.oy=w.y-ty*vt;w.t=[tx,ty,vt];return true}
  function step(h,thr){for(const w of[w1,w2]){w.px=w.x;w.py=w.y}for(const w of[w1,w2]){const vx=(w.x-w.ox)*.9995,vy=(w.y-w.oy)*.9995;w.ox=w.x;w.oy=w.y;w.x+=vx;w.y+=vy+GR*h*h;w.on=false}
    for(let it=0;it<3;it++){const dx=w2.x-w1.x,dy=w2.y-w1.y,d=Math.hypot(dx,dy)||1,kk=(d-LEN)/d/2;w1.x+=dx*kk;w1.y+=dy*kk;w2.x-=dx*kk;w2.y-=dy*kk;if(collide(w1))w1.on=true;if(collide(w2))w2.on=true}
    const go2=thr&&fuel>0;
    for(const w of[w1,w2])if(w.on){const[tx,ty,vt]=w.t;if(go2&&(thr>0?vt<VM*h:vt>-VM*.55*h)){const a=(thr>0?ACC:-ACC*.8)*grip*h*h;w.x+=tx*a;w.y+=ty*a}else if(!go2){w.ox+=(w.x-w.ox)*(ENV.grip<.8?.002:.006);w.oy+=(w.y-w.oy)*(ENV.grip<.8?.002:.006)}}
    if(!w1.on&&!w2.on){const mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,a0=Math.atan2(w2.y-w1.y,w2.x-w1.x),an=(go2?-thr*1.7*airCtl*h:0)+(!thr?-Math.sign(a0)*Math.min(Math.abs(a0),1.2*airCtl*h):0),cs=Math.cos(an),sn=Math.sin(an);
      for(const w of[w1,w2])for(const[p,q]of[['x','y'],['ox','oy']]){const rx=w[p]-mx,ry=w[q]-my;w[p]=mx+rx*cs-ry*sn;w[q]=my+rx*sn+ry*cs}}}
  function crash(why){boom=1;shake=.6;sfx.bad();puff((w1.x+w2.x)/2,(w1.y+w2.y)/2-20,'#f97316',22,280,.7,9);lives--;A.set('.lv2',lives?'❤️'.repeat(lives):'💔');
    if(!lives){end(false,why);return}c.after(()=>{place(cp);fuel=Math.max(fuel,60);boom=0},1100)}
  function end(win,why){au?.stop();wallet+=coins;store.set('hc:coins',wallet);const rec=store.get('hc:best:'+ENV.n,0);if(best>rec)store.set('hc:best:'+ENV.n,best);
    if(win)A.win(coins+lives*30+target/5,`وصلت ${target} م في عالم ${ENV.n}! 🏁 وجمعت 🪙 ${coins} (رصيدك ${wallet})`,{got:target,total:target,perfect:lives===L0,label:'المسافة (م)'});
    else A.lose(`${why} · قطعت ${best} م وجمعت 🪙 ${coins}`,res())}
  /* ===== الرسم ===== */
  const seed=[...Array(60)].map(()=>Math.random());
  function bg(x){const sk=x.createLinearGradient(0,0,0,H);sk.addColorStop(0,ENV.sky[0]);sk.addColorStop(1,ENV.sky[1]);x.fillStyle=sk;x.fillRect(0,0,W,H);
    if(ENV.stars){x.fillStyle='#fff';for(let i=0;i<60;i++){x.globalAlpha=.4+.6*Math.abs(Math.sin(A.t*2+i));x.fillRect((seed[i]*W*1.3-camX*.02)%W,seed[(i+7)%60]*H*.6,2,2)}x.globalAlpha=1;emo(x,'🌍',W*.8,H*.2,70)}
    else if(ENV.lava){x.fillStyle='rgba(255,140,60,.25)';x.beginPath();x.arc(W*.8,H*.22,60,0,7);x.fill()}
    else{x.fillStyle='#fff8c9';x.beginPath();x.arc(W*.82,H*.2,38,0,7);x.fill();x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<5;i++){const cx=((seed[i]*1500-camX*.06)%1500+1500)%1500-250,cy=50+seed[i+5]*110,r=20+seed[i+10]*18;x.beginPath();x.arc(cx,cy,r,0,7);x.arc(cx+r,cy-r*.4,r*1.2,0,7);x.arc(cx+r*2.2,cy,r,0,7);x.rect(cx,cy,r*2.2,r);x.fill()}}
    for(const[L,col,sp,hh]of[[0,ENV.far,.1,210],[1,ENV.mid,.28,120]]){x.fillStyle=col;x.beginPath();x.moveTo(0,H);const off=camX*sp;for(let px=0;px<=W;px+=16){const v=(px+off)*.0035+L*3;x.lineTo(px,H*.74-hh*(.5+.3*Math.sin(v)+.2*Math.sin(v*2.7+L)))}x.lineTo(W,H);x.fill()}
    if(ENV.lava){x.fillStyle='#f97316';x.globalAlpha=.6+.2*Math.sin(A.t*3);x.fillRect(0,H*.88,W,H*.12);x.globalAlpha=1}}
  function vehicle(x,mx,my,an){const col=V.col;x.save();x.translate(mx,my);x.rotate(an);const L2=LEN/2;
    x.strokeStyle='#64748b';x.lineWidth=5;x.beginPath();x.moveTo(-L2,0);x.lineTo(-L2+8,-R-6);x.moveTo(L2,0);x.lineTo(L2-8,-R-6);x.stroke();
    x.strokeStyle='#fbbf24';x.lineWidth=2;for(const sx of[-L2,L2]){x.beginPath();for(let q=0;q<5;q++)x.lineTo(sx+(sx<0?4:-4)+(q%2?3:-3),-4-q*(R)/5);x.stroke()}
    const bd=x.createLinearGradient(0,-R-30,0,-R);bd.addColorStop(0,drvShade(col,.35));bd.addColorStop(1,drvShade(col,-.25));x.fillStyle=bd;
    if(V.id==='racer'){x.beginPath();x.moveTo(-L2-16,-R-4);x.lineTo(-L2-12,-R-22);x.lineTo(-10,-R-26);x.lineTo(16,-R-34);x.lineTo(L2+18,-R-14);x.lineTo(L2+18,-R-4);x.closePath();x.fill();x.fillStyle='#111827';x.fillRect(-L2-18,-R-32,14,5)}
    else{x.beginPath();x.roundRect(-L2-14,-R-26,LEN+28,22,7);x.fill()}
    x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-L2-6,-R-22,LEN*.6,3);
    /* السائق ورأسه */
    const hx=-4,hy=-V.head-R+8;x.strokeStyle='#374151';x.lineWidth=3;x.beginPath();x.moveTo(-18,-R-26);x.lineTo(-14,hy-8);x.lineTo(14,hy-8);x.stroke();
    x.fillStyle='#1d4ed8';x.fillRect(hx-7,hy+8,14,-R-26-hy-8);x.fillStyle='#fcd9b6';x.beginPath();x.arc(hx,hy,11,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(hx,hy-3,11,Math.PI,0);x.fill();x.fillRect(hx,hy-5,13,3);
    x.fillStyle='#111827';x.beginPath();x.arc(hx+5,hy+1,1.8,0,7);x.fill();x.strokeStyle='#7c2d12';x.lineWidth=1.5;x.beginPath();x.arc(hx+4,hy+4,4,.2,Math.PI*.8);x.stroke();
    if(boom)emo(x,'😵',hx,hy,22);x.fillStyle='#fde047';x.fillRect(L2+10,-R-20,6,6);x.restore()}
  function wheel(x,w){x.save();x.translate(w.x,w.y);x.rotate(w.x/R);x.fillStyle='#111827';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.strokeStyle='#374151';x.lineWidth=3;for(let i=0;i<12;i++){const a=i*Math.PI/6;x.beginPath();x.moveTo(Math.cos(a)*(R-4),Math.sin(a)*(R-4));x.lineTo(Math.cos(a)*R,Math.sin(a)*R);x.stroke()}
    x.fillStyle='#cbd5e1';x.beginPath();x.arc(0,0,R*.5,0,7);x.fill();x.fillStyle='#64748b';for(let i=0;i<5;i++){const a=i*1.2566;x.beginPath();x.arc(Math.cos(a)*R*.3,Math.sin(a)*R*.3,2,0,7);x.fill()}x.restore()}
  function gauge(x,cx,cy,r,v,label,col){x.save();x.fillStyle='rgba(15,23,42,.78)';x.beginPath();x.arc(cx,cy,r+8,Math.PI,0);x.lineTo(cx+r+8,cy+8);x.lineTo(cx-r-8,cy+8);x.fill();
    for(let i=0;i<=10;i++){const a=Math.PI+i*Math.PI/10;x.strokeStyle=i<3&&col==='fuel'?'#ef4444':'#e2e8f0';x.lineWidth=2;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.78,cy+Math.sin(a)*r*.78);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.stroke()}
    const a=Math.PI+clamp(v,0,1)*Math.PI;x.strokeStyle='#f97316';x.lineWidth=4;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r*.85,cy+Math.sin(a)*r*.85);x.stroke();x.fillStyle='#f8fafc';x.beginPath();x.arc(cx,cy,5,0,7);x.fill();
    x.font='800 13px system-ui';x.textAlign='center';x.fillStyle='#f8fafc';x.fillText(label,cx,cy-r*.35);x.restore()}
  A.loop(dt=>{const x=A.x;
    let thr=(A.k('ArrowRight','KeyD','ArrowUp','KeyW')?1:0)-(A.k('ArrowLeft','KeyA','ArrowDown','KeyS')?1:0);if(A.ptr.down)thr=A.ptr.x>W/2?1:-1;if(!started)thr=0;
    shake=Math.max(0,shake-dt*1.5);toastT=Math.max(0,toastT-dt);parts.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt});for(let i=parts.length-1;i>=0;i--)if(parts[i].t<=0)parts.splice(i,1);
    let mx=(w1.x+w2.x)/2,my=(w1.y+w2.y)/2,an=Math.atan2(w2.y-w1.y,w2.x-w1.x);
    /* موضع العرض: بين آخر خطوتين فيزيائيتين (حركة ناعمة مهما اختلف معدل الإطارات) */
    const IP=()=>{const al=Math.min(1,acc*120),f=w=>({x:(w.px??w.x)+(w.x-(w.px??w.x))*al,y:(w.py??w.y)+(w.y-(w.py??w.y))*al});return[f(w1),f(w2)]};
    if(!boom&&started&&A.alive){acc+=dt;while(acc>=1/120){step(1/120,thr);acc-=1/120}mx=(w1.x+w2.x)/2;my=(w1.y+w2.y)/2;an=Math.atan2(w2.y-w1.y,w2.x-w1.x);
      const dx=(w2.x-w1.x)/LEN,dy=(w2.y-w1.y)/LEN,hx=mx+dy*(V.head+R),hy=my-dx*(V.head+R);
      if(gr(hx)<hy+6)return crash('ارتطم رأس السائق بالأرض!');
      const spd=Math.abs(w1.x-w1.ox)*120;if(spd>8||thr)fuel=Math.max(0,fuel-dt*fuelRate);
      if(fuel<=0){still=spd<6?still+dt:0;if(still>1.5){say('⛽ نفد البنزين!');return crash('نفد البنزين ⛽')}}
      const air=!w1.on&&!w2.on;if(air){airT+=dt;airRot+=angDiff(lastAng,an);wasAir=true}else if(wasAir){let b=0,msg=[];if(airT>1){const v=Math.floor(airT*2);b+=v;msg.push(`⏱️ طيران ${airT.toFixed(1)}ث +${v}`)}
        const fl=Math.floor(Math.abs(airRot)/5.6);if(fl>0){b+=fl*10;msg.push(`🤸 شقلبة${fl>1?' ×'+fl:''} +${fl*10}`)}if(b){addCoins(b);sfx.good();say(msg.join(' · '))}airT=0;airRot=0;wasAir=false}lastAng=an;
      if(thr>0&&(w1.on||w2.on)&&Math.random()<.45)puff(w1.x-8,w1.y+R-4,ENV.stars?'rgba(200,200,220,.6)':ENV.grip<.8?'rgba(255,255,255,.8)':'rgba(120,80,40,.55)',1,60,.5,6,60);
      const m=meters();if(m>best){if(Math.floor(m/100)>Math.floor(best/100)){const cd=Math.floor(m/100)*100;cp=cd*PXM+120;addCoins(5);beep(880,.1,'triangle',.07);say(`🚩 ${cd} م! +5`)}best=m}A.set('.pr',m);
      for(const p of pick)if(!p.got&&Math.hypot(p.x-mx,p.y-my)<48){p.got=1;if(p.k==='f'){fuel=100;sfx.good();say('⛽ تعبئة كاملة!');puff(p.x,p.y,'#ef4444',10,150,.5,5)}else{addCoins(p.v);beep(p.v>=10?1500:p.v>=5?1300:1150,.05,'triangle',.08);puff(p.x,p.y,'#facc15',5,120,.4,4)}}
      if(m>=target)return end(true);
      {const[c1,c2]=IP(),cmx=(c1.x+c2.x)/2,cmy=(c1.y+c2.y)/2;camX+=(cmx-W*.33-camX)*Math.min(1,dt*7);camY+=(cmy-H*.6-camY)*Math.min(1,dt*3.5)}}
    au?.set(sound.on&&!document.hidden&&!boom&&A.alive,Math.min(1,Math.abs(w1.x-w1.ox)*120/VM)*.75+(thr&&fuel>0?.25:0));
    bg(x);x.save();if(shake>0)x.translate((Math.random()-.5)*18*shake,(Math.random()-.5)*18*shake);x.translate(-camX,-camY);
    deco.forEach(d=>{if(d.x>camX-100&&d.x<camX+W+100){const D2=d.s*1.333;x.drawImage(drvSpr(d.e),d.x-D2/2,gr(d.x)-d.s*.42+6-D2/2,D2,D2)}});
    const i0=Math.max(0,Math.floor(camX/ST)-1),i1=Math.min(T.length-1,Math.ceil((camX+W)/ST)+1),bot=camY+H+40;
    x.beginPath();x.moveTo(i0*ST,bot);for(let i=i0;i<=i1;i++)x.lineTo(i*ST,T[i]);x.lineTo(i1*ST,bot);x.closePath();const dg=x.createLinearGradient(0,camY+H*.45,0,bot);dg.addColorStop(0,ENV.dirt[0]);dg.addColorStop(1,ENV.dirt[1]);x.fillStyle=dg;x.fill();
    x.fillStyle='rgba(0,0,0,.08)';for(let i=i0-(i0%6);i<=i1;i+=6){x.beginPath();x.arc(i*ST+((i*37)%23),T[i]+30+((i*13)%40),4+((i*7)%5),0,7);x.fill()}
    x.beginPath();for(let i=i0;i<=i1;i++)i===i0?x.moveTo(i*ST,T[i]):x.lineTo(i*ST,T[i]);x.strokeStyle=ENV.top;x.lineWidth=16;x.lineJoin='round';x.stroke();x.strokeStyle=ENV.top2;x.lineWidth=5;x.stroke();
    /* لوحات المسافة كل 100 م */
    for(let m=100;m<=target;m+=100){const X=m*PXM+120;if(X<camX-60||X>camX+W+60)continue;const g=gr(X);x.fillStyle='#7c4a1e';x.fillRect(X-3,g-70,6,70);x.fillStyle=m===target?'#22c55e':'#f8fafc';x.beginPath();x.roundRect(X-30,g-96,60,28,6);x.fill();x.fillStyle='#1d2350';x.font='900 15px system-ui';x.textAlign='center';x.fillText(m+' م',X,g-77)}
    {const X=target*PXM+120;if(X>camX-60&&X<camX+W+60)emo(x,'🏁',X+30,gr(X)-110,46)}
    pick.forEach(p=>{if(p.got||p.x<camX-40||p.x>camX+W+40)return;if(p.k==='f'){const b=Math.sin(A.t*4+p.x)*3;x.fillStyle='#dc2626';x.beginPath();x.roundRect(p.x-14,p.y-18+b,28,34,5);x.fill();x.fillStyle='#fff';x.font='900 12px system-ui';x.textAlign='center';x.fillText('⛽',p.x,p.y+4+b)}
      else{const r=p.v>=10?17:p.v>=5?14:11;x.fillStyle=p.v>=10?'#f59e0b':p.v>=5?'#e5e7eb':'#fbbf24';x.beginPath();x.arc(p.x,p.y,r,0,7);x.fill();x.strokeStyle=p.v>=10?'#b45309':p.v>=5?'#94a3b8':'#d97706';x.lineWidth=3;x.stroke();x.fillStyle='#78350f';x.font=`900 ${r}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText(p.v,p.x,p.y+1);x.textBaseline='alphabetic'}});
    parts.forEach(p=>{x.globalAlpha=Math.max(0,p.t/p.l);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.sz,0,7);x.fill()});x.globalAlpha=1;
    const[J1,J2]=IP(),mx2=(J1.x+J2.x)/2,my2=(J1.y+J2.y)/2;vehicle(x,mx2,my2,Math.atan2(J2.y-J1.y,J2.x-J1.x));wheel(x,J1);wheel(x,J2);if(boom)emo(x,'💥',mx2,my2-20,90);x.restore();
    gauge(x,82,H-18,58,fuel/100,'⛽ وقود','fuel');gauge(x,W-82,H-18,58,Math.abs(w1.x-w1.ox)*120/(VM*1.3),'🚀 سرعة','spd');
    if(fuel<25&&started&&Math.sin(A.t*8)>0)txt(x,'⛽ البنزين قليل!',W/2,H-34,28,'#dc2626');
    if(toastT>0){x.globalAlpha=Math.min(1,toastT*2);txt(x,toast,W/2,H*.27,38,'#7c3aed');x.globalAlpha=1}
    if(started)hintTxt(A,x,isTouch()?'⛽ للتقدّم · 🛑 للفرملة، وفي الهواء لتعديل السيارة':'➡️ للتقدّم · ⬅️ للفرملة، وفي الهواء لتعديل السيارة · انتبه لرأس السائق!')});
};
G.drive=mode=>mode==='hill'?HILL_CLIMB:DRIVE_MAD;
