(()=>{
  const APP_VERSION='1.0.0',APP_BUILD='v35';
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,attrs={},html='')=>{const e=document.createElement(tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(html)e.innerHTML=html;return e};
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const HOURS={l:['tab-laudes','Laudes'],v:['tab-visperas','Vísperas'],o:['tab-lecturas','Oficio'],m:['tab-misa','Misa']};
  const MI={
    tune:'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    search:'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    voice:'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
    bell:'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    info:'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    person:'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    group:'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    close:'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'
  };
  const mi=(n,s)=>'<svg class="mi" viewBox="0 0 24 24" aria-hidden="true"'+(s?' width="'+s+'" height="'+s+'"':'')+'><path d="'+MI[n]+'"/></svg>';
  const ICON={tools:mi('tune')};

  /* Navegación por enlace: #AAAA-MM-DD/hora. La app lee la fecha del hash al arrancar (app.js). */
  const goto=(date,hour)=>{location.hash='#'+date+(hour?'/'+hour:'');location.reload()};
  const m=/^#(\d{4}-\d\d-\d\d)(?:\/([lvom]))?/.exec(location.hash);
  if(m&&m[2]){const t=$('#'+HOURS[m[2]][0]);t&&t.click()}

  /* Diálogo genérico. */
  const dialog=(id,title,body)=>{
    let d=document.getElementById(id);
    if(d)return d;
    d=el('dialog',{id,class:'x-dialog','aria-labelledby':id+'T'});
    d.innerHTML='<div class="x-head"><h2 id="'+id+'T">'+title+'</h2><button type="button" class="x-close" aria-label="Cerrar">'+mi('close')+'</button></div>'+body;
    d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.x-close'))d.close()});
    document.body.appendChild(d);return d;
  };

  /* 1. Herramientas */
  const bar=$('.reader-controls');
  const speechOK='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
  if(bar){
    const b=el('button',{type:'button',id:'toolsBtn','aria-label':'Buscar, leer en voz alta y recordatorios',title:'Herramientas'},ICON.tools);
    bar.appendChild(b);
    b.addEventListener('click',()=>{
      const d=dialog('toolsDialog','Herramientas','<div class="x-list"><button type="button" data-t="search">'+mi('search')+'Buscar en los textos</button>'+(speechOK?'<button type="button" data-t="read">'+mi('voice')+'Leer en voz alta</button>':'')+'<button type="button" data-t="remind">'+mi('bell')+'Recordatorios de oración</button><button type="button" data-t="about">'+mi('info')+'Acerca de Liturgiapp</button></div>');
      if(!d.dataset.ready){d.dataset.ready=1;d.addEventListener('click',e=>{const t=e.target.dataset&&e.target.dataset.t;if(!t)return;d.close();({search:openSearch,read:startReading,remind:openReminders,about:openAbout})[t]()})}
      d.addEventListener('close',()=>b.classList.remove('is-on'));
      d.showModal();b.classList.add('is-on');
    });
  }

  /* Acerca de */
  const SRC_GENERAL='<p><strong>Español:</strong> liturgiadelashoras.github.io (Horas).</p><p><strong>Latín:</strong> Liturgia Horarum.</p><p><strong>Griego:</strong> Nestle 1904, solo en el Nuevo Testamento.</p><p><strong>Criterios litúrgicos:</strong> Conferencia del Episcopado Mexicano.</p>';
  function openAbout(){
    const old=document.getElementById('aboutDialog');if(old)old.remove();
    const day=$('#sourcesContent'),dayHtml=day&&day.textContent.trim()?day.innerHTML:'';
    const d=dialog('aboutDialog','Acerca de','<div class="ab-hero"><button type="button" class="x-close" aria-label="Cerrar">'+mi('close')+'</button><img src="icons/icon-192.png" alt="" width="96" height="96"><h3>Liturgiapp</h3><span class="ab-ver">Versión '+APP_VERSION+' · compilación '+APP_BUILD+'</span></div><div class="ab-body"><p class="ab-lead">Laudes, Vísperas, Oficio de lectura y Misa del día, en español, latín y griego.</p><a class="ab-card" href="https://github.com/elpadreroberto" target="_blank" rel="noopener">'+mi('person')+'<span><small>Autor</small><strong>Padre Roberto Funes</strong>@elpadreroberto</span></a><a class="ab-card" href="https://github.com/QuiqueTamayoMX" target="_blank" rel="noopener">'+mi('group')+'<span><small>Colaboración</small><strong>QTMX</strong></span></a><details class="ab-src"><summary>Fuentes de los textos</summary><div>'+(dayHtml||SRC_GENERAL)+'</div></details><p class="ab-copy">© 2026 elpadreroberto</p></div>');
    d.classList.add('x-about-dialog');d.showModal();
  }

  /* 2. Búsqueda */
  let INDEX=null;
  const loadIndex=()=>INDEX?Promise.resolve(INDEX):fetch('data/search/index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>(INDEX=j.map(e=>({d:e[0],h:e[1],f:e[2],x:e[3],n:norm(e[2]+' '+e[3])})),INDEX));
  const fmtDate=d=>{const [y,mo,da]=d.split('-').map(Number);return new Date(y,mo-1,da).toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short',year:'numeric'})};
  function openSearch(){
    const d=dialog('searchDialog','Buscar','<input type="search" id="searchInput" placeholder="Antífona, salmo o cita (ej. Lucas 1, 26)" autocomplete="off" aria-label="Texto a buscar"><p class="x-hint" id="searchHint">Busca en antífonas, salmos y cánticos de las Horas y en las citas de las lecturas de la Misa.</p><ol class="x-results" id="searchResults"></ol>');
    const input=$('#searchInput',d),out=$('#searchResults',d),hint=$('#searchHint',d);
    if(!d.dataset.ready){
      d.dataset.ready=1;
      let timer;
      input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,160)});
      out.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(b)goto(b.dataset.d,b.dataset.h)});
      function run(){
        const q=norm(input.value.trim()).split(/\s+/).filter(Boolean);
        out.innerHTML='';
        if(q.join('').length<3){hint.textContent='Escriba al menos 3 letras.';return}
        loadIndex().then(idx=>{
          const phrase=q.join(' ');
          const exact=idx.filter(e=>e.n.includes(phrase));
          const words=idx.filter(e=>!e.n.includes(phrase)&&q.every(w=>e.n.includes(w)));
          const hits=exact.concat(words);
          hint.textContent=hits.length?hits.length+(hits.length>40?' resultados, se muestran 40':' resultados'):'Sin resultados.';
          hits.slice(0,40).forEach(e=>{
            const x=e.x||e.f,at=e.n.indexOf(phrase)>=0?phrase:q[0];
            const li=el('li'),b=el('button',{type:'button','data-d':e.d,'data-h':e.h});
            const i=Math.max(0,Math.min(x.length-1,e.n.indexOf(at)-e.f.length-1));
            const snip=(i>40?'… ':'')+x.slice(Math.max(0,i-40),i+90)+(x.length>i+90?' …':'');
            b.innerHTML='<strong></strong><span class="x-snip"></span>';
            $('strong',b).textContent=fmtDate(e.d)+' · '+HOURS[e.h][1];
            $('.x-snip',b).textContent=(e.f?e.f+'. ':'')+snip;
            li.appendChild(b);out.appendChild(li);
          });
        }).catch(()=>{hint.textContent='No se pudo cargar el índice de búsqueda.'});
      }
    }
    d.showModal();input.focus();
  }

  /* 3. Lectura en voz alta */
  let queue=[],qi=0,reading=false,voice=null,ctl=null,cur=null;
  const SKIP='.la,.gr,.greek,.rubric,.meta,.latin,.latin-hymn,[class*="latin"],[class*="greek"],.misa-ref,.dialogue-label,.ant-label,sup';
  const pickVoice=()=>{const v=speechSynthesis.getVoices();voice=v.find(x=>/es[-_]MX/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null};
  if(speechOK){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
  const chunks=t=>{const out=[];t.split(/(?<=[.;:!?])\s+/).forEach(s=>{while(s.length>220){let i=s.lastIndexOf(' ',220);if(i<80)i=220;out.push(s.slice(0,i));s=s.slice(i).trim()}if(s)out.push(s)});return out};
  const collect=()=>{
    const panel=$('[role="tabpanel"]:not([hidden])');if(!panel)return[];
    const items=[];
    panel.querySelectorAll('h1,h2,h3,p,li').forEach(n=>{
      if(n.closest('[hidden]')||n.offsetParent===null||n.closest(SKIP)||n.querySelector('p,li'))return;
      const c=n.cloneNode(true);c.querySelectorAll(SKIP+',button').forEach(x=>x.remove());
      const t=c.textContent.replace(/[•·]/g,' ').replace(/\s+/g,' ').trim();
      if(/[A-Za-zÁÉÍÓÚáéíóúñÑ]{2}/.test(t))chunks(t).forEach(s=>items.push({n,s}));
    });
    return items;
  };
  const ui=()=>{
    if(!ctl){ctl=el('div',{class:'tts-bar',role:'group','aria-label':'Lectura en voz alta'},'<button type="button" data-a="pp"></button><button type="button" data-a="stop">Detener</button>');
      ctl.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a==='stop')stopReading();if(a==='pp')reading?pause():resume()});document.body.appendChild(ctl)}
    $('[data-a=pp]',ctl).textContent=reading?'Pausar':'Continuar';ctl.hidden=false;
  };
  const mark=n=>{cur&&cur.classList.remove('tts-now');cur=n;if(n){n.classList.add('tts-now');n.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
  function speak(){
    if(qi>=queue.length){stopReading();return}
    const it=queue[qi],u=new SpeechSynthesisUtterance(it.s);u.lang=(voice&&voice.lang)||'es-MX';if(voice)u.voice=voice;u.rate=.95;
    u.onstart=()=>mark(it.n);
    u.onend=()=>{if(reading){qi++;speak()}};
    u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')stopReading()};
    speechSynthesis.speak(u);
  }
  function startReading(){
    speechSynthesis.cancel();queue=collect();qi=0;
    if(!queue.length){alert('No hay texto en español visible para leer.');return}
    reading=true;ui();speak();
  }
  function pause(){reading=false;speechSynthesis.cancel();ui()}
  function resume(){reading=true;ui();speak()}
  function stopReading(){reading=false;speechSynthesis.cancel();mark(null);if(ctl)ctl.hidden=true;queue=[];qi=0}
  document.addEventListener('click',e=>{if(ctl&&!ctl.hidden&&e.target.closest('[role=tab]'))stopReading()});
  addEventListener('pagehide',()=>speechSynthesis&&speechSynthesis.cancel());

  /* 4. Recordatorios: archivo de calendario (.ics) con alarma diaria. Funciona sin servidor ni permisos. */
  const KEY='liturgiapp-recordatorios';
  const defaults={l:{on:true,t:'07:00'},v:{on:true,t:'18:00'},c:{on:false,t:'21:00'}};
  const NAMES={l:'Laudes',v:'Vísperas',c:'Completas'};
  const load=()=>{try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return defaults}};
  function openReminders(){
    const cfg=load();
    const rows=Object.keys(NAMES).map(k=>'<div class="x-row"><label><input type="checkbox" data-k="'+k+'"'+(cfg[k].on?' checked':'')+'> '+NAMES[k]+'</label><input type="time" data-t="'+k+'" value="'+cfg[k].t+'" aria-label="Hora de '+NAMES[k]+'"></div>').join('');
    const d=dialog('remindDialog','Recordatorios','<p class="x-hint">Elija las horas y descargue el archivo. Al abrirlo, su calendario crea un evento diario con alarma que abre esta página. Es lo más fiable sin servidor, porque un sitio web no puede avisar con la aplicación cerrada.</p>'+rows+'<button type="button" class="x-primary" id="remindGo">Descargar recordatorios</button>');
    if(!d.dataset.ready){
      d.dataset.ready=1;
      $('#remindGo',d).addEventListener('click',()=>{
        const c={};Object.keys(NAMES).forEach(k=>{c[k]={on:$('[data-k='+k+']',d).checked,t:$('[data-t='+k+']',d).value||defaults[k].t}});
        try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}
        const sel=Object.keys(c).filter(k=>c[k].on);
        if(!sel.length){alert('Active al menos una hora.');return}
        download(sel.map(k=>vevent(k,c[k].t)));
      });
    }
    d.showModal();
  }
  const pad=n=>String(n).padStart(2,'0');
  function vevent(k,t){
    const n=new Date(),ds=''+n.getFullYear()+pad(n.getMonth()+1)+pad(n.getDate()),hm=t.replace(':','')+'00';
    const [h,mi]=t.split(':').map(Number),end=pad(Math.floor((h*60+mi+15)/60)%24)+pad((mi+15)%60)+'00';
    return ['BEGIN:VEVENT','UID:liturgiapp-'+k+'@'+location.hostname,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+ds+'T'+hm,'DTEND:'+ds+'T'+end,'RRULE:FREQ=DAILY','SUMMARY:'+NAMES[k],'DESCRIPTION:Oración de '+NAMES[k]+'. '+location.origin+'/','URL:'+location.origin+'/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+NAMES[k],'TRIGGER:PT0S','END:VALARM','END:VEVENT'].join('\r\n');
  }
  function download(events){
    const ics='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Liturgiapp//ES\r\nCALSCALE:GREGORIAN\r\n'+events.join('\r\n')+'\r\nEND:VCALENDAR\r\n';
    const a=el('a',{href:URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),download:'liturgiapp-recordatorios.ics'});
    document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
  }
})();
/* Capitular roja al inicio de cada hora y de la Misa. */
(()=>{
  const TARGETS=[['#laudesPanel','section .es'],['#visperasPanel','section .es'],['#lecturasPanel','section .es'],['#misaContent','section.misa-reading .es p']];
  const firstText=n=>{const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){if(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¡¿]/.test(t.data)&&!t.parentElement.closest('.dialogue-label,.ant-label,sup'))return t}return null};
  const apply=root=>{
    if(!root||root.querySelector('.cap'))return;
    for(const [sel,inner] of TARGETS){
      if(sel!=='#'+root.id)continue;
      const target=[...root.querySelectorAll(inner)].find(e=>!e.querySelector('.dialogue-label,.ant-label'));if(!target)return;
      const t=firstText(target);if(!t)return;
      const m=/^(\s*[•·\-–—]*\s*[¡¿"“«]*)([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/.exec(t.data);if(!m)return;
      const span=document.createElement('span');span.className='cap'+(target.textContent.trim().length<60?' cap-s':'');span.textContent=m[2];span.setAttribute('aria-hidden','true');
      const rest=document.createTextNode(t.data.slice(m[0].length));
      const pre=m[1].replace(/[•·\-–—\s]/g,'');
      t.parentNode.insertBefore(document.createTextNode(pre),t);t.parentNode.insertBefore(span,t);
      const sr=document.createElement('span');sr.className='sr-only';sr.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';sr.textContent=m[2];
      t.parentNode.insertBefore(sr,t);
      t.replaceWith(rest);return;
    }
  };
  ['laudesPanel','visperasPanel','lecturasPanel','misaContent'].forEach(id=>{
    const root=document.getElementById(id);if(!root)return;
    let busy=false;
    const run=()=>{if(busy)return;busy=true;requestAnimationFrame(()=>{apply(root);busy=false})};
    new MutationObserver(run).observe(root,{childList:true,subtree:true});run();
  });
})();
