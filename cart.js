(function(){
  function formatPrice(v){return '$' + v.toFixed(2)}
  
  function getCart(){
    const raw = localStorage.getItem('picksy_cart');
    return raw ? JSON.parse(raw) : [];
  }
  function saveCart(c){ localStorage.setItem('picksy_cart', JSON.stringify(c)); }

  // Create cart UI elements
  function createCartUI(){
    // Floating cart button
    const cartFloat = document.createElement('div');
    cartFloat.id = 'cartFloatGlobal';
    cartFloat.className = 'cart-float';
    cartFloat.title = 'View cart';
    cartFloat.innerHTML = '🛒<div class="cart-badge" id="cartBadgeGlobal">0</div>';

    // Cart summary
    const cartSummary = document.createElement('div');
    cartSummary.id = 'cartSummaryGlobal';
    cartSummary.className = 'cart-summary';
    cartSummary.style.display = 'none';
    cartSummary.innerHTML = '<div class="summary-row"><span>Items:</span><span id="summaryQtyGlobal">0</span></div><div class="summary-row"><span>Total:</span><span id="summaryTotalGlobal">$0.00</span></div>';

    // Cart overlay/modal
    const cartOverlay = document.createElement('div');
    cartOverlay.id = 'cartOverlayGlobal';
    cartOverlay.className = 'cart-overlay';
    cartOverlay.innerHTML = `
      <div class="cart-modal" role="dialog" aria-modal="true" aria-labelledby="cartTitleGlobal">
        <h2 id="cartTitleGlobal">Your Cart</h2>
        <div class="cart-list" id="cartListGlobal"></div>
        <div class="cart-total">
          <div>Total</div>
          <div id="cartTotalAmountGlobal">$0.00</div>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:10px">
          <button class="btn-cancel" id="cartCloseBtnGlobal">Close</button>
          <button class="btn-final" id="finalPurchaseBtnGlobal">Final Purchase</button>
        </div>
      </div>
    `;

    // Success modal
    const successOverlay = document.createElement('div');
    successOverlay.id = 'successOverlayGlobal';
    successOverlay.className = 'success-overlay';
    successOverlay.innerHTML = `
      <div class="success-modal">
        <div class="success-icon">✓</div>
        <h2>Purchase Successful!</h2>
        <p>Thank you for your purchase. Your order has been confirmed.</p>
        <button class="btn-ok" id="successOkBtnGlobal">OK</button>
      </div>
    `;

    document.body.appendChild(cartFloat);
    document.body.appendChild(cartSummary);
    document.body.appendChild(cartOverlay);
    document.body.appendChild(successOverlay);

    return { cartFloat, cartSummary, cartOverlay, successOverlay };
  }

  const ui = createCartUI();
  const cartBadge = document.getElementById('cartBadgeGlobal');
  const cartSummary = document.getElementById('cartSummaryGlobal');
  const summaryQty = document.getElementById('summaryQtyGlobal');
  const summaryTotal = document.getElementById('summaryTotalGlobal');
  const cartOverlay = document.getElementById('cartOverlayGlobal');
  const cartList = document.getElementById('cartListGlobal');
  const cartTotalAmount = document.getElementById('cartTotalAmountGlobal');
  const cartCloseBtn = document.getElementById('cartCloseBtnGlobal');
  const finalPurchaseBtn = document.getElementById('finalPurchaseBtnGlobal');
  const successOverlay = document.getElementById('successOverlayGlobal');
  const successOkBtn = document.getElementById('successOkBtnGlobal');

  function updateCartBadge(){
    const cart = getCart();
    const totalQty = cart.reduce((s,i)=>s + (i.qty||0), 0);
    cartBadge.textContent = totalQty;
    cartBadge.style.display = totalQty>0? 'inline-block':'none';
    
    if(totalQty > 0){
      summaryQty.textContent = totalQty;
      let total = 0;
      cart.forEach(i => total += i.price * i.qty);
      summaryTotal.textContent = formatPrice(total);
      cartSummary.style.display = 'block';
    } else {
      cartSummary.style.display = 'none';
    }
  }

  function renderCart(){
    const cart = getCart();
    cartList.innerHTML = '';
    let total = 0;
    if(cart.length === 0){ cartList.innerHTML = '<p style="color:#666">Your cart is empty.</p>'; }
    cart.forEach(item=>{
      total += item.price * item.qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `<img src="${item.img}" alt="${item.name}"><div class="meta"><div class="name">${item.name}</div><div class="price">${formatPrice(item.price)}</div></div><div class="controls"><button class="ctrl-dec">−</button><div style="min-width:28px;text-align:center">${item.qty}</div><button class="ctrl-inc">+</button><button class="ctrl-remove" style="margin-left:8px;background:#fff;border:1px solid #eee;padding:6px;border-radius:6px;cursor:pointer">Remove</button></div>`;
      const dec = row.querySelector('.ctrl-dec');
      const inc = row.querySelector('.ctrl-inc');
      const remove = row.querySelector('.ctrl-remove');
      dec.addEventListener('click', ()=>{
        const c = getCart();
        const it = c.find(i=>i.id===item.id); if(!it) return;
        it.qty = Math.max(1, it.qty-1); saveCart(c); renderCart(); updateCartBadge();
      });
      inc.addEventListener('click', ()=>{
        const c = getCart();
        const it = c.find(i=>i.id===item.id); if(!it) return;
        it.qty = it.qty+1; saveCart(c); renderCart(); updateCartBadge();
      });
      remove.addEventListener('click', ()=>{
        let c = getCart(); c = c.filter(i=>i.id!==item.id); saveCart(c); renderCart(); updateCartBadge();
      });
      cartList.appendChild(row);
    });
    cartTotalAmount.textContent = formatPrice(total);
  }

  function openCart(){ renderCart(); cartOverlay.style.display = 'flex'; }
  function closeCart(){ cartOverlay.style.display = 'none'; }

  ui.cartFloat.addEventListener('click', openCart);
  cartCloseBtn.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', function(e){ if(e.target === cartOverlay) closeCart(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeCart(); });

  finalPurchaseBtn.addEventListener('click', function(){
    const cart = getCart(); if(cart.length === 0){ alert('Your cart is empty.'); return; }
    const confirmOk = confirm('Proceed to final purchase?');
    if(!confirmOk) return;
    localStorage.removeItem('picksy_cart');
    updateCartBadge();
    closeCart();
    successOverlay.style.display = 'flex';
    successOkBtn.addEventListener('click', ()=>{ successOverlay.style.display = 'none'; }, { once: true });
  });

  // Expose to window for PicksyProduct
  window.updateCartGlobal = updateCartBadge;

  updateCartBadge();
})();
