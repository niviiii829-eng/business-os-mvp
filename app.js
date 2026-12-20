const $=id=>document.getElementById(id);
const KEY="business-os-data-v1";
const today=()=>new Date().toISOString().slice(0,10);
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
let state={shop:"",products:[],sales:[],expenses:[],language:"en"};
let editingId=null;

function load(){try{const raw=localStorage.getItem(KEY);if(raw)state={...state,...JSON.parse(raw)}}catch(e){toast("Could not read saved data.")}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2300)}
const isTe=()=>state.language==="te";
const tr=(en,te)=>isTe()?te:en;

function setLang(){document.documentElement.lang=isTe()?"te":"en";$("langBtn").textContent=isTe()?"English":"తెలుగు";document.querySelectorAll("[data-en]").forEach(el=>{el.textContent=el.dataset[state.language]||el.dataset.en});document.querySelectorAll("[data-placeholder-en]").forEach(el=>el.placeholder=el.dataset["placeholder-"+state.language]||el.dataset.placeholderEn);$("shopLabel").textContent=state.shop||tr("Your shop, organised.","మీ దుకాణం, క్రమబద్ధంగా.")}

function init(){
 load();
 setLang();
 if(!state.shop){$("setup").classList.remove("hidden")}else{$("app").classList.remove("hidden");render()}
 $("saveShop").onclick=()=>{const n=$("shopName").value.trim();if(!n){toast(tr("Enter a shop name.","దుకాణం పేరు నమోదు చేయండి."));return}state.shop=n;save();$("setup").classList.add("hidden");$("app").classList.remove("hidden");setLang()};
 $("langBtn").onclick=()=>{state.language=isTe()?"en":"te";save();setLang()};
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>go(b.dataset.page));
 document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>go(b.dataset.goto));
 $("addProductOpen").onclick=openProduct;
 $("saveProduct").onclick=null;
$("saveProduct").addEventListener("click",saveProduct);
 
 $("closeProductDialog").onclick=()=>$("productDialog").close();
 $("recordSale").onclick=recordSale;
 $("recordExpense").onclick=recordExpense;
 $("saleProduct").onchange=updateSalePrice;
 $("saleQty").oninput=updateSaleTotal;
 $("salePrice").oninput=updateSaleTotal;
 $("productSearch").oninput=renderProducts;
 $("exportBtn").onclick=exportData;
 $("backupQuick").onclick=exportData;
 $("importBtn").onclick=()=>$("restoreFile").click();
 $("restoreFile").onchange=restoreData;
 $("saleProduct").innerHTML=`<option value="">${tr("Choose a product","వస్తువును ఎంచుకోండి")}</option>`;
 render()
}

function go(page){document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));$("page-"+page).classList.remove("hidden");document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.page===page));if(page==="sales")renderSales();if(page==="products")renderProducts();if(page==="expenses")renderExpenses()}

