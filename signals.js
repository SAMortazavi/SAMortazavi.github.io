/* Decorative signal fields, independent of the evaluation results. */
(() => {
  'use strict';
  const root = document.documentElement;
  const canvas = document.getElementById('field');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const hero = canvas.closest('.hero');
  const portrait = hero.querySelector('.portrait');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 539px),(max-width: 720px) and (min-height: 501px)');
  const { sin, cos, exp, PI } = Math;
  const reduced = () => motion.matches || root.classList.contains('reduce-motion');
  const bell = x => exp(-x*x);
  const clamp = (x,lo,hi) => Math.min(hi, Math.max(x,lo));
  let width, height, center, ratio, sky, glow, strands;
  let time = 0, last = 0, frame = 0, inView = true;
  let cursor = 0, force = 0, goal = 0, delay;
  const ink = () => root.dataset.theme === 'light';

  // Cache the fixed layer. Only the curves need a new path on each frame.
  function size() {
    const rect = canvas.getBoundingClientRect();
    const photo = portrait.getBoundingClientRect();
    center = photo.left + photo.width/2 - rect.left;
    width = Math.max(1,rect.width);
    height = Math.max(1,rect.height);
    ratio = Math.min(2, Math.max(1.25,devicePixelRatio || 1), 2000 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    sky = document.createElement('canvas');
    sky.width = canvas.width;
    sky.height = canvas.height;
    const bg = sky.getContext('2d');
    bg.scale(ratio,ratio);
    let seed = 11315;
    function random() {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed/4294967296;
    }
    const tone = ink() ? '#1c5792' : '#cee7ff';
    bg.fillStyle = tone;
    for (let i=0; i<width*height/710; i++) {
      const x = width*random(), y = height*random();
      const p = (x-center)/height, v = y/height;
      if (Math.abs(p)<.2 && v<.56 || Math.abs(p)<.32 && v<.7 && v>=.56) continue;
      const r = .3 + Math.pow(random(),6) * 1.1;
      bg.globalAlpha = (.12 + random()*.55) * Math.min(v*6,1,(1-v)*7);
      bg.beginPath();
      bg.arc(x,y,r,0,2*PI);
      bg.fill();
    }
    const band = ctx.createLinearGradient(0,0,width,0);
    const colors = ink() ? ['#559fdf','#2893dd','#075390','#1667b3','#2877ae'] :
      ['#1766bb','#328dfb','#a1ddff','#4fafff','#a0deff'];
    for(let i=0;i<5;i++) band.addColorStop(i/4,colors[i]);
    strands = band;
    glow = ctx.createRadialGradient(center, height*.79,0,center,height*.79,height*.46);
    glow.addColorStop(0,ink()?'rgba(235,248,255,.33)':'rgba(32,125,236,.23)');
    glow.addColorStop(1,'rgba(61,152,255,0)');
    draw();
  }

  // Each cross section is sampled in portrait space so the crest stays below the face.
  function draw() {
    const mobile = small.matches;
    const count = mobile ? 48 : 68;
    const samples = Math.ceil(width/(mobile ? 3 : 4));
    const scale = mobile ? height*.84 : height;
    const light = ink();
    const speed = time*.43;
    const base = mobile ? .82 : .76;
    function project(v,u) {
      const weight = bell(u*(mobile ? 3.3:4.15));
      const safe = .77 + .16*Math.tanh((v-.74)*4.7);
      return (v>.9 ? .9+.09*Math.tanh((v-.9)*10) : v)*(1-weight) + safe*weight;
    }
    const wave = new Float32Array(samples+1);
    const depth = new Float32Array(samples+1);
    const flex = new Float32Array(samples+1);
    ctx.clearRect(0,0,width,height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(sky,0,0,width,height);
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,width,height);
    const c = cos(speed*.62);
    for(let j=0;j<=samples;j++) {
      const x = j/samples * width;
      const u = (x-center)/scale;
      const near = bell((x-cursor)/(.16*scale));
      const curve = -.19*bell((u+.49+.038*c)*5.7) - .255*bell((u-.58+.06*sin(speed))*4.3)
        + .075*sin(6.7*u+speed*.7)*bell((u+.08)*1.3);
      wave[j] = base + curve + force * near;
      depth[j] = .105*sin(6*u+1.15+speed*.55) + .046*cos(11*u+speed);
      flex[j] = .064*cos(8*u-1+speed*.35) + .028*sin(14*u+speed*.9);
    }
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    ctx.strokeStyle = ctx.fillStyle = strands;
    for(let row=0; row<count; row++) {
      const d = 2*row/(count-1)-1;
      const t = d*1.6;
      const cluster = .88*sin(t) + .12*d;
      const tip = .5*cos(t*2.35+speed*.83);
      const bend = sin(t*1.9+speed*.65);
      const thick = row%17 === 0;
      ctx.globalAlpha = (thick ? .66 : .21+.21*bell(d*2)) * (light ? .86 : .94);
      ctx.lineWidth = thick ? .9 : .57;
      ctx.beginPath();
      for(let j=0; j<=samples; j++) {
        const x = width*j/samples;
        const u=(x-center)/scale;
        const v=wave[j] + cluster * depth[j] + flex[j]*bend + .062*d + .033*cos(u*9+speed+t) + .035*tip;
        ctx.lineTo(x, project(v,u)*height);
      }
      ctx.stroke();
      if(thick) {
        ctx.globalAlpha=.085;
        ctx.lineWidth=4;
        ctx.stroke();
        ctx.globalAlpha=.025;
        ctx.lineWidth=14;
        ctx.stroke();
      }
    }
    // A second, more diffuse layer of individual points.
    for(let k=0;k<24;k++) {
      const z = k/23;
      ctx.globalAlpha = .14 + z*.32;
      for(let j=k%2;j<samples;j+=2) {
        const x=width*j/samples;
        const u=(x-center)/scale;
        const y=height*project(wave[j]+.16*sin(u*6+z*2+speed*.65)+.18*(z-.5)+.055*cos(z*4+u*6),u);
        const r=.55+.8*(.5+.5*cos(j*.31+k+speed));
        ctx.fillRect(x,y,r,r);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function tick(now) {
    frame = 0;
    const dt=now-last;
    if (dt >= 1000/32) {
      time += Math.min(dt,65)/1000;
      last = now;
      force += (goal-force)*.145;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    if(reduced()) goal = force = 0;
    if(!inView || document.hidden) return;
    size();
    if (!reduced()) frame = requestAnimationFrame(tick);
  }
  function respond(e) {
    if (reduced() || e.target.closest('a,button') || !e.isPrimary) return;
    const bounds = canvas.getBoundingClientRect();
    if(e.clientX < bounds.left) { goal=0; return }
    cursor = e.clientX-bounds.left;
    goal = e.pointerType === 'mouse' ? clamp(((e.clientY-bounds.top)/height-.72)*.32,-.085,.08) : -.105;
  }
  hero.addEventListener('pointermove',respond,{passive:true});
  hero.addEventListener('pointerdown',e=>{
    respond(e);
    clearTimeout(delay);
    delay = setTimeout(()=> { goal=0 },420);
  },{passive:true});
  hero.addEventListener('pointerleave',e=> { if (e.pointerType === 'mouse') goal=0 });
  hero.addEventListener('pointercancel',()=> { goal=0 });
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener?.('change',sync);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=> { inView=entry.isIntersecting; sync() }).observe(canvas);
  }
  if('ResizeObserver' in window) new ResizeObserver(sync).observe(canvas);
  else window.addEventListener('resize',sync);
  sync();
})();
