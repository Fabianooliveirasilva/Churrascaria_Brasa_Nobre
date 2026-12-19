const app = document.getElementById("app");
const cartCount = document.getElementById("cartCount");
let config = null;
let cart = JSON.parse(localStorage.getItem("brasa-cart") || "[]");
let page = "home";
let selectedCategory = "all";
let orderType = "pickup";
let reservationMode = "rodizio";
let adminTab = "dashboard";
let selectedAreaId = null;

const money = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a ação.");
  return data;
}

function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2600);
}

function updateCartCount() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function saveCart() {
  localStorage.setItem("brasa-cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id) {
  const product = config.products.find(item => item.id === id);
  if (!product || !product.available) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  toast(`${product.name} adicionado ao carrinho`);
}

function navigate(nextPage) {
  page = nextPage;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

async function init() {
  config = await api("/api/config");
  updateCartCount();
  render();
}

function render() {
  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  if (page === "home") renderHome();
  if (page === "rodizio") renderRodizio();
  if (page === "cardapio") renderCatalog();
  if (page === "reservas") renderReservations();
  if (page === "cart") renderCart();
  if (page === "admin") renderAdmin();
}

function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">Churrasco em seu melhor momento</span>
        <h1>Sabor que<br><em>fica na mesa.</em></h1>
        <p>Uma experiência completa de carnes nobres, hospitalidade e tradição. Escolha como deseja viver a Brasa Nobre.</p>
        <div class="hero-actions">
          <button class="primary" data-page="reservas">Fazer uma reserva</button>
          <button class="secondary" data-page="cardapio">Ver cardápio</button>
        </div>
      </div>
      <div class="hero-image"></div>
    </section>
    <section class="section">
      <div class="section-heading">
        <div><span class="eyebrow">Como podemos atender você</span><h2>Escolha sua experiência</h2></div>
      </div>
      <div class="mode-grid">
        <article class="mode-card">
          <img src="/Fotos/5.jpeg" alt="Rodízio de carnes">
          <div><h3>Rodízio no salão</h3><p>Tradicional, completo e preparado na brasa.</p><button data-page="rodizio">Conhecer rodízio</button></div>
        </article>
        <article class="mode-card">
          <img src="/Fotos/12.jpeg" alt="À la carte">
          <div><h3>À la carte</h3><p>Peça individualmente ou receba no conforto da sua casa.</p><button data-page="cardapio">Abrir cardápio</button></div>
        </article>
      </div>
    </section>`;
}

function renderRodizio() {
  const item = config.rodizio.find(r => r.active) || config.rodizio[0];
  if (!item) {
    app.innerHTML = `<section class="page-header"><span class="eyebrow">Atendimento presencial</span><h1>Rodízio</h1></section><div class="empty">Nenhuma modalidade disponível no momento.</div>`;
    return;
  }
  const adult = item.prices.find(p => p.category.toLowerCase().includes("adult"))?.price;
  const child = item.prices.find(p => p.category.toLowerCase().includes("crian"))?.price;
  app.innerHTML = `
    <section class="page-header"><span class="eyebrow">Atendimento presencial</span><h1>Rodízio tradicional</h1></section>
    <section class="rodizio-card">
      <div>
        <span class="eyebrow">${item.name}</span>
        <h2 style="font-size:38px;margin:10px 0">Uma experiência completa</h2>
        <p style="color:var(--muted);line-height:1.7">${item.description}</p>
        <h3>O que está incluso</h3>
        <p style="color:var(--muted)">${item.includes}</p>
      </div>
      <aside class="price-box">
        <small>VALORES CONFIGURADOS</small>
        ${adult ? `<span>Adulto</span><strong>${money(adult)}</strong><small>por pessoa</small>` : ""}
        ${child ? `<div style="margin-top:18px"><span>Criança</span><strong style="font-size:30px">${money(child)}</strong></div>` : ""}
        <button class="primary" style="width:100%;margin-top:22px" data-page="reservas">Reservar mesa</button>
      </aside>
    </section>`;
}

function renderCatalog() {
  const categories = [{ id: "all", name: "Todos" }, ...config.categories];
  const filtered = selectedCategory === "all" ? config.products : config.products.filter(p => p.categoryId === selectedCategory);
  app.innerHTML = `
    <section class="page-header"><span class="eyebrow">Pedido individual</span><h1>Cardápio à la carte</h1></section>
    <section class="catalog-layout">
      <aside class="category-list">${categories.map(category => `<button class="${selectedCategory === category.id ? "active" : ""}" data-category="${category.id}">${category.name}</button>`).join("")}</aside>
      <div class="product-grid">${filtered.map(product => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}">
          <div class="product-info">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="product-bottom">
              <div><span class="price">${money(product.price)}</span><span class="unit">${product.unit}</span></div>
              ${product.available ? `<button class="add-button" data-add="${product.id}" aria-label="Adicionar ${product.name}">+</button>` : "<small>Indisponível</small>"}
            </div>
          </div>
        </article>`).join("")}</div>
    </section>`;
  app.querySelectorAll("[data-category]").forEach(button => button.onclick = () => {
    selectedCategory = button.dataset.category;
    renderCatalog();
  });
  app.querySelectorAll("[data-add]").forEach(button => button.onclick = () => addToCart(button.dataset.add));
}

function renderReservations() {
  app.innerHTML = `
    <section class="page-header"><span class="eyebrow">Presencial</span><h1>Reserve sua mesa</h1></section>
    <section class="split-layout">
      <div class="panel">
        <h2>Dados da reserva</h2>
        <form id="reservationForm">
          <div class="choice-grid" style="margin-bottom:18px">
            <button type="button" class="choice ${reservationMode === "rodizio" ? "selected" : ""}" data-mode="rodizio"><strong>Rodízio</strong><small>Experiência tradicional</small></button>
            <button type="button" class="choice ${reservationMode === "lacarte" ? "selected" : ""}" data-mode="lacarte"><strong>À la carte</strong><small>Pedido individual no salão</small></button>
          </div>
          <div class="form-grid">
            <div class="field"><label>Nome completo</label><input name="name" required></div>
            <div class="field"><label>Telefone</label><input name="phone" required></div>
            <div class="field"><label>Data</label><input name="date" type="date" required></div>
            <div class="field"><label>Horário</label><input name="time" type="time" min="${config.settings.openingTime}" max="${config.settings.closingTime}" required></div>
            <div class="field"><label>Quantidade de pessoas</label><input name="partySize" type="number" min="1" max="30" value="2" required></div>
            <div class="field"><label>Observações</label><textarea name="notes" rows="3"></textarea></div>
          </div>
          <button class="primary" style="margin-top:18px">Solicitar reserva</button>
        </form>
      </div>
      <aside class="panel">
        <h2>Atendimento</h2>
        <p><strong>${config.settings.hours}</strong></p>
        <p>Das ${config.settings.openingTime} às ${config.settings.closingTime}</p>
        <hr style="border:0;border-top:1px solid var(--line);margin:20px 0">
        <p style="color:var(--muted);font-size:13px">Sua solicitação será analisada pela equipe. A reserva só é confirmada após validação da disponibilidade e capacidade.</p>
      </aside>
    </section>`;
  app.querySelectorAll("[data-mode]").forEach(button => button.onclick = () => {
    reservationMode = button.dataset.mode;
    app.querySelectorAll("[data-mode]").forEach(choice => choice.classList.toggle("selected", choice === button));
  });
  const dateInput = app.querySelector('[name="date"]');
  dateInput.min = new Date().toISOString().slice(0, 10);
  app.querySelector("#reservationForm").onsubmit = async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    body.partySize = Number(body.partySize);
    body.mode = reservationMode;
    try {
      const reservation = await api("/api/reservations", { method: "POST", body: JSON.stringify(body) });
      event.currentTarget.reset();
      toast(`Solicitação ${reservation.id} enviada`);
    } catch (error) { toast(error.message); }
  };
}

function getCartItems() {
  return cart.map(item => ({
    ...config.products.find(product => product.id === item.id),
    quantity: item.quantity
  })).filter(Boolean);
}

function renderCart() {
  const items = getCartItems();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!selectedAreaId) selectedAreaId = config.deliveryAreas.find(a => a.active)?.id || null;
  const area = config.deliveryAreas.find(a => a.id === selectedAreaId && a.active) || config.deliveryAreas.find(a => a.active);
  const fee = orderType === "delivery" && area ? area.fee : 0;
  app.innerHTML = `
    <section class="page-header"><span class="eyebrow">Pedido online</span><h1>Seu pedido</h1></section>
    ${items.length ? `
      <section class="split-layout">
        <div>
          <div class="panel">
            <h2>Modalidade</h2>
            <div class="choice-grid">
              <button class="choice ${orderType === "pickup" ? "selected" : ""}" data-order-type="pickup"><strong>Retirada</strong><small>Retire no estabelecimento</small></button>
              <button class="choice ${orderType === "delivery" ? "selected" : ""}" data-order-type="delivery"><strong>Delivery</strong><small>Receba no seu endereço</small></button>
            </div>
          </div>
          <div class="panel" style="margin-top:16px">
            <h2>Dados do pedido</h2>
            <form id="orderForm">
              <div class="form-grid">
                <div class="field"><label>Nome</label><input name="name" required></div>
                <div class="field"><label>Telefone</label><input name="phone" required></div>
                ${orderType === "pickup" ? `<div class="field full"><label>Horário de retirada</label><input name="time" type="time" min="${config.settings.openingTime}" max="${config.settings.closingTime}" required></div>` : `
                  <div class="field"><label>Bairro / área</label><select name="areaId">${config.deliveryAreas.filter(a => a.active).map(a => `<option value="${a.id}">${a.name} — ${money(a.fee)}</option>`).join("")}</select></div>
                  <div class="field"><label>Endereço completo</label><input name="address" required></div>`}
              </div>
              <button class="primary" style="margin-top:18px">Enviar pedido demonstrativo</button>
            </form>
          </div>
        </div>
        <aside class="panel">
          <h2>Resumo</h2>
          <div class="cart-list">${items.map(item => `
            <div class="cart-item">
              <img src="${item.image}" alt="${item.name}">
              <div><strong>${item.name}</strong><br><small>${money(item.price)}</small></div>
              <div class="qty"><button data-minus="${item.id}">−</button><span>${item.quantity}</span><button data-plus="${item.id}">+</button></div>
            </div>`).join("")}</div>
          <div style="margin-top:18px">
            <div class="summary-row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
            ${orderType === "delivery" ? `<div class="summary-row"><span>Entrega</span><b>${money(fee)}</b></div>` : ""}
            <div class="summary-row total"><span>Total</span><span>${money(subtotal + fee)}</span></div>
          </div>
        </aside>
      </section>` : `<div class="panel" style="max-width:900px;margin:60px auto"><div class="empty">Seu carrinho está vazio.</div></div>`}`;
  app.querySelectorAll("[data-order-type]").forEach(button => button.onclick = () => {
    orderType = button.dataset.orderType;
    renderCart();
  });
  app.querySelector('[name="areaId"]')?.addEventListener("change", event => {
    selectedAreaId = event.target.value;
    renderCart();
  });
  app.querySelectorAll("[data-plus]").forEach(button => button.onclick = () => {
    const item = cart.find(i => i.id === button.dataset.plus);
    item.quantity += 1; saveCart(); renderCart();
  });
  app.querySelectorAll("[data-minus]").forEach(button => button.onclick = () => {
    const item = cart.find(i => i.id === button.dataset.minus);
    item.quantity -= 1;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== item.id);
    saveCart(); renderCart();
  });
  app.querySelector("#orderForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    body.type = orderType;
    body.items = cart;
    body.payment = "demo";
    try {
      const order = await api("/api/orders", { method: "POST", body: JSON.stringify(body) });
      cart = []; saveCart();
      toast(`Pedido ${order.id} recebido`);
      renderCart();
    } catch (error) { toast(error.message); }
  });
}

