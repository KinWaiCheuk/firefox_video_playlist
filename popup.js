
const $=id=>document.getElementById(id);
async function refresh(){
  const s=await browser.runtime.sendMessage({type:'status'});
  $('status').textContent=s.status;
  $('help').hidden=!s.issue;
}
(async()=>{
  const saved=await browser.storage.local.get(['urls','minimum','close','delay']);
  $('urls').value=saved.urls || [
    'https://www.youtube.com/watch?v=SX_ViT4Ra7k',
    'https://www.youtube.com/watch?v=T8y_RsF4TSw',
    'https://www.youtube.com/watch?v=h-kQw4JqCHE'
  ].join('\n');
  $('minimum').value=saved.minimum ?? 120;
  $('delay').value=saved.delay ?? 0;
  $('close').checked=saved.close ?? true;
  await refresh();
})();
$('start').onclick=async()=>{
  try {
    const urls=$('urls').value.trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(!urls.length) throw Error('Enter at least one URL.');
    for(const value of urls) {
      if(!['http:','https:'].includes(new URL(value).protocol)) throw Error('Use HTTP or HTTPS URLs.');
    }
    const delaySeconds=Number($('delay').value);
    if(!Number.isInteger(delaySeconds) || delaySeconds<0 || delaySeconds>86400)
      throw Error('Start delay must be a whole number from 0 to 86400 seconds.');
    await browser.storage.local.set({urls:$('urls').value,minimum:$('minimum').value,close:$('close').checked,delay:delaySeconds});
    await browser.runtime.sendMessage({type:'start',urls,minSeconds:$('minimum').value,closeTab:$('close').checked,delaySeconds});
    await refresh();
  }catch(e){$('status').textContent=e.message;}
};
$('stop').onclick=async()=>{await browser.runtime.sendMessage({type:'stop'});await refresh();};
for(const type of ['retry','showTab']) {
  $(type).onclick=async()=>{
    try {await browser.runtime.sendMessage({type});await refresh();}
    catch(e){$('status').textContent=e.message;}
  };
}
setInterval(()=>refresh().catch(()=>{}),1000);