function render(){setLang();$("helloTitle").textContent=tr("Good day","నమస్కారం")+" 👋";$("todayLabel").textContent=new Date().toLocaleDateString(isTe()?"te-IN":"en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});const d=today();$("todaySales").textContent=money(state.sales.filter(x=>x.date===d).reduce((a,x)=>a+x.total,0));$("todayExpenses").textContent=money(state.expenses.filter(x=>x.date===d).reduce((a,x)=>a+x.amount,0));$("productCount").textContent=state.products.length;$("lowStock").textContent=state.products.filter(p=>p.stock<=p.low).length;renderRecent();renderProducts();renderSales();renderExpenses();fillProductSelect()}

function renderRecent(){const entries=[...state.sales.map(x=>({...x,kind:"sale",label:x.product})),...state.expenses.map(x=>({...x,kind:"expense",label:x.title}))].sort((a,b)=>b.created-a.created).slice(0,5);const el=$("recentList");if(!entries.length){el.className="list empty";el.textContent=tr("No activity yet. Record your first sale.","ఇంకా కార్యకలాపాలు లేవు. మొదటి అమ్మకాన్ని నమోదు చేయండి.");return}el.className="list";el.innerHTML=entries.map(x=>`<div class="item"><div><strong>${esc(x.label)}</strong><small>${x.kind==="sale"?tr("Sale","అమ్మకం"):tr("Expense","ఖర్చు")} · ${new Date(x.created).toLocaleString()}</small></div><div class="right"><strong>${x.kind==="sale"?"+":"−"}${money(x.kind==="sale"?x.total:x.amount)}</strong></div></div>`).join("")}

function renderProducts(){const q=($("productSearch").value||"").toLowerCase();const arr=state.products.filter(p=>p.name.toLowerCase().includes(q));const el=$("productsList");if(!arr.length){el.className="list empty";el.textContent=tr("No products found. Add your first product.","వస్తువులు కనబడలేదు. మొదటి వస్తువును చేర్చండి.");return}el.className="list";el.innerHTML=arr.map(p=>`<div class="item"><div><strong>${esc(p.name)}</strong><small>${tr("Selling","అమ్మకం")}: ${money(p.price)} · ${tr("Cost","కొనుగోలు")}: ${money(p.cost)}</small><span class="${p.stock<=p.low?"badge":""}">${tr("Stock","నిల్వ")}: ${p.stock}${p.stock<=p.low?" · "+tr("Low stock","తక్కువ నిల్వ"):""}</span></div><div class="right"><strong>${money(p.price)}</strong><div><button class="danger" data-edit="${p.id}">${tr("Edit","మార్చు")}</button><button class="danger" data-delete="${p.id}">${tr("Delete","తొలగించు")}</button></div></div></div>`).join("");el.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openProduct(b.dataset.edit));el.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteProduct(b.dataset.delete))}

function openProduct(id){editingId=id||null;const p=state.products.find(x=>x.id===id);$("productDialogTitle").textContent=p?tr("Edit product","వస్తువును మార్చండి"):tr("Add product","వస్తువును చేర్చండి");$("pName").value=p?.name||"";$("pPrice").value=p?.price??"";$("pCost").value=p?.cost??0;$("pStock").value=p?.stock??0;$("pLow").value=p?.low??3;$("productDialog").showModal()}

function saveProduct(e){e.preventDefault();const name=$("pName").value.trim(),price=Number($("pPrice").value),cost=Number($("pCost").value),stock=Number($("pStock").value),low=Number($("pLow").value);if(!name||$("pPrice").value===""||![price,cost,stock,low].every(Number.isFinite)||price<0||cost<0||stock<0||low<0){toast(tr("Check the product details.","వస్తువు వివరాలను తనిఖీ చేయండి."));return}if(editingId){const p=state.products.find(x=>x.id===editingId);Object.assign(p,{name,price,cost,stock,low})}else state.products.push({id:uid(),name,price,cost,stock,low});$("productDialog").close();save();toast(tr("Product saved.","వస్తువు సేవ్ అయింది."))}

function deleteProduct(id){if(!confirm(tr("Delete this product? Existing sales will remain.","ఈ వస్తువును తొలగించాలా? పాత అమ్మకాలు అలాగే ఉంటాయి.")))return;state.products=state.products.filter(p=>p.id!==id);save()}

function fillProductSelect(){const select=$("saleProduct"),old=select.value;select.innerHTML=`<option value="">${tr("Choose a product","వస్తువును ఎంచుకోండి")}</option>`+state.products.map(p=>`<option value="${p.id}">${esc(p.name)} (${tr("stock","నిల్వ")}: ${p.stock})</option>`).join("");if(state.products.some(p=>p.id===old))select.value=old;updateSalePrice()}

function updateSalePrice(){const p=state.products.find(x=>x.id===$("saleProduct").value);$("salePrice").value=p?p.price:"";updateSaleTotal()}
function updateSaleTotal(){$("saleTotal").textContent=money(Number($("saleQty").value||0)*Number($("salePrice").value||0))}

