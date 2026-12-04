
let state = {active:false, status:'Ready', epoch:0};
let serial = Promise.resolve();
let startTimer=null;
async function openFirstVideo() {
  try {
    // Register the tab before navigating so early content scripts get its config.
    const tab=await browser.tabs.create({url:'about:blank',active:true});
    state.tabId=tab.id;
    await browser.tabs.update(tab.id,{url:state.urls[0],muted:!!state.startsAt});
  } catch(e) {await halt(e.message);throw e;}
}
function attention(message) {
  state.issue=message;
  browser.browserAction.setBadgeText({text:message ? '!' : ''});
  browser.browserAction.setTitle({title:message ? 'Video Playlist: needs attention' : 'Video Playlist'});
}
function queue(fn) {
  const result = serial.then(fn);
  serial = result.catch(console.error);
  return result;
}
async function halt(status) {
  clearTimeout(startTimer);
  startTimer=null;
  state.startsAt=null;
  const id = state.tabId;
  state.active = false;
  state.epoch++;
  state.status = status;
  attention(null);
  if (id != null) {
    // Unload the player to prevent a site's own next-episode autoplay.
    if (state.closeTab) await browser.tabs.remove(id).catch(()=>{});
    else await browser.tabs.update(id,{url:'about:blank',muted:false}).catch(()=>{});
  }
}
browser.runtime.onMessage.addListener((m,sender)=>queue(async()=>{
  if (m.type === 'status') return state.startsAt
    ? {...state,status:`Starting playlist in ${Math.max(0,Math.ceil((state.startsAt-Date.now())/1000))} seconds…`}
    : state;
  if (m.type === 'start' && !sender.tab) {
    const urls=m.urls.map(x=>new URL(x));
    if (!urls.length || urls.some(x=>!['http:','https:'].includes(x.protocol)))
      throw Error('Enter at least one HTTP or HTTPS URL.');
    const delaySeconds=Number(m.delaySeconds ?? 0);
    if(!Number.isInteger(delaySeconds) || delaySeconds<0 || delaySeconds>86400)
      throw Error('Start delay must be a whole number from 0 to 86400 seconds.');
    if(state.active) await halt('Stopped');
    state={active:true,epoch:state.epoch+1,urls:urls.map(x=>x.href),index:0,
      minSeconds:Math.max(0,Number(m.minSeconds)||0),closeTab:!!m.closeTab,
      claim:null,retry:0,startsAt:delaySeconds>0 ? Date.now()+delaySeconds*1000 : null,
      status:'Opening video 1'};
    attention(null);
    await openFirstVideo();
    if(delaySeconds>0) {
      state.status=`Starting playlist in ${delaySeconds} seconds…`;
      const epoch=state.epoch;
      startTimer=setTimeout(()=>{
        queue(async()=>{
          if(!state.active || state.epoch!==epoch) return;
          startTimer=null;
          try {
            await browser.tabs.update(state.tabId,{muted:false});
            state.startsAt=null;
            state.retry++;
            state.status='Starting video 1';
          } catch(e) {await halt(e.message);}
        }).catch(console.error);
      },Math.max(0,state.startsAt-Date.now()));
    }
    return state;
  }
  if(m.type === 'stop' && !sender.tab) {await halt('Stopped');return state;}
  if(m.type === 'retry' && !sender.tab && state.active && !state.startsAt && state.tabId != null) {
    state.retry++;
    state.status='Retrying playback…';
    attention(null);
    return state;
  }
  if(m.type === 'showTab' && !sender.tab && state.active && state.tabId != null) {
    const tab=await browser.tabs.update(state.tabId,{active:true});
    await browser.windows.update(tab.windowId,{focused:true});
    return true;
  }
  if(!state.active || sender.tab?.id !== state.tabId) return {active:false};
  if(m.type === 'config') return {active:true,epoch:state.epoch,
    minSeconds:state.minSeconds,claimed:state.claim,retry:state.retry,issue:state.issue,
    waiting:!!state.startsAt};
  if(m.epoch !== state.epoch) return false;
  // Ignore premature player events during the countdown.
  if(state.startsAt) return false;
  if(m.type === 'claim') {
    if(state.claim && state.claim !== m.token) return false;
    state.claim=m.token;
    attention(null);
    state.status=`Playing ${state.index+1} / ${state.urls.length}`;
    return true;
  }
  if(m.type === 'playbackError' && (!state.claim || state.claim === m.token)) {
    const origin=new URL(sender.url).origin;
    const message=m.blocked
      ? `Firefox blocked playback on ${origin}. Allow Audio and Video for this site, then retry, or click Play in the player.`
      : `Playback failed on ${origin}: ${String(m.error).slice(0,200)}. Check the player, then retry.`;
    state.status=message;
    attention(message);
  }
  if(m.type === 'ended' && state.claim === m.token) {
    // Consume once before navigating: duplicate ended events cannot skip entries.
    state.claim=null; state.epoch++; state.index++;
    attention(null);
    if(state.index >= state.urls.length) await halt('Playlist finished');
    else {
      state.status=`Opening video ${state.index+1} / ${state.urls.length}`;
      await browser.tabs.update(state.tabId,{url:state.urls[state.index]});
    }
  }
  return true;
}));
browser.tabs.onRemoved.addListener(id=>queue(async()=>{
  if(id===state.tabId && state.active) {
    clearTimeout(startTimer);startTimer=null;state.startsAt=null;
    state.active=false;state.epoch++;state.status='Playlist tab closed';
    attention(null);
  }
}));
