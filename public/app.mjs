import {menu,product,money,priceOrder} from './menu.mjs';
const $=id=>document.getElementById(id),modal=$('modal'),panel=$('panel');
const categories={'All items':'layout-grid',Burgers:'burger',Sides:'tools-kitchen-2',Shakes:'milkshake',Drinks:'cup'};
let basket=[],noticeTimer;
try{const saved=JSON.parse(localStorage.getItem('stack-basket'));priceOrder(saved);basket=saved;}catch{}
function save(){try{localStorage.setItem('stack-basket',JSON.stringify(basket));}catch{}$('count').textContent=basket.reduce((n,l)=>n+l.qty,0);}
function notice(text){$('notice').textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',2300);}
function show(html){panel.innerHTML=html;if(!modal.open)modal.showModal();$('modalTitle').tabIndex=-1;$('modalTitle').focus();modal.scrollTop=0;}
$('close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
function filter(cat){
  $('filters').innerHTML=Object.entries(categories).map(([k,icon])=>`<button class="pill ${cat===k?'active':''}" aria-pressed="${cat===k}" data-cat="${k}"><img src="/assets/${icon}.svg" alt="">${k}</button>`).join('');
  $('grid').innerHTML=menu.filter(p=>cat==='All items'||cat===p.category).map(p=>`
    <article class="card">
      <div class="picture">
        <img src="/assets/${p.image}.jpg" alt="">
        ${p.tag?`<span class="tag">${p.tag}</span>`:''}
      </div>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <div class="line-foot">
        <strong>${money(p.price)}</strong>
        <button class="add" data-id="${p.id}" aria-label="Add ${p.name}, customize"><img src="/assets/plus.svg" alt="">Add</button>
      </div>
    </article>`).join('');
}
$('filters').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){filter(b.dataset.cat);$('filters').querySelector('[aria-pressed=true]').focus();}};
$('grid').onclick=e=>{const b=e.target.closest('[data-id]');if(b)customize(b.dataset.id);};
function customize(id,index=-1){
  const p=product(id),line=index<0?{id,qty:1,extra:false,omit:[]}:structuredClone(basket[index]);
  show(`<h2 id="modalTitle">${p.name}</h2><p class="muted">${p.desc}</p>${p.ingredients.length?'<h4>Leave anything off?</h4>':''}${p.ingredients.map(i=>`<label class="option"><input type="checkbox" value="${i}" ${line.omit.includes(i)?'checked':''}>No ${i.toLowerCase()}</label>`).join('')}${p.category==='Burgers'?`<h4>Make it bigger</h4><label class="option"><input type="checkbox" id="extra" ${line.extra?'checked':''}>Extra patty (+$2.00)</label>`:''}<div class="row qtyrow"><strong>Quantity</strong><span class="step"><button id="minus" aria-label="Decrease quantity">−</button><b id="qty"></b><button id="plus" aria-label="Increase quantity">+</button></span></div><button class="primary" id="commit"></button>`);
  function update(){line.extra=$('extra')?.checked||false;line.omit=[...panel.querySelectorAll('input[value]:checked')].map(el=>el.value);$('qty').textContent=line.qty;$('minus').disabled=line.qty===1;$('plus').disabled=line.qty===20;$('commit').textContent=`${index<0?'Add to basket':'Save changes'} · ${money(priceOrder([line]))}`;}
  panel.onchange=update;$('minus').onclick=()=>{line.qty--;update();};$('plus').onclick=()=>{line.qty++;update();};update();
  $('commit').onclick=()=>{if(index<0){if(basket.length>=100){notice('Basket full');return;}basket.push(line);}else basket[index]=line;save();if(index<0){modal.close();notice(`${p.name} added to basket`);}else viewBasket();};
}
function viewBasket(){
  panel.onchange=null;
  show(`<h2 id="modalTitle">Your basket</h2>${basket.length?basket.map((l,i)=>`<section class="basketline"><div class="row"><strong>${l.qty} × ${product(l.id).name}</strong><b>${money(priceOrder([l]))}</b></div><p class="muted">${[...(l.extra?['Extra patty']:[]),...l.omit.map(x=>'No '+x.toLowerCase())].join(' · ')||'Standard build'}</p><button class="edit" data-edit="${i}">Customize</button><button class="edit" data-remove="${i}">Remove</button></section>`).join('')+`<div class="row"><b>Total</b><b>${money(priceOrder(basket))}</b></div><button class="primary" id="checkout">Continue to checkout →</button>`:'<p>Your basket is empty. Pick something from the menu to start your order.</p><button id="browse" class="primary">Browse menu</button>'}`);
  panel.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>customize(basket[b.dataset.edit].id,Number(b.dataset.edit)));
  panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{basket.splice(Number(b.dataset.remove),1);save();viewBasket();});
  if($('checkout'))$('checkout').onclick=checkout;else $('browse').onclick=()=>{modal.close();location.hash='menu';};
}
function checkout(){
  show(`<h2 id="modalTitle">Pickup checkout</h2><p>Ready in 15–20 minutes. Pay at the counter.</p><div class="row"><strong>Order total</strong><strong>${money(priceOrder(basket))}</strong></div><form><label class="field">Name for pickup<input name="name" autocomplete="given-name" required maxlength="60" pattern=".*\\S.*"></label><div class="error" role="alert"></div><button class="primary">Place pickup order</button></form><button class="edit" id="back">Back to basket</button>`);
  $('back').onclick=viewBasket;
  panel.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button');btn.disabled=true;btn.textContent='Placing order…';$('close').disabled=true;$('back').disabled=true;modal.oncancel=e=>e.preventDefault();modal.style.pointerEvents='none';
    try{
      const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.elements.name.value,items:basket})});
      if(!response.ok)throw Error();const order=await response.json();basket=[];save();
      show(`<h2 id="modalTitle">Order received!</h2><p class="receipt">PICKUP #${order.id.slice(0,8).toUpperCase()}</p><p>Your pickup estimate is <strong>15–20 minutes</strong>. Give your name at the counter.</p><div class="row"><b>Pay at pickup</b><b>${money(order.total)}</b></div><button id="done" class="primary">Back to menu</button>`);$('done').onclick=()=>modal.close();
    }catch{form.querySelector('.error').textContent='Could not confirm your order. Your basket has been kept.';btn.disabled=false;btn.textContent='Place pickup order';$('back').disabled=false;}
    finally{$('close').disabled=false;modal.oncancel=null;modal.style.pointerEvents='';}
  };
}
$('basket').onclick=viewBasket;filter('All items');save();
