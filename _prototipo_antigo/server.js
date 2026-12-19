const http = require("http");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const DATA_FILE = path.join(ROOT, "data.json");

const seed = {
  settings: {
    name: "Churrascaria Brasa Nobre",
    phone: "(00) 00000-0000",
    address: "Endereço a confirmar",
    hours: "Terça a domingo",
    openingTime: "11:30",
    closingTime: "23:00",
    pickupEnabled: true,
    deliveryEnabled: true,
    capacity: 120
  },
  rodizio: [
    {
      id: "rodizio-clasico",
      name: "Rodízio Tradicional",
      description: "Cortes tradicionais, buffet completo e acompanhamentos.",
      active: true,
      days: ["terça", "quarta", "quinta", "sexta", "sábado", "domingo"],
      prices: [
        { category: "Adulto", price: 89.9 },
        { category: "Criança", price: 44.9 }
      ],
      includes: "Carnes nobres, buffet de saladas e acompanhamentos"
    }
  ],
  categories: [
    { id: "carnes", name: "Carnes" },
    { id: "acompanhamentos", name: "Acompanhamentos" },
    { id: "bebidas", name: "Bebidas" }
  ],
  products: [
    { id: "picanha", name: "Picanha na brasa", description: "Fatias grelhadas no ponto escolhido.", categoryId: "carnes", price: 99, unit: "porção", available: true, image: "/Fotos/12.jpeg" },
    { id: "costela", name: "Costela premium", description: "Costela assada lentamente.", categoryId: "carnes", price: 78, unit: "porção", available: true, image: "/Fotos/14.jpeg" },
    { id: "linguica", name: "Linguiça artesanal", description: "Linguiça preparada na chapa.", categoryId: "carnes", price: 42, unit: "porção", available: true, image: "/Fotos/10.jpeg" },
    { id: "farofa", name: "Farofa especial", description: "Farofa crocante da casa.", categoryId: "acompanhamentos", price: 18, unit: "porção", available: true, image: "/Fotos/11.jpeg" },
    { id: "batata", name: "Batata rústica", description: "Batata dourada com ervas.", categoryId: "acompanhamentos", price: 24, unit: "porção", available: true, image: "/Fotos/13.jpeg" },
    { id: "bebida", name: "Refrigerante", description: "Refrigerante gelado.", categoryId: "bebidas", price: 9, unit: "unidade", available: true, image: "/Fotos/18.jpeg" }
  ],
  deliveryAreas: [
    { id: "centro", name: "Centro", fee: 8, estimatedMinutes: 45, active: true }
  ],
  reservations: [],
  orders: []
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, value) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Corpo da requisição muito grande"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error("JSON inválido")); }
    });
  });
}

function isWithinHours(settings, time) {
  if (!time) return false;
  return time >= settings.openingTime && time <= settings.closingTime;
}

function publicData(data) {
  return {
    settings: data.settings,
    rodizio: data.rodizio,
    categories: data.categories,
    products: data.products,
    deliveryAreas: data.deliveryAreas
  };
}

