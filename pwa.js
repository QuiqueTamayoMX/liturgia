(()=>{
  /* Migra las claves guardadas con el nombre anterior para no perder avisos ni preferencias. */
  try{[['liturgia2-visita-dia','liturgiapp-visita-dia'],['liturgia-instalar','liturgiapp-instalar'],['liturgia-recordatorios','liturgiapp-recordatorios']].forEach(([o,n])=>{const v=localStorage.getItem(o);if(v!==null){if(localStorage.getItem(n)===null)localStorage.setItem(n,v);localStorage.removeItem(o)}})}catch(e){}
  const $=s=>document.querySelector(s);
  const pad=n=>String(n).padStart(2,'0');
  const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());

  /* 1. Barra superior: se oculta al bajar y reaparece al subir (solo teléfono). */
  const bar=$('.toolbar');
  if(bar){
    const mq=matchMedia('(max-width:700px)');
    let last=scrollY,ticking=false;
    const update=()=>{
      ticking=false;
      const y=Math.max(0,scrollY),dy=y-last;
      if(!mq.matches||y<120||dy<-6)bar.classList.remove('bar-away');
      else if(dy>10&&!bar.contains(document.activeElement))bar.classList.add('bar-away');
      if(Math.abs(dy)>6)last=y;
    };
    addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
    bar.addEventListener('focusin',()=>bar.classList.remove('bar-away'));
  }

  /* 2. Precarga en segundo plano: hoy y los 3 días siguientes. sw.js guarda lo que se pide. */
  const prefetch=()=>{
    const c=navigator.connection;
    if(!navigator.onLine||(c&&(c.saveData||/2g/.test(c.effectiveType||''))))return;
    const urls=new Set(['data/shared/himnos.json','data/shared/oraciones.json','data/shared/preces.json']);
    const now=new Date();
    for(let i=0;i<4;i++){
      const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),k=key(d);
      urls.add('data/office/'+k+'.json');urls.add('data/catena/'+k+'.json');
      urls.add('data/misa/'+k.slice(0,7)+'.json');urls.add('data/misa-latin/'+k.slice(0,7)+'.json');
    }
    let chain=Promise.resolve();
    urls.forEach(u=>{chain=chain.then(()=>fetch(u,{priority:'low'}).catch(()=>{})).then(()=>new Promise(r=>setTimeout(r,150)))});
  };
  addEventListener('load',()=>{(window.requestIdleCallback||(f=>setTimeout(f,4000)))(prefetch,{timeout:8000})});

  /* 3. Invitación a instalar en Android (Chrome dispara beforeinstallprompt). */
  const KEY='liturgiapp-instalar';
  const standalone=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
  const rest=()=>{try{return Date.now()<Number(localStorage.getItem(KEY)||0)}catch(e){return false}};
  const snooze=days=>{try{localStorage.setItem(KEY,String(Date.now()+days*864e5))}catch(e){}};
  let deferred=null;
  addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    if(standalone||rest()||!/Android/i.test(navigator.userAgent))return;
    deferred=e;
    setTimeout(openDialog,2500);
  });
  addEventListener('appinstalled',()=>{snooze(3650);const d=$('#installDialog');d&&d.close()});
  function openDialog(){
    if(!deferred||$('#installDialog'))return;
    const d=document.createElement('dialog');
    d.id='installDialog';d.setAttribute('aria-labelledby','installTitle');
    d.innerHTML='<img src="icons/icon-192.png" alt="" width="72" height="72"><h2 id="installTitle">Instalar Liturgiapp</h2><p>Ábrela desde tu pantalla de inicio, a pantalla completa y con los textos de hoy ya guardados para leer sin conexión.</p><div class="install-actions"><button type="button" data-act="later">Ahora no</button><button type="button" data-act="go" class="primary">Instalar</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click',async e=>{
      const act=e.target.dataset&&e.target.dataset.act;
      if(act==='later'){snooze(14);d.close()}
      if(act==='go'){
        d.close();deferred.prompt();
        const r=await deferred.userChoice.catch(()=>null);
        if(!r||r.outcome!=='accepted')snooze(14);
        deferred=null;
      }
    });
    d.addEventListener('cancel',()=>snooze(14));
    d.addEventListener('close',()=>d.remove());
    d.showModal();
  }
})();
