/* لعبة: G.bseen (ملف مستقل). أي دالة أو بيانات هنا خاصة بهذه اللعبة فقط. */
/* 15) هل رأيته؟ */
G.bseen=(root,c)=>{/* عدد الأشياء للحفظ: سهل 4، وسط 5، صعب 6 (مناسب لأعمار 3-12) */
  const k=[4,5,6][c.run.diff]??4,set=shuffle(EMO),seen=set.slice(0,k),others=set.slice(k);
  brainRounds(root,c,{total:c.fi(6,14),label:'إجابات صحيحة',round(area,i,done,api){
    const ask=()=>{const old=Math.random()<.5,it=old?seen[rnd(0,k-1)]:others[rnd(0,others.length-1)];area.innerHTML=`<div class="br-msg">هل كان هذا من الأشياء التي حفظتها؟</div><div class="nb-card">${it}</div>`;ynRow(area,old,done,api);tlim(c,area,c.f(6,2),done)};
    if(i===0){area.innerHTML=`<div class="br-msg">احفظ هذه الأشياء جيداً 👀 ثم اضغط «ابدأ الآن»</div><div class="nw-grid">${seen.map(e=>`<span class="nw-c">${e}</span>`).join('')}</div>`;
      /* بلا وقت: الأشياء تبقى ظاهرة حتى يضغط الطفل «ابدأ الآن» */
      const go=h(`<button class="play-btn" style="margin-top:6px">▶ ابدأ الآن</button>`);area.append(go);let gone=false;const begin=()=>{if(gone)return;gone=true;sfx.pop();ask()};go.onclick=begin;api.setKey(e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();begin()}})}else ask()}})};