async function handleApi(req, res, url) {
  const data = readData();
  if (req.method === "GET" && url.pathname === "/api/config") {
    return sendJson(res, 200, publicData(data));
  }
  if (req.method === "GET" && url.pathname === "/api/admin") {
    return sendJson(res, 200, data);
  }
  if (req.method === "PUT" && url.pathname === "/api/settings") {
    const body = await readBody(req);
    data.settings = { ...data.settings, ...body };
    writeData(data);
    return sendJson(res, 200, data.settings);
  }
  if (req.method === "POST" && url.pathname === "/api/reservations") {
    const body = await readBody(req);
    const partySize = Number(body.partySize);
    if (!body.name || !body.phone || !body.date || !body.time || !body.mode || partySize < 1) {
      return sendJson(res, 400, { error: "Preencha todos os dados da reserva." });
    }
    if (!isWithinHours(data.settings, body.time)) {
      return sendJson(res, 400, { error: "Horário fora do funcionamento." });
    }
    const occupied = data.reservations
      .filter(r => r.date === body.date && r.time === body.time && r.status !== "cancelada")
      .reduce((sum, r) => sum + Number(r.partySize), 0);
    if (occupied + partySize > data.settings.capacity) {
      return sendJson(res, 409, { error: "Capacidade insuficiente para este horário." });
    }
    const reservation = {
      id: randomUUID().slice(0, 8),
      name: body.name,
      phone: body.phone,
      date: body.date,
      time: body.time,
      partySize,
      mode: body.mode,
      notes: body.notes || "",
      status: "pendente",
      createdAt: new Date().toISOString()
    };
    data.reservations.push(reservation);
    writeData(data);
    return sendJson(res, 201, reservation);
  }
  if (req.method === "PATCH" && /^\/api\/reservations\/[^/]+$/.test(url.pathname)) {
    const id = url.pathname.split("/").pop();
    const body = await readBody(req);
    const reservation = data.reservations.find(r => r.id === id);
    if (!reservation) return sendJson(res, 404, { error: "Reserva não encontrada." });
    reservation.status = body.status || reservation.status;
    writeData(data);
    return sendJson(res, 200, reservation);
  }
  if (req.method === "POST" && url.pathname === "/api/orders") {
    const body = await readBody(req);
    const type = body.type;
    if (!["pickup", "delivery"].includes(type)) return sendJson(res, 400, { error: "Tipo de pedido inválido." });
    if (type === "pickup" && !data.settings.pickupEnabled) return sendJson(res, 400, { error: "Retirada indisponível." });
    if (type === "delivery" && !data.settings.deliveryEnabled) return sendJson(res, 400, { error: "Delivery indisponível." });
    if (!body.name || !body.phone || !Array.isArray(body.items) || body.items.length === 0) {
      return sendJson(res, 400, { error: "Dados do pedido incompletos." });
    }
    if (type === "pickup" && (!body.time || !isWithinHours(data.settings, body.time))) {
      return sendJson(res, 400, { error: "Horário de retirada fora do funcionamento." });
    }
    let deliveryFee = 0;
    let deliveryArea = null;
    if (type === "delivery") {
      if (!body.address) return sendJson(res, 400, { error: "Informe o endereço de entrega." });
      deliveryArea = data.deliveryAreas.find(a => a.id === body.areaId && a.active);
      if (!deliveryArea) return sendJson(res, 400, { error: "Área de entrega inválida." });
      deliveryFee = deliveryArea.fee;
    }
    let subtotal = 0;
    try {
      for (const item of body.items) {
        const product = data.products.find(p => p.id === item.id && p.available);
        if (!product) return sendJson(res, 400, { error: `Produto indisponível: ${item.id}` });
        const quantity = Number(item.quantity);
        if (!Number.isInteger(quantity) || quantity < 1) return sendJson(res, 400, { error: "Quantidade inválida." });
        subtotal += product.price * quantity;
      }
    } catch (error) {
      return sendJson(res, 400, { error: error.message });
    }
    const orderItems = body.items.map(item => {
      const product = data.products.find(p => p.id === item.id);
      return { id: product.id, name: product.name, price: product.price, quantity: Number(item.quantity) };
    });
    const order = {
      id: randomUUID().slice(0, 8).toUpperCase(),
      type,
      name: body.name,
      phone: body.phone,
      address: body.address || null,
      areaId: body.areaId || null,
      time: body.time || null,
      items: orderItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: "recebido",
      payment: body.payment || "na_entrega",
      createdAt: new Date().toISOString()
    };
    data.orders.push(order);
    writeData(data);
    return sendJson(res, 201, order);
  }
  if (req.method === "PATCH" && /^\/api\/orders\/[^/]+$/.test(url.pathname)) {
    const id = url.pathname.split("/").pop();
    const body = await readBody(req);
    const order = data.orders.find(o => o.id === id);
    if (!order) return sendJson(res, 404, { error: "Pedido não encontrado." });
    order.status = body.status || order.status;
    writeData(data);
    return sendJson(res, 200, order);
  }
  if (req.method === "PUT" && url.pathname === "/api/rodizio") {
    const body = await readBody(req);
    data.rodizio = body;
    writeData(data);
    return sendJson(res, 200, data.rodizio);
  }
  if (req.method === "PUT" && url.pathname === "/api/products") {
    const body = await readBody(req);
    data.categories = body.categories;
    data.products = body.products;
    writeData(data);
    return sendJson(res, 200, { categories: data.categories, products: data.products });
  }
  if (req.method === "PUT" && url.pathname === "/api/delivery-areas") {
    const body = await readBody(req);
    data.deliveryAreas = body;
    writeData(data);
    return sendJson(res, 200, data.deliveryAreas);
  }
  return sendJson(res, 404, { error: "Endpoint não encontrado." });
}

function serveStatic(req, res, url) {
  let relative = decodeURIComponent(url.pathname);
  if (relative === "/") relative = "/public/index.html";
  const filePath = path.normalize(path.join(ROOT, relative));
  if (!filePath.startsWith(ROOT + path.sep)) return sendJson(res, 403, { error: "Acesso negado." });
  fs.readFile(filePath, (error, content) => {
    if (error) return sendJson(res, 404, { error: "Arquivo não encontrado." });
    const ext = path.extname(filePath).toLowerCase();
    const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".png": "image/png" };
    res.writeHead(200, { "Content-Type": `${types[ext] || "application/octet-stream"}; charset=utf-8` });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) await handleApi(req, res, url);
    else serveStatic(req, res, url);
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Erro interno." });
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Brasa Nobre rodando em http://localhost:${PORT}`);
});
