const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];

const menu=$('#menuToggle');
const nav=$('#mainNav');
if(menu&&nav){
  menu.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  });
  nav.addEventListener('click',event=>{
    if(event.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
  });
}

const page=document.body.dataset.page;
$$('.main-nav a').forEach(link=>{
  const href=new URL(link.href,location.href).pathname.replace(/\/$/,'');
  if((page==='home'&&href==='/')||(page&&href===`/${page}`))link.setAttribute('aria-current','page');
});

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.12});
  $$('.reveal').forEach(element=>observer.observe(element));
}else{$$('.reveal').forEach(element=>element.classList.add('is-visible'));}

const backTop=$('.back-top');
if(backTop){
  window.addEventListener('scroll',()=>backTop.classList.toggle('visible',window.scrollY>620),{passive:true});
}

// Soft pointer lighting for cards. No layout or network work is performed here.
$$('.service-card,.object-card').forEach(card=>{
  card.addEventListener('pointermove',event=>{
    const rect=card.getBoundingClientRect();
    card.style.setProperty('--mx',`${event.clientX-rect.left}px`);
    card.style.setProperty('--my',`${event.clientY-rect.top}px`);
  });
});

// Keep the CSS fallback visible until the locally hosted GLB has finished loading.
$$('model-viewer').forEach(viewer=>{
  const stage=viewer.closest('.hero-art,.object-stage');
  const fallback=stage?.querySelector('.scene-fallback');
  viewer.addEventListener('load',()=>fallback?.classList.add('is-hidden'),{once:true});
  viewer.addEventListener('error',()=>{viewer.dataset.loadError='true';},{once:true});
});
