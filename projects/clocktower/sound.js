// The same recorded English narrator is available offline on every client.
// Cues are keyed by authoritative turn sequence, never by UI render count.
const clockAudio=(()=>{
  const byId=id=>document.getElementById(id);
  const film=byId('film'),stage=byId('prologue'),toggle=byId('sound-switch'),resume=byId('enable-film');
  const bed=new Audio('/media/harbor.mp3'),host=new Audio();
  const clips={'浪涌冲脚':'surge','脚下打滑':'slip','木板晃动':'plank','回声扰神':'echo',
    '抓稳扶手':'rail','站稳脚跟':'steady','水势稍缓':'ebb','看准时机':'chance'};
  bed.loop=true;bed.volume=.24;
  let muted=localStorage.getItem('clock-muted')==='1',gameKey='',seq=0,queue=[],active=false,ending=false;
  let speaking=false,filmTimer=0,filmDeadline=0;
  function volume(){
    film.muted=bed.muted=host.muted=muted;
    toggle.textContent=muted?'声音 · 关':'声音 · 开';
    toggle.setAttribute('aria-pressed',String(!muted));
  }
  function speak(){
    if(!active||speaking||!stage.hidden||!queue.length||muted)return;
    const cue=queue.shift();
    host.src='/media/'+cue+'.mp3';speaking=true;bed.volume=.1;
    host.play().catch(error=>{
      if(error.name==='NotAllowedError')queue.unshift(cue);
      speaking=false;bed.volume=.24;
    });
  }
  function next(){speaking=false;bed.volume=.24;speak();}
  host.onended=host.onerror=next;
  function leaveFilm(){
    if(stage.hidden)return;
    clearTimeout(filmTimer);film.pause();stage.hidden=true;resume.hidden=true;
    document.querySelector('main').inert=false;
    if(active&&!ending){bed.play().catch(()=>{});speak();}
  }
  function playFilm(){
    if(stage.hidden)return;
    film.currentTime=Math.max(0,15-(filmDeadline-performance.now())/1000);
    film.play().then(()=>{resume.hidden=true;}).catch(()=>{resume.hidden=false;});
  }
  resume.onclick=playFilm;film.onended=leaveFilm;
  toggle.onclick=()=>{
    muted=!muted;localStorage.setItem('clock-muted',muted?'1':'0');volume();
    if(!muted){if(!stage.hidden)playFilm();else if(active){bed.play().catch(()=>{});speak();}}
  };
  volume();
  return {update(g,code){
    const key=g?code+'/'+(g.introStarted||'legacy'):'';
    if(key!==gameKey){
      active=false;leaveFilm();bed.pause();bed.currentTime=0;host.pause();speaking=false;queue=[];seq=0;gameKey=key;
      if(g){
        active=true;ending=false;
        const remaining=g.introRemaining||0;
        // A reconnect resumes the shared prologue. After it ends, only the
        // current turn is relevant; never replay an entire room's history.
        seq=Math.max(0,(g.voiceSequence||0)-1);
        if(remaining>100){
          stage.hidden=false;document.querySelector('main').inert=true;filmDeadline=performance.now()+remaining;
          playFilm();filmTimer=setTimeout(leaveFilm,remaining+80);
        }else bed.play().catch(()=>{});
      }
    }
    toggle.hidden=!g;
    if(!g)return;
    ending=g.phase==='end';
    if(ending){active=false;leaveFilm();bed.pause();host.pause();queue=[];return;}
    for(const cue of g.voiceCues||[]){
      if(cue.seq<=seq)continue;
      seq=cue.seq;if(!muted)queue.push(clips[cue.title]||'calm');
    }
    speak();
  }};
})();
