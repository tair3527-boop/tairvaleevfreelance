const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('#menuToggle'), nav=$('#mainNav');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});}
const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12}):null;
$$('.reveal').forEach(el=>observer?observer.observe(el):el.classList.add('is-visible'));
const back=$('.back-top');if(back){window.addEventListener('scroll',()=>back.classList.toggle('visible',window.scrollY>650),{passive:true});}

// Six-step project brief. No data is stored in the browser or a database.
const pages=$$('.wizard-page'), labels=$$('.wizard-step'), next=$('#nextStep'), prev=$('#prevStep'), submit=$('#submitBrief');
if(pages.length&&next&&prev&&submit){
 let step=0;const state={service:'',features:[],style:'',budget:'Пока не определён',deadline:'Не определён'};
 const status=$('#wizardStatus');
 function showStep(n){step=n;pages.forEach((p,i)=>p.classList.toggle('active',i===step));labels.forEach((l,i)=>{l.classList.toggle('active',i===step);l.classList.toggle('done',i<step)});$('#stepCounter').textContent=`ШАГ 0${step+1} / 06`;$('#progressFill').style.width=`${((step+1)/6)*100}%`;prev.disabled=step===0;next.hidden=step===5;submit.hidden=step!==5;if(step===5)makeSummary();status.textContent='Данные будут отправлены в Telegram и на электронную почту после подключения каналов.';}
 function validate(){if(step===0&&!state.service){status.textContent='Выберите тип проекта, чтобы продолжить.';status.className='form-status error';return false;}if(step===2&&!state.style){status.textContent='Выберите визуальное направление или рекомендацию.';status.className='form-status error';return false;}if(step===4&&!$('#brief').value.trim()){status.textContent='Добавьте хотя бы краткое описание задачи.';status.className='form-status error';return false;}if(step===5){if(!$('#clientName').value.trim()||!$('#clientContact').value.trim()||!$('#consent').checked){status.textContent='Заполните имя, контакт и подтвердите согласие.';status.className='form-status error';return false;}}return true;}
 function makeSummary(){const lines=[`Проект: ${state.service||'—'}`,`Функции: ${state.features.join(', ')||'не указаны'}`,`Стиль: ${state.style||'—'}`,`Бюджет: ${$('#budget').value}`,`Срок: ${$('#deadline').value}`];$('#briefSummary').textContent=lines.join('  •  ');}
 $$('[data-choice="service"]').forEach(b=>b.addEventListener('click',()=>{state.service=b.dataset.value;$$('[data-choice="service"]').forEach(x=>x.classList.toggle('selected',x===b));}));
 $$('[data-choice="style"]').forEach(b=>b.addEventListener('click',()=>{state.style=b.dataset.value;$$('[data-choice="style"]').forEach(x=>x.classList.toggle('selected',x===b));}));
 $$('input[name="features"]').forEach(c=>c.addEventListener('change',()=>{state.features=$$('input[name="features"]:checked').map(x=>x.value)}));
 $('#budget')?.addEventListener('change',e=>state.budget=e.target.value);$('#deadline')?.addEventListener('change',e=>state.deadline=e.target.value);
 next.addEventListener('click',()=>{if(validate())showStep(Math.min(5,step+1));});prev.addEventListener('click',()=>showStep(Math.max(0,step-1)));
 submit.addEventListener('click',async()=>{if(!validate())return;const endpoint=window.FORMA_CONFIG?.leadEndpoint?.trim();if(!endpoint){status.className='form-status error';status.textContent='Отправка ещё не подключена. Сначала необходимо настроить защищённый обработчик Telegram + Email. Заявка не была отправлена.';return;}
 const payload={name:$('#clientName').value.trim(),contact:$('#clientContact').value.trim(),service:state.service,features:state.features,style:state.style,budget:$('#budget').value,deadline:$('#deadline').value,brief:$('#brief').value.trim(),reference:$('#reference').value.trim(),website:$('#website').value};
 submit.disabled=true;submit.textContent='Отправляем…';status.className='form-status';status.textContent='Передаём заявку в каналы связи…';
 try{const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await res.json().catch(()=>({}));if(!res.ok&&!result.partial)throw new Error(result.error||`Ошибка отправки (${res.status})`);if(result.partial){status.className='form-status error';status.textContent='Заявка доставлена только в один из двух каналов. Проверьте настройки Telegram и Email перед повторной отправкой.';}else{status.className='form-status success';status.textContent='Заявка отправлена в Telegram и на электронную почту. Спасибо! Мы свяжемся с вами.';submit.hidden=true;prev.hidden=true;next.hidden=true;}}
 catch(err){status.className='form-status error';status.textContent=`Не удалось отправить заявку: ${err.message||'проверьте соединение и настройки.'}`;}finally{submit.disabled=false;submit.innerHTML='Отправить заявку <span>↗</span>';}
 });
 showStep(0);
}

// The 3D object is loaded only on the homepage. If WebGL or the CDN is unavailable,
// the CSS fallback remains visible and the rest of the site continues to work.
if($('#formaScene')){
 const canvas=$('#formaScene'),fallback=$('.scene-fallback');
 import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(THREE=>{
  const host=canvas.parentElement;const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,0,6.2);
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;
  const group=new THREE.Group();scene.add(group);
  const geometry=new THREE.IcosahedronGeometry(1.34,3);const material=new THREE.MeshPhysicalMaterial({color:0xe9e9e3,metalness:.78,roughness:.22,clearcoat:1,clearcoatRoughness:.16});const core=new THREE.Mesh(geometry,material);group.add(core);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.365,2),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.22}));group.add(wire);
  const ringMat=new THREE.MeshStandardMaterial({color:0xf0f0e9,metalness:.9,roughness:.25,side:THREE.DoubleSide});
  const ring1=new THREE.Mesh(new THREE.TorusGeometry(1.9,.009,8,180),ringMat);ring1.rotation.set(.95,.3,.2);group.add(ring1);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.62,.006,8,160),new THREE.MeshBasicMaterial({color:0x9b9b94,transparent:true,opacity:.65}));ring2.rotation.set(1.45,.8,-.4);group.add(ring2);
  const points=[];for(let i=0;i<180;i++){const a=i/180*Math.PI*2;const r=2.06;points.push(Math.cos(a)*r,Math.sin(a)*r*.48,Math.sin(a*3)*.08);}const pointGeo=new THREE.BufferGeometry();pointGeo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const dots=new THREE.Points(pointGeo,new THREE.PointsMaterial({color:0xffffff,size:.018,transparent:true,opacity:.7}));group.add(dots);
  scene.add(new THREE.AmbientLight(0xffffff,1.35));const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(3,4,5);scene.add(key);const rim=new THREE.PointLight(0x999999,18,9);rim.position.set(-3,-1,2);scene.add(rim);
  let width=0,height=0;function resize(){const r=host.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}resize();new ResizeObserver(resize).observe(host);
  let tx=0,ty=0;canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*.8;ty=((e.clientY-r.top)/r.height-.5)*.55;});canvas.addEventListener('pointerleave',()=>{tx=0;ty=0;});
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let raf;function animate(t){group.rotation.y+=(ty*.5+Math.sin(t*.00022)*.08-group.rotation.y)*.025;group.rotation.x+=(tx*.35+Math.cos(t*.00018)*.04-group.rotation.x)*.025;ring1.rotation.z+=reduced?0:.0012;ring2.rotation.y+=reduced?0:.0008;renderer.render(scene,camera);raf=requestAnimationFrame(animate);}animate(0);fallback?.classList.add('is-hidden');
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);}else{animate(0);}});
 }).catch(()=>{canvas.style.display='none';});
}