async function renderAdmin() {
  const data = await api("/api/admin");
  app.innerHTML = `
    <section class="admin-shell">
      <aside class="admin-nav">
        ${[
          ["dashboard","Visão geral"],["reservations","Reservas"],["orders","Pedidos"],
          ["products","Cardápio"],["rodizio","Rodízio"],["delivery","Delivery"],["settings","Configurações"]
        ].map(([id,label]) => `<button class="${adminTab === id ? "active" : ""}" data-admin-tab="${id}">${label}</button>`).join("")}
      </aside>
      <div class="admin-content">${renderAdminContent(data)}</div>
    </section>`;
  app.querySelectorAll("[data-admin-tab]").forEach(button => button.onclick = () => {
    adminTab = button.dataset.adminTab;
    renderAdmin();
  });
  bindAdminActions(data);
}

function renderAdminContent(data) {
  if (adminTab === "dashboard") {
    return `<div class="admin-toolbar"><div><span class="eyebrow">Painel administrativo</span><h1 style="margin:8px 0 0">Visão geral</h1></div></div>
      <div class="stats">
        <div class="stat"><small>Reservas</small><strong>${data.reservations.length}</strong></div>
        <div class="stat"><small>Pedidos</small><strong>${data.orders.length}</strong></div>
        <div class="stat"><small>Produtos</small><strong>${data.products.length}</strong></div>
        <div class="stat"><small>Retirada / Delivery</small><strong>${data.orders.filter(o => o.type === "delivery").length}</strong></div>
      </div>
      ${table("Últimas reservas", ["Código","Cliente","Data","Pessoas","Modalidade","Status"], data.reservations.slice(-8).reverse().map(r => [r.id,r.name,`${r.date} ${r.time}`,r.partySize,r.mode,statusSelect("reservation",r.id,r.status)]))}
      ${table("Últimos pedidos", ["Código","Tipo","Cliente","Total","Status"], data.orders.slice(-8).reverse().map(o => [o.id,o.type === "pickup" ? "Retirada" : "Delivery",o.name,money(o.total),statusSelect("order",o.id,o.status)]))}`;
  }
  if (adminTab === "reservations") return `<div class="admin-toolbar"><h1>Reservas presenciais</h1></div>${table("Todas as reservas",["Código","Cliente","Telefone","Data","Pessoas","Modalidade","Status"],data.reservations.map(r => [r.id,r.name,r.phone,`${r.date} ${r.time}`,r.partySize,r.mode,statusSelect("reservation",r.id,r.status)]))}`;
  if (adminTab === "orders") return `<div class="admin-toolbar"><h1>Pedidos</h1></div>${table("Todos os pedidos",["Código","Tipo","Cliente","Telefone","Total","Pagamento","Status"],data.orders.map(o => [o.id,o.type === "pickup" ? "Retirada" : "Delivery",o.name,o.phone,money(o.total),o.payment,statusSelect("order",o.id,o.status)]))}`;
  if (adminTab === "products") return `
    <div class="admin-toolbar"><h1>Cardápio à la carte</h1><button class="primary" id="saveProducts">Salvar cardápio</button></div>
    <div class="table-wrap"><table><thead><tr><th>Nome</th><th>Categoria</th><th>Preço</th><th>Unidade</th><th>Disponível</th></tr></thead><tbody id="productRows">${data.products.map((p,i) => `<tr><td><input data-p-field="${i}" data-field="name" value="${p.name}" style="width:160px"></td><td><select data-p-field="${i}" data-field="categoryId">${data.categories.map(c => `<option value="${c.id}" ${p.categoryId===c.id?"selected":""}>${c.name}</option>`).join("")}</select></td><td><input data-p-field="${i}" data-field="price" type="number" step="0.01" value="${p.price}" style="width:90px"></td><td><input data-p-field="${i}" data-field="unit" value="${p.unit}" style="width:90px"></td><td><input data-p-field="${i}" data-field="available" type="checkbox" ${p.available?"checked":""}></td></tr>`).join("")}</tbody></table></div>`;
  if (adminTab === "rodizio") return `
    <div class="admin-toolbar"><h1>Modalidades de rodízio</h1><button class="primary" id="saveRodizio">Salvar rodízio</button></div>
    ${data.rodizio.map((r,i)=>`<div class="panel" style="margin-bottom:12px"><div class="form-grid">
      <div class="field"><label>Nome</label><input data-r-field="${i}" data-field="name" value="${r.name}"></div>
      <div class="field"><label>Ativo</label><select data-r-field="${i}" data-field="active"><option value="true" ${r.active?"selected":""}>Sim</option><option value="false" ${!r.active?"selected":""}>Não</option></select></div>
      <div class="field full"><label>Descrição</label><textarea data-r-field="${i}" data-field="description" rows="2">${r.description}</textarea></div>
      <div class="field full"><label>Inclui</label><textarea data-r-field="${i}" data-field="includes" rows="2">${r.includes}</textarea></div>
    </div></div>`).join("")}`;
  if (adminTab === "delivery") return `
    <div class="admin-toolbar"><h1>Áreas de delivery</h1><button class="primary" id="saveAreas">Salvar áreas</button></div>
    <div class="table-wrap"><table><thead><tr><th>Área</th><th>Taxa</th><th>Prazo (min)</th><th>Ativa</th></tr></thead><tbody>${data.deliveryAreas.map((a,i)=>`<tr><td><input data-a-field="${i}" data-field="name" value="${a.name}"></td><td><input data-a-field="${i}" data-field="fee" type="number" step="0.01" value="${a.fee}"></td><td><input data-a-field="${i}" data-field="estimatedMinutes" type="number" value="${a.estimatedMinutes}"></td><td><input data-a-field="${i}" data-field="active" type="checkbox" ${a.active?"checked":""}></td></tr>`).join("")}</tbody></table></div>`;
  if (adminTab === "settings") return `
    <div class="admin-toolbar"><h1>Configurações operacionais</h1><button class="primary" id="saveSettings">Salvar configurações</button></div>
    <div class="panel"><div class="form-grid" id="settingsForm">
      ${settingsField("name","Nome",data.settings.name)}
      ${settingsField("phone","Telefone",data.settings.phone)}
      ${settingsField("address","Endereço",data.settings.address)}
      ${settingsField("hours","Dias de funcionamento",data.settings.hours)}
      ${settingsField("openingTime","Abre às",data.settings.openingTime,"time")}
      ${settingsField("closingTime","Fecha às",data.settings.closingTime,"time")}
      ${settingsField("capacity","Capacidade",data.settings.capacity,"number")}
      <div class="field"><label>Retirada habilitada</label><select name="pickupEnabled"><option value="true" ${data.settings.pickupEnabled?"selected":""}>Sim</option><option value="false" ${!data.settings.pickupEnabled?"selected":""}>Não</option></select></div>
      <div class="field"><label>Delivery habilitado</label><select name="deliveryEnabled"><option value="true" ${data.settings.deliveryEnabled?"selected":""}>Sim</option><option value="false" ${!data.settings.deliveryEnabled?"selected":""}>Não</option></select></div>
    </div></div>`;
  return "";
}

