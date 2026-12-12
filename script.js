(() => {
  'use strict';
  const root = document.documentElement;
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const read = key => { try { return localStorage.getItem('sam-portfolio-' + key) } catch { return null } };
  const save = (key, value) => { try { localStorage.setItem('sam-portfolio-' + key,value) } catch { /* Optional preferences. */ } };
  const mediaChange = (query,fn) => query.addEventListener ? query.addEventListener('change',fn) : query.addListener(fn);
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => root.classList.contains('reduce-motion') || motionQuery.matches;
  root.classList.add('js');
  one('#year').textContent = new Date().getFullYear();

  const theme = one('#theme');
  function setTheme(mode) {
    root.dataset.theme = mode;
    const label = mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    theme.title = label;
    theme.setAttribute('aria-label',label);
    one('meta[name="theme-color"]').content = mode === 'dark' ? '#070c13' : '#f6f9fc';
  }
  setTheme(root.dataset.theme);
  theme.addEventListener('click',() => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    save('theme',root.dataset.theme);
  });

  // One setting for the hero, diagram transitions and all gesture feedback.
  let paused = read('motion') === 'reduce';
  const motionButtons = all('.motion');
  function setMotion() {
    const off = paused || motionQuery.matches;
    root.classList.toggle('reduce-motion',off);
    const label = motionQuery.matches ? 'Motion reduced by system' : off ? 'Enable animations' : 'Pause animations';
    for (const button of motionButtons) {
      button.disabled = motionQuery.matches;
      button.title = label;
      button.setAttribute('aria-label',label);
    }
    one('#motionText').textContent = label;
    if (off) {
      document.getAnimations?.().forEach(animation => animation.cancel());
      all('.pressed,.arrive,.drawing,.replay').forEach(el => el.classList.remove('pressed','arrive','drawing','replay'));
    }
  }
  mediaChange(motionQuery,setMotion);
  motionButtons.forEach(button => button.addEventListener('click',() => {
    paused = !paused;
    save('motion',paused ? 'reduce' : 'default');
    setMotion();
  }));
  setMotion();

  // The menu remains a normal list of links if JavaScript is unavailable.
  const header = one('#siteHeader');
  const menu = one('#menu');
  const nav = one('#mainNav');
  const compact = matchMedia('(max-width:1000px),(max-width:1100px) and (pointer:coarse)');
  function setMenu(open, focus=false) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
    nav.inert = compact.matches && !open;
    if (focus) (open ? one('a',nav) : menu).focus({preventScroll:true});
  }
  setMenu(false);
  mediaChange(compact,()=> setMenu(false));
  menu.addEventListener('click',e=>setMenu(!nav.classList.contains('open'),e.detail===0));
  document.addEventListener('click',e=>{
    if (nav.classList.contains('open') && !menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin',e=>{
    if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false);
  });

  const progress = one('#progress');
  const navLinks = all('a[href^="#"]',nav);
  const sections = all('main .chapter');
  let active, queued = false;
  function paintScroll() {
    queued = false;
    const distance = document.documentElement.scrollHeight-innerHeight;
    let id = 'top';
    const edge = Math.min(innerHeight*.37,260);
    for(const section of sections) {
      if(section.getBoundingClientRect().top<=edge) id=section.id;
    }
    if(scrollY>=distance-1) id='contact';
    if (id!==active) {
      for (const link of navLinks) {
        if(link.hash==='#'+id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
      active=id;
    }
    if(!reduced()) progress.style.transform='scaleX('+ Math.min(1,Math.max(0,scrollY/Math.max(1,distance))) +')';
  }
  function scheduleScroll() {
    if (!queued) { queued=true; requestAnimationFrame(paintScroll) }
  }
  addEventListener('scroll',scheduleScroll,{passive:true});
  addEventListener('resize',scheduleScroll);
  if('ResizeObserver' in window) new ResizeObserver(scheduleScroll).observe(document.body);
  paintScroll();

  // Paper titles and the email share a clipboard action and a manual fallback.
  const feedback=one('#feedback');
  let clearNotice;
  async function copy(source,success) {
    let notice=success;
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
    } catch {
      const selection=window.getSelection();
      const range=document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      notice='Text selected. Use Copy on your device.';
    }
    feedback.textContent=notice;
    clearTimeout(clearNotice);
    clearNotice=setTimeout(()=>feedback.textContent='',3000);
  }
  one('#copyEmail').addEventListener('click',()=>copy(one('.email'),'Email address copied'));
  all('.copy-title').forEach(button=>button.addEventListener('click',()=>{
    copy(one('h3',button.closest('article')),'Paper title copied');
  }));

  const projects=all('.project');
  const filters=all('[data-filter]');
  function filterWork(value) {
    const previous=new Map(projects.map(card=>[card,card.getBoundingClientRect()]));
    for (const button of filters) button.setAttribute('aria-pressed',String(button.dataset.filter===value));
    const visible=projects.filter(card=>{
      card.hidden=value!=='all' && !card.dataset.tags.split(' ').includes(value);
      return !card.hidden;
    });
    one('#filterStatus').textContent=visible.length + (visible.length===1 ? ' project' : ' projects') + ' shown.';
    if(reduced()) return;
    const next=visible.map(card=>card.getBoundingClientRect());
    visible.forEach((card,i)=>{
      const first=previous.get(card);
      const start=first.width ? 'translate('+(first.left-next[i].left)+'px,'+(first.top-next[i].top)+'px)' : 'translateY(12px)';
      card.animate?.([{transform:start,opacity:first.width?1:0},{transform:'none',opacity:1}],
        {duration:390,delay:i*25,easing:'cubic-bezier(.22,1,.36,1)'});
    });
  }
  filters.forEach(button=>button.addEventListener('click',()=>{
    if(button.getAttribute('aria-pressed')!=='true') filterWork(button.dataset.filter);
  }));

  // Task data and illustrative traces are separate. No trial recordings are served.
  const tasks=[
    ['99%','Passive viewing',1],
    ['94%','3 gaze directions',3],
    ['≈86%','5 gaze directions',5]
  ];
  const scope=one('.scope');
  const switches=all('[data-task]');
  const traces=all('#traces path');
  const ns='http://www.w3.org/2000/svg';
  function replay(el,animation) {
    if (reduced()) return;
    el.classList.remove(animation);
    void el.offsetWidth;
    el.classList.add(animation);
  }
  function selectTask(index,animate) {
    const [score,description,positions]=tasks[index];
    one('#score').textContent=score;
    one('#task').textContent=description;
    one('.targets').dataset.count=positions;
    switches.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
    traces.forEach((path,channel)=>{
      const points=[];
      const phase=index*2+channel*1.1;
      for(let x=0;x<=480;x++) {
        const t=x/480;
        const alpha=3.8*Math.sin(52*t+phase)+2.5*Math.sin(94*t+phase*2);
        const beta=1.6*Math.cos(183*t+phase)+1.4*Math.sin(238*t+phase*.6);
        const blink=(channel===0?10:4)*Math.exp(-((x-140-index*45)**2)/125);
        const y=channel*39+19.5+(alpha+beta)*(.91+.3*Math.cos(11*t+phase))-blink;
        points.push(x+','+y.toFixed(1));
      }
      path.setAttribute('d','M'+points.join(' '));
      path.setAttribute('pathLength','1');
    });
    if (animate) replay(scope,'drawing');
  }
  switches.forEach((button,i)=>button.addEventListener('click',()=> selectTask(i,true)));
  selectTask(1,false);
  const voice=one('.voice');
  const spectrum=one('#spectrum');
  for(let i=0;i<120;i++) {
    const line=document.createElementNS(ns,'path');
    const t=i/120;
    const peak=(p,w)=>Math.exp(-(((t-p)/w)**2));
    const h=3+(41*peak(.14,.059)+69*peak(.35,.085)+32*peak(.53,.048)+62*peak(.67,.075)+31*peak(.83,.045))*(.28+.72*Math.abs(Math.sin(i*9.41+Math.cos(i*.72)*2)));
    line.setAttribute('d','M'+(2+i*4)+' '+(75-h)+'v'+(h*2));
    line.style.setProperty('--delay',(i*7)+'ms');
    line.setAttribute('opacity',String(.6+.4*Math.sin(i*.27)**2));
    spectrum.append(line);
  }
  voice.addEventListener('pointerenter',()=>replay(voice,'replay'));
  voice.addEventListener('pointerdown',()=>replay(voice,'replay'));
  if ('IntersectionObserver' in window) {
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(({target,isIntersecting})=>{
        if(!isIntersecting) return;
        reveal.unobserve(target);
        if(reduced()) return;
        target.classList.add('arrive');
        if(target===scope) scope.classList.add('drawing');
        if(target===voice) voice.classList.add('replay');
      });
    },{threshold:.07});
    [...all('[data-reveal]'),voice].forEach(el=>reveal.observe(el));
    document.addEventListener('animationend',e=>{
      if(e.animationName==='enter') e.target.classList.remove('arrive');
    });
  }

  // Tilt follows a mouse. Touch and pen get press feedback without interfering with scrolling.
  projects.forEach(card=>{
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      card.style.removeProperty('--x');
      card.style.removeProperty('--y');
    }
    card.addEventListener('pointermove',e=>{
      if(reduced() || e.pointerType!=='mouse') return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const rect=card.getBoundingClientRect();
        card.style.setProperty('--x',((.5-(e.clientY-rect.top)/rect.height)*4)+'deg');
        card.style.setProperty('--y',(((e.clientX-rect.left)/rect.width-.5)*4)+'deg');
      });
    },{passive:true});
    card.addEventListener('pointerleave',reset);
    card.addEventListener('pointercancel',reset);
  });
  let press,timer;
  function release() {
    clearTimeout(timer);
    press?.el.classList.remove('pressed');
    press=null;
  }
  document.addEventListener('pointerdown',e=>{
    release();
    if(e.pointerType==='mouse' || !e.isPrimary || reduced()) return;
    const el=e.target.closest('button:not(:disabled),a,summary,.graduation,.scope-graph');
    if(!el)return;
    press={el,x:e.clientX,y:e.clientY,id:e.pointerId};
    el.classList.add('pressed');
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>10) release();
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    if (press?.id===e.pointerId) timer=setTimeout(release,95);
  },{passive:true});
  document.addEventListener('pointercancel',release,{passive:true});
  document.addEventListener('scroll',release,{passive:true,capture:true});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);

  // Search existing links and headings so locations stay in sync as the portfolio changes.
  const dialog=one('#search');
  const input=one('#query');
  const results=one('#results');
  const openButton=one('#openSearch');
  const destinations=[
    ['Overview','#top','name home seyed abolfazl mortazavi'],
    ['Research · Gaze decoding','#research','EEG fMRI neuroscience eye tracking thesis'],
    ['Industry · Speech AI at Shatel','#industry','work experience ASR WER OCR watermarking emotions'],
    ['Publications','#publications','papers zicall beyond silence ieee ikt manuscript'],
    ['Public projects','#work','github code'],
    ['Recognition · iAAA 2026','#recognition','award speaker identification'],
    ['About · Education and teaching','#about','sharif amirkabir gpa mentoring'],
    ['Get in touch','#contact','email collaboration contact'],
    ['Academic CV (PDF)',one('.cv-pair a').getAttribute('href'),'resume'],
    ['Industry résumé (PDF)',one('.cv-pair a:last-child').getAttribute('href'),'cv'],
    ['GitHub',one('.socials a').href,'repositories'],
    ['LinkedIn',one('.socials a:nth-child(2)').href,'profile'],
    ...projects.map(card=>[one('h3',card).textContent,card.href,card.dataset.tags+' '+card.textContent])
  ];
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function search(){
    const terms=normalize(input.value).trim().split(/\s+/);
    const matches=destinations.filter(([name,,keywords])=>terms.every(t=>normalize(name+' '+keywords).includes(t)));
    results.replaceChildren();
    results.scrollTop=0;
    for(const [name,href] of matches) {
      const link=document.createElement('a');
      link.textContent=name;
      link.setAttribute('href',href);
      const icon=one('.text-link svg').cloneNode(true);
      if(href.startsWith('#')) one('use',icon).setAttribute('href','#i-right');
      else {link.target='_blank'; link.rel='noopener noreferrer'}
      link.append(icon);
      link.addEventListener('click',()=>dialog.close());
      results.append(link);
    }
    one('#resultStatus').textContent=matches.length+' destinations';
    if (!matches.length) {
      const empty=document.createElement('p');
      empty.textContent='No matches. Try “EEG”, “speech” or “CV”.';
      results.append(empty);
    }
  }
  function showSearch(){
    if(!dialog.showModal || dialog.open) return;
    setMenu(false);
    input.value='';
    search();
    dialog.showModal();
    input.focus();
  }
  if(!dialog.showModal) openButton.hidden=true;
  openButton.addEventListener('click',showSearch);
  one('#closeSearch').addEventListener('click',()=>dialog.close());
  input.addEventListener('input',search);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
  document.addEventListener('keydown',e=>{
    if (e.isComposing) return;
    if (e.key==='Escape' && nav.classList.contains('open')) setMenu(false,true);
    if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k' && dialog.showModal){
      e.preventDefault();
      if(dialog.open) dialog.close();
      else showSearch();
      return;
    }
    if(!dialog.open)return;
    const links=all('a',results);
    if (!links.length) return;
    if(e.key==='Enter' && document.activeElement===input) {
      e.preventDefault();
      links[0].click();
    }
    if(e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault();
      const list=[input,...links];
      const index=Math.max(list.indexOf(document.activeElement),0);
      list[(index+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
    }
  });
})();