function recordSale(){const p=state.products.find(x=>x.id===$("saleProduct").value),qty=Number($("saleQty").value),price=Number($("salePrice").value);if(!p){toast(tr("Choose a product first.","ముందుగా వస్తువును ఎంచుకోండి."));return}if(!Number.isInteger(qty)||qty<1||qty>p.stock){toast(tr("Quantity exceeds available stock.","అందుబాటులో ఉన్న నిల్వ కంటే పరిమాణం ఎక్కువ."));return}if(!Number.isFinite(price)||price<0){toast(tr("Enter a valid price.","సరైన ధర నమోదు చేయండి."));return}const sale={id:uid(),product:p.name,productId:p.id,qty,unitPrice:price,total:qty*price,payment:$("salePayment").value,date:today(),created:Date.now()};p.stock-=qty;state.sales.push(sale);$("saleQty").value=1;save();toast(tr("Sale recorded and stock updated.","అమ్మకం నమోదైంది, నిల్వ నవీకరించబడింది."))}

function renderSales(){const el=$("salesList"),arr=[...state.sales].sort((a,b)=>b.created-a.created).slice(0,30);if(!arr.length){el.className="list empty";el.textContent=tr("No sales yet.","ఇంకా అమ్మకాలు లేవు.");return}el.className="list";el.innerHTML=arr.map(x=>`<div class="item"><div><strong>${esc(x.product)} × ${x.qty}</strong><small>${x.date} · ${esc(x.payment)}</small></div><div class="right"><strong>${money(x.total)}</strong></div></div>`).join("")}

function recordExpense(){const title=$("expenseTitle").value.trim(),amount=Number($("expenseAmount").value);if(!title||!Number.isFinite(amount)||amount<=0){toast(tr("Enter a description and valid amount.","వివరాలు, సరైన మొత్తం నమోదు చేయండి."));return}state.expenses.push({id:uid(),title,amount,date:today(),created:Date.now()});$("expenseTitle").value="";$("expenseAmount").value="";save();toast(tr("Expense saved.","ఖర్చు సేవ్ అయింది."))}

function renderExpenses(){const el=$("expensesList"),arr=[...state.expenses].sort((a,b)=>b.created-a.created).slice(0,30);if(!arr.length){el.className="list empty";el.textContent=tr("No expenses yet.","ఇంకా ఖర్చులు లేవు.");return}el.className="list";el.innerHTML=arr.map(x=>`<div class="item"><div><strong>${esc(x.title)}</strong><small>${x.date}</small></div><div class="right"><strong>${money(x.amount)}</strong></div></div>`).join("")}

function exportData(){const blob=new Blob([JSON.stringify({...state,backupCreated:new Date().toISOString(),format:"business-os-backup-v1"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="business-os-backup-"+today()+".json";a.click();URL.revokeObjectURL(a.href);toast(tr("Backup downloaded.","బ్యాకప్ డౌన్‌లోడ్ అయింది."))}

function restoreData(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!x||!Array.isArray(x.products)||!Array.isArray(x.sales)||!Array.isArray(x.expenses)||typeof x.shop!=="string")throw Error("Invalid");if(!confirm(tr("Replace current device data with this backup?","ప్రస్తుత డేటాను ఈ బ్యాకప్‌తో మార్చాలా?")))return;state={shop:x.shop,products:x.products,sales:x.sales,expenses:x.expenses,language:x.language==="te"?"te":"en"};save();setLang();toast(tr("Backup restored.","బ్యాకప్ పునరుద్ధరించబడింది."))}catch(err){toast(tr("This backup file is not valid.","ఈ బ్యాకప్ ఫైల్ సరైనది కాదు."))}e.target.value=""};r.readAsText(f)}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

window.addEventListener("online",()=>{$("offlinePill").textContent="● Online";$("offlinePill").style.color="#16835a"});
window.addEventListener("offline",()=>{$("offlinePill").textContent="● Offline";$("offlinePill").style.color="#a66a10"});

if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

init();