function table(title, headers, rows) {
  return `<div class="admin-toolbar"><h2 style="margin:0">${title}</h2></div><div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${headers.length}">Nenhum registro.</td></tr>`}</tbody></table></div>`;
}

function statusSelect(type, id, status) {
  const options = type === "reservation" ? ["pendente","confirmada","cancelada","concluida"] : ["recebido","preparando","pronto","a_caminho","entregue","cancelado"];
  return `<select class="status" data-status-type="${type}" data-status-id="${id}">${options.map(option=>`<option value="${option}" ${status===option?"selected":""}>${option.replaceAll("_"," ")}</option>`).join("")}</select>`;
}

function settingsField(name, label, value, type="text") {
  return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${value}"></div>`;
}

function bindAdminActions(data) {
  app.querySelectorAll("[data-status-type]").forEach(select => select.onchange = async () => {
    const type = select.dataset.statusType;
    try {
      await api(`/api/${type === "reservation" ? "reservations" : "orders"}/${select.dataset.statusId}`, { method:"PATCH", body:JSON.stringify({status:select.value}) });
      toast("Status atualizado");
    } catch (error) { toast(error.message); }
  });
  app.querySelector("#saveProducts")?.addEventListener("click", async () => {
    const products = data.products.map((product,index) => {
      const fields = app.querySelectorAll(`[data-p-field="${index}"]`);
      const next = { ...product };
      fields.forEach(field => {
        if (field.dataset.field === "available") next.available = field.checked;
        else if (field.dataset.field === "price") next.price = Number(field.value);
        else next[field.dataset.field] = field.value;
      });
      return next;
    });
    await api("/api/products",{method:"PUT",body:JSON.stringify({categories:data.categories,products})});
    config = await api("/api/config");
    toast("Cardápio atualizado");
  });
  app.querySelector("#saveRodizio")?.addEventListener("click", async () => {
    const rodizio = data.rodizio.map((item,index) => {
      const next = {...item};
      app.querySelectorAll(`[data-r-field="${index}"]`).forEach(field => {
        next[field.dataset.field] = field.dataset.field === "active" ? field.value === "true" : field.value;
      });
      return next;
    });
    await api("/api/rodizio",{method:"PUT",body:JSON.stringify(rodizio)});
    config = await api("/api/config");
    toast("Rodízio atualizado");
  });
  app.querySelector("#saveAreas")?.addEventListener("click", async () => {
    const areas = data.deliveryAreas.map((area,index) => {
      const next = {...area};
      app.querySelectorAll(`[data-a-field="${index}"]`).forEach(field => {
        if (field.dataset.field === "active") next.active = field.checked;
        else if (field.dataset.field === "fee") next.fee = Number(field.value);
        else if (field.dataset.field === "estimatedMinutes") next.estimatedMinutes = Number(field.value);
        else next[field.dataset.field] = field.value;
      });
      return next;
    });
    await api("/api/delivery-areas",{method:"PUT",body:JSON.stringify(areas)});
    config = await api("/api/config");
    toast("Áreas atualizadas");
  });
  app.querySelector("#saveSettings")?.addEventListener("click", async () => {
    const body = {};
    app.querySelectorAll("#settingsForm [name]").forEach(field => {
      if (field.name === "capacity") body[field.name] = Number(field.value);
      else if (field.name === "pickupEnabled" || field.name === "deliveryEnabled") body[field.name] = field.value === "true";
      else body[field.name] = field.value;
    });
    await api("/api/settings",{method:"PUT",body:JSON.stringify(body)});
    config = await api("/api/config");
    toast("Configurações atualizadas");
  });
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-page]");
  if (button) navigate(button.dataset.page);
});

init().catch(error => {
  app.innerHTML = `<div class="empty"><h2>Não foi possível carregar o sistema</h2><p>${error.message}</p></div>`;
});
