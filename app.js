const SENHA='balaiada123';
const $=i=>document.getElementById(i);
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let dados=window.DADOS, rascunho=ler('bal_rascunho',null);
if(rascunho&&rascunho.versao===dados.versao){if(!rascunho.whatsapp||rascunho.whatsapp==='559998520756')rascunho.whatsapp=dados.whatsapp;dados=rascunho}
let carrinho=ler('bal_carrinho',{}), gerente=false, cat='Todos';
const R=v=>'R$ '+v.toFixed(2).replace('.',',');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icone={'Bebidas':'🥤','Frios e carnes':'🍗','Higiene':'🧼','Mercearia':'🛒','Limpeza e casa':'🧽'};
const salvar=()=>{if(!gravar('bal_rascunho',dados))$('gAviso').textContent='Memória do navegador cheia: baixe o dados.js agora.'};

function mostrar(){
  const cats=['Todos',...Object.keys(icone)];
  $('cats').innerHTML=cats.map(c=>`<button class="${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join('');
  const q=$('busca').value.toLowerCase();
  const l=dados.produtos.filter(p=>(cat==='Todos'||p.cat===cat)&&p.nome.toLowerCase().includes(q));
  $('lista').innerHTML=l.map(p=>`<article><div class="foto">${p.foto?`<img src="${p.foto}" alt="" loading="lazy">`:icone[p.cat]}</div>
<h3>${esc(p.nome)}</h3><div class="preco">${R(p.preco)}</div>`+(gerente?
`<label class="btn">Escolher foto<input type="file" accept="image/*" data-foto="${p.id}" hidden></label>
<input value="${esc(p.nome)}" data-nome="${p.id}" aria-label="Nome">
<input type="number" step="0.01" min="0" value="${p.preco}" data-preco="${p.id}" aria-label="Preço">
<button class="btn" data-del="${p.id}">Excluir</button>`:
`<button class="btn" data-add="${p.id}">Adicionar</button>`)+'</article>').join('')||'<p>Nenhum produto encontrado.</p>';
}
function carrinhoUI(){
  const itens=Object.entries(carrinho).map(([id,q])=>({p:dados.produtos.find(p=>p.id==id),q})).filter(i=>i.p);
  const sub=itens.reduce((s,i)=>s+Math.round(i.p.preco*100)*i.q,0)/100;
  const frete=sub===0||sub>=50?0:7, total=sub+frete;
  $('cQtd').textContent=itens.reduce((s,i)=>s+i.q,0); $('cTot').textContent=R(sub);
  $('itens').innerHTML=itens.map(({p,q})=>`<div class="it"><span>${esc(p.nome)}<br><b>${R(p.preco*q)}</b></span><button data-menos="${p.id}" aria-label="Diminuir">−</button>${q}<button data-add="${p.id}" aria-label="Aumentar">+</button></div>`).join('')||'<p>Carrinho vazio. Adicione produtos para fazer o pedido.</p>';
  $('totais').innerHTML=itens.length?`<p>Produtos<span>${R(sub)}</span></p><p>Frete<span>${frete?R(frete):'Grátis'}</span></p><p><b>Total</b><b>${R(total)}</b></p>`+(frete?`<small>Faltam ${R(50-sub)} para frete grátis.</small>`:''):'';
  $('campos').hidden=!itens.length;
  const msg=['*Pedido - Mercadinho Balaiada*',...itens.map(({p,q})=>`${q}x ${p.nome} = ${R(p.preco*q)}`),'',`Produtos: ${R(sub)}`,`Frete: ${frete?R(frete):'Grátis'}`,`*Total: ${R(total)}*`,'',`Nome: ${$('nome').value}`,`Endereço: ${$('end').value}, Caxias/MA`,`Pagamento: ${$('pag').value}`,$('obs').value&&`Obs: ${$('obs').value}`].filter(x=>x!==''||true).join('\n');
  $('zap').href=`https://wa.me/${dados.whatsapp}?text=${encodeURIComponent(msg)}`;
  gravar('bal_carrinho',carrinho);
}
function barra(){
  $('gBar').hidden=!gerente;
  $('gBar').innerHTML=`<b>Modo gerente</b><p>Depois de editar, baixe o dados.js e substitua o arquivo no GitHub. Só então os clientes veem as mudanças.</p>
<input id="gZap" inputmode="numeric" placeholder="WhatsApp da loja: 5599XXXXXXXXX" value="${dados.whatsapp}">
<button class="btn" id="gNovo">Novo produto (na categoria selecionada)</button><button class="btn" id="gBaixar">Baixar dados.js</button><button class="btn" id="gSair">Sair</button><p id="gAviso" role="alert"></p>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a'); if(!b)return; const d=b.dataset;
  if(b.className==='x')b.closest('dialog').close();
  if(d.cat){cat=d.cat;mostrar()}
  if(d.add){carrinho[d.add]=(carrinho[d.add]||0)+1;carrinhoUI()}
  if(d.menos){if(--carrinho[d.menos]<1)delete carrinho[d.menos];carrinhoUI()}
  if(d.del){if(b.textContent==='Excluir'){b.textContent='Confirmar exclusão';return}dados.produtos=dados.produtos.filter(p=>p.id!=d.del);salvar();mostrar();carrinhoUI()}
  if(b.id==='bCart'){carrinhoUI();$('dCart').showModal()}
  if(b.id==='bUser'&&!gerente)$('dUser').showModal();
  if(b.id==='entrar'){if($('senha').value!==SENHA){$('sErro').textContent='Senha incorreta. Tente de novo.';return}gerente=true;$('dUser').close();$('senha').value='';$('sErro').textContent='';barra();mostrar()}
  if(b.id==='gSair'){gerente=false;barra();mostrar()}
  if(b.id==='gNovo'){dados.produtos.unshift({id:Date.now(),nome:'Novo produto',preco:0,cat:cat==='Todos'?'Mercearia':cat,foto:''});$('busca').value='';salvar();mostrar()}
  if(b.id==='gBaixar'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['window.DADOS='+JSON.stringify({...dados,versao:Date.now()})+';'],{type:'text/javascript'}));a.download='dados.js';a.click()}
  if(b.id==='zap'){const falta=!$('nome').value.trim()||!$('end').value.trim();$('erro').textContent=falta?'Preencha seu nome e endereço.':'';if(falta)e.preventDefault()}
});
document.addEventListener('change',e=>{
  const t=e.target,d=t.dataset,achar=id=>dados.produtos.find(p=>p.id==id);
  if(d.nome){achar(d.nome).nome=t.value;salvar()}
  if(d.preco){achar(d.preco).preco=Math.max(0,+t.value||0);salvar()}
  if(t.id==='gZap'){dados.whatsapp=t.value.replace(/\D/g,'');salvar();carrinhoUI()}
  if(d.foto&&t.files[0]){const img=new Image(),u=URL.createObjectURL(t.files[0]);img.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,400/Math.max(img.width,img.height));c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);achar(d.foto).foto=c.toDataURL('image/jpeg',.75);URL.revokeObjectURL(u);salvar();mostrar()};img.src=u}
});
$('busca').oninput=mostrar;$('campos').oninput=carrinhoUI;
mostrar();carrinhoUI();
