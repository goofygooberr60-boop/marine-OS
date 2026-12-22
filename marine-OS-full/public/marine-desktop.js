(() => {
  'use strict';
  const art = window.marineArt;
  const icons = { browserWindow:'Chrome', storeWindow:'store', gamingWindow:'games', gamesWindow:'games',
    settingsWindow:'settings', codeWindow:'code', chatWindow:'chat', aiWindow:'ai' };
  const dock = document.querySelector('.dock-container');
  const desktop = document.getElementById('desktop');
  function icon(src,cls=''){
    const img = document.createElement('img');
    img.className=cls;
    img.draggable=false;img.src=src;img.alt='';
    return img;
  }
  function putIcon(el,src) {
    if(!el || !src)return;
    el.replaceChildren(icon(src));
    el.classList.add('has-art');
  }
  for (const app of APPS) {
    const src=art[icons[app.id]];
    if(!src)continue;
    app.image=src;
    const button=dock.querySelector('[data-target="'+app.id+'"]>button');
    if(button){button.setAttribute('aria-label',app.name);button.title=app.name}
    putIcon(button,src);
    putIcon(document.querySelector('.desk-icon[data-marine-app-id="'+app.id+'"] .ico'),src);
    if(app.id!=='browserWindow'){
      const glyph=document.querySelector('#'+app.id+' > .window-header > div:first-child > i:first-child');
      if(glyph)glyph.replaceWith(icon(src,'reef-head-icon'));
    }
  }
  const music=document.querySelector('[data-menu-toggle="music"] i');
  if(music)music.replaceWith(icon(art.Spotify));
  const player=document.getElementById('topMenu-music');
  if(player){
    const link=document.createElement('a');
    link.href='https://open.spotify.com/';link.target='_blank';link.rel='noopener noreferrer';
    link.style.cssText='display:flex;gap:8px;align-items:center;margin-top:12px;padding:8px;font-size:13px;font-weight:600';
    link.append(icon(art.Spotify,'reef-head-icon'),'Open Spotify ↗');player.append(link);
  }
  window.marineStartRender?.();
  if(typeof updateDock==='function')updateDock();

  // Tilt the item under the pointer, not the hit target. No idle rendering.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quiet=()=>reduced.matches||document.body.matches('.reduce-motion,.perf,.prefs-no-animations,.marine-app-fullscreen');
  const glow=document.createElement('div');
  glow.className='reef-glow';glow.setAttribute('aria-hidden','true');
  document.body.append(glow);
  let point,frame=0,tile=null,dockActive=false;
  function resetTile(){
    tile?.style.removeProperty('--reef-x');tile?.style.removeProperty('--reef-y');tile=null;
  }
  function resetDock(){
    if(!dockActive)return;
    for(const button of dock.querySelectorAll('.dock-item>button')){
      button.style.removeProperty('--dock-lift');button.style.removeProperty('--dock-size');
    }
    dockActive=false;
  }
  function rest(){point=null;resetTile();resetDock();glow.style.opacity='0'}
  function move(){
    frame=0;
    if(!point||quiet()){rest();return}
    const {target,x,y}=point;
    const over=target.closest('.market-tile,.desk-icon,.marine-app-tile');
    if(tile!==over)resetTile();
    if(over){
      tile=over;
      const rect=tile.getBoundingClientRect();
      tile.style.setProperty('--reef-x',(0.5-(y-rect.top)/rect.height)*13+'deg');
      tile.style.setProperty('--reef-y',((x-rect.left)/rect.width-0.5)*13+'deg');
    }
    if(dock.contains(target)){
      dockActive=true;
      const vertical=dock.style.flexDirection==='column';
      const rects=Array.from(dock.querySelectorAll('.dock-item>button'),button=>[button,button.parentElement.getBoundingClientRect()]);
      for(const [button,r] of rects){
        if(!r.width)continue;
        const dist=vertical?Math.abs(y-r.y-r.height/2):Math.abs(x-r.x-r.width/2);
        const weight=Math.max(0,1-dist/92)**2;
        button.style.setProperty('--dock-size',(1+.14*weight).toFixed(3));
        button.style.setProperty('--dock-lift',vertical?'0px':(-4*weight).toFixed(2)+'px');
      }
    }else resetDock();
    if(target===desktop||target.closest('#desktop-icons')){
      glow.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
      glow.style.opacity='.82';
    }else glow.style.opacity='0';
  }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||event.buttons||!event.target.closest)return;
    if(event.target!==desktop&&!event.target.closest('.market-tile,.desk-icon,.marine-app-tile,.dock-container')&&!point)return;
    point={target:event.target,x:event.clientX,y:event.clientY};
    if(!frame)frame=requestAnimationFrame(move);
  },{passive:true});
  document.addEventListener('pointerleave',rest);
  window.addEventListener('blur',rest);
  desktop.addEventListener('pointerdown',event=>{
    if(quiet()||event.button!==0||event.target!==desktop)return;
    const ring=document.createElement('div');ring.className='reef-wavelet';ring.setAttribute('aria-hidden','true');
    ring.style.left=event.clientX+'px';ring.style.top=event.clientY+'px';
    document.body.append(ring);
    setTimeout(()=>ring.remove(),850);
  },{passive:true});
})();
