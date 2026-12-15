const KEY = "elgrac-business-v1";
const emptyState = {products:[], sales:[], expenses:[]};
let state = loadState();
const $ = id => document.getElementById(id);
const money = n => `${Math.round(Number(n)||0).toLocaleString("fr-FR")} FC`;
const today = () => new Date().toISOString().slice(0,10);
function loadState(){try{return {...emptyState,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return structuredClone(emptyState)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("hidden",v.id!==name));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===name))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
function render(){
 const todays=state.sales.filter(s=>s.date===today());
 const salesToday=todays.reduce((a,s)=>a+s.total,0), profitToday=todays.reduce((a,s)=>a+s.profit,0);
 $("todaySales").textContent=money(salesToday);$("todayProfit").textContent=money(profitToday);
 $("productCount").textContent=state.products.length;
 const low=state.products.filter(p=>p.qty<=p.alert);$("lowStockCount").textContent=low.length;
 $("lowStockList").innerHTML=low.length?low.map(p=>`<div class="row"><div><strong>${esc(p.name)}</strong><small>Quantité restante : ${p.qty}</small></div><div class="right"><b>Stock faible</b></div></div>`).join(""):'<div class="empty">Aucun produit en alerte pour le moment.</div>';
 $("productList").innerHTML=state.products.length?state.products.map(p=>`<div class="row"><div><strong>${esc(p.name)}</strong><small>Achat : ${money(p.buy)} • Vente : ${money(p.sell)}<br>Stock : ${p.qty} unité(s) • Alerte à ${p.alert}</small></div><div class="right"><b>${money(p.sell)}</b><br><button class="mini-btn" data-delete-product="${p.id}">Supprimer</button></div></div>`).join(""):'<div class="empty">Aucun produit. Ajoutez votre première marchandise.</div>';
 $("saleProduct").innerHTML='<option value="">Choisir un produit</option>'+state.products.filter(p=>p.qty>0).map(p=>`<option value="${p.id}">${esc(p.name)} — ${p.qty} disponible(s)</option>`).join("");
 $("salesList").innerHTML=state.sales.length?[...state.sales].reverse().slice(0,15).map(s=>`<div class="row"><div><strong>${esc(s.name)} × ${s.qty}</strong><small>${s.date}</small></div><div class="right"><b>${money(s.total)}</b><small>Bénéfice : ${money(s.profit)}</small></div></div>`).join(""):'<div class="empty">Aucune vente enregistrée.</div>';
 $("expenseList").innerHTML=state.expenses.length?[...state.expenses].reverse().slice(0,15).map(e=>`<div class="row"><div><strong>${esc(e.description)}</strong><small>${e.date}</small></div><div class="right"><b>${money(e.amount)}</b></div></div>`).join(""):'<div class="empty">Aucune dépense enregistrée.</div>';
 const total=state.sales.reduce((a,s)=>a+s.total,0),cost=state.sales.reduce((a,s)=>a+s.cost,0),gross=total-cost,expenses=state.expenses.reduce((a,e)=>a+e.amount,0);
 $("allSales").textContent=money(total);$("costOfSales").textContent=money(cost);$("grossProfit").textContent=money(gross);$("allExpenses").textContent=money(expenses);$("netResult").textContent=money(gross-expenses);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("productForm").addEventListener("submit",e=>{e.preventDefault();const p={id:Date.now(),name:$("pName").value.trim(),buy:+$("pBuy").value,sell:+$("pSell").value,qty:+$("pQty").value,alert:+$("pAlert").value||0};if(!p.name||p.sell<p.buy){toast("Vérifiez le nom et les prix (vente ≥ achat).");return}state.products.push(p);e.target.reset();$("pAlert").value=5;save();toast("Produit ajouté.")});
$("productList").addEventListener("click",e=>{const id=Number(e.target.dataset.deleteProduct);if(id&&confirm("Supprimer ce produit ? L'historique des ventes reste conservé.")){state.products=state.products.filter(p=>p.id!==id);save();toast("Produit supprimé.")}});
function updatePreview(){const p=state.products.find(x=>x.id===+$("saleProduct").value),q=+$("saleQty").value||0;$("salePreview").textContent=p?`Total : ${money(p.sell*q)} • Bénéfice brut : ${money((p.sell-p.buy)*q)} • Stock après vente : ${p.qty-q}`:"Sélectionnez un produit pour voir le total."}
$("saleProduct").addEventListener("change",updatePreview);$("saleQty").addEventListener("input",updatePreview);
$("saleForm").addEventListener("submit",e=>{e.preventDefault();const p=state.products.find(x=>x.id===+$("saleProduct").value),q=+$("saleQty").value;if(!p||q<1){toast("Choisissez un produit et une quantité valide.");return}if(q>p.qty){toast("Stock insuffisant.");return}state.sales.push({id:Date.now(),productId:p.id,name:p.name,qty:q,total:p.sell*q,cost:p.buy*q,profit:(p.sell-p.buy)*q,date:today()});p.qty-=q;e.target.reset();$("saleQty").value=1;save();updatePreview();toast("Vente enregistrée.")});
$("expenseForm").addEventListener("submit",e=>{e.preventDefault();state.expenses.push({id:Date.now(),description:$("eDescription").value.trim(),amount:+$("eAmount").value,date:today()});e.target.reset();save();toast("Dépense ajoutée.")});
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="elgrac-business-sauvegarde.json";a.click();URL.revokeObjectURL(url);toast("Sauvegarde exportée.")});
$("resetBtn").addEventListener("click",()=>{if(confirm("Attention : toutes les données de cette application seront effacées. Continuer ?")){state=structuredClone(emptyState);save();toast("Données effacées.")}});
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
