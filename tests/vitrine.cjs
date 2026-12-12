const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const elements=new Map(),clicks=[];
function node(){
  const inside=new Map();
  return {
    querySelector(key){if(!inside.has(key))inside.set(key,node());return inside.get(key)},
    childNodes:[],cloneNode:node,
    setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
    addEventListener(k,v){this[k]=v},
    replaceChildren(...kids){this.childNodes=kids}
  };
}
function get(key){if(!elements.has(key))elements.set(key,node());return elements.get(key)}
const context={
  document:{querySelector:get,querySelectorAll:()=>[],getElementById:get,createElement:node},
  catalogoReferencia:false,abrirCheckout:(item,plan)=>clicks.push(plan)
};
vm.createContext(context);
vm.runInContext(html.slice(html.indexOf('const vipTemplate='),html.indexOf('async function carregarVitrine()')),context);
const displayed=name=>vm.runInContext('displayGenre('+JSON.stringify(name)+')',context);
function show(data){
  context.data=data;
  vm.runInContext('currentVisual=data.visual||{};configureStoreHeader(data);renderOffers(data)',context);
}
const basic={precos:{vip1m:1499,vip3m:3500,combo5:1000,combo7:1500}};
show(basic);
assert.equal(get('.vip-plans').childNodes.length,2);
assert.equal(get('.combo-posters').childNodes.length,2);
const data={...basic,ofertas:[
 {unidade:'meses',codigo:'vip_dplay_1m',quantidade:1,centavos:1499,ativo:false},
 {unidade:'dias',codigo:'vip_dplay_7d',quantidade:7,centavos:895},
 {unidade:'creditos',codigo:'combo_extra_12',quantidade:12,centavos:2000},
],visual:{
 generos:{'Família':'Familiar'},imagens:{vip:'/catalogo/arte-dplay/vip?v=1',logo:'/catalogo/arte-dplay/logo?v=2',
 vip_dplay_7d:'/catalogo/arte-dplay/vip_dplay_7d?v=3',banner:'/catalogo/arte-dplay/banner?v=4'},
 textos:{nome:'Marca',aviso:'<Teste>',suporte:'suporte_teste',catalogo:'Séries'}
}};
show(data);
assert.equal(get('aviso-loja').textContent,'<Teste>');
assert.equal(get('.shop-brand strong').textContent,'Marca');
assert.equal(get('banner-promocional').querySelector('img').src,'/dplay-api/catalogo/arte-dplay/banner?v=4');
assert.equal(displayed('Família'),'Familiar');
assert.equal(displayed('Drama'),'Drama');
assert.equal(get('.vip-plans').childNodes.length,1);
const plan=get('.vip-plans').childNodes[0];
assert.match(plan['aria-label'],/7 dias por R\$\s8,95/);
plan.click();
assert.equal(clicks[0].codigo,'vip_dplay_7d');
assert.equal(clicks[0].centavos,895);
assert.equal(clicks[0].capa,'/dplay-api/catalogo/arte-dplay/vip_dplay_7d?v=3');
assert.equal(get('.combo-posters').childNodes[0].href,'./carteira.html#pacote-combo_extra_12');
context.catalogoReferencia=true;context.showActiveOffers();
assert.equal(get('combos').hidden,true);
assert.equal(get('grupo-vip').hidden,true);
context.catalogoReferencia=false;
show({...basic,ofertas:[]});
assert.equal(get('combos').hidden,true);
assert.equal(get('grupo-vip').hidden,true);
assert.equal(displayed('Família'),'Família');
assert.equal(get('aviso-loja').hidden,true);
console.log('Vitrine DPlay validada com preços antigos, planos novos, pausas, imagens, textos e gêneros.');
