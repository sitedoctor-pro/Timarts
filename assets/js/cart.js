(()=>{
  const KEY='atelier_nasma_cart_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
  const save=items=>{localStorage.setItem(KEY,JSON.stringify(items));document.dispatchEvent(new CustomEvent('cart:change',{detail:items}));};
  const product=id=>window.getProduct?.(id);
  const key=i=>`${i.productId}|${i.size}|${i.frame}`;
  const normalize=i=>({productId:i.productId,size:i.size||'30x40',frame:i.frame||'none',qty:Math.max(1,Number(i.qty)||1)});
  const add=item=>{const n=normalize(item),items=read(),k=key(n),found=items.find(x=>key(x)===k);if(found)found.qty+=n.qty;else items.push(n);save(items);window.trackEvent?.('add_to_cart',{product_id:n.productId,quantity:n.qty});return items};
  const update=(k,qty)=>{const items=read();const x=items.find(i=>key(i)===k);if(!x)return items;if(qty<=0)return remove(k);x.qty=Math.max(1,qty);save(items);return items};
  const remove=k=>{const before=read().find(i=>key(i)===k);const items=read().filter(i=>key(i)!==k);save(items);window.trackEvent?.('remove_from_cart',{product_id:before?.productId});return items};
  const clear=()=>save([]);
  const count=()=>read().reduce((n,i)=>n+i.qty,0);
  const linePrice=i=>{const p=product(i.productId);if(!p)return 0;return p.basePrice+(p.sizes.find(s=>s.id===i.size)?.delta||0)+(p.frames.find(f=>f.id===i.frame)?.delta||0)};
  const subtotal=()=>read().reduce((n,i)=>n+linePrice(i)*i.qty,0);
  window.Cart={read,save,add,update,remove,clear,count,key,linePrice,subtotal};
})();
