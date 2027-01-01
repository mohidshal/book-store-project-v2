const $ = (id) => document.getElementById(id);
const content = $('content');

// XSS se bachao
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function api(url, method = 'GET', body) {
  const res = await fetch('/api/admin' + url, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401 && url !== '/login') logout();
    throw new Error(data.message);
  }
  return data;
}

function logout() {
  localStorage.removeItem('adminToken');
  location.reload();
}

const table = (heads, rows) =>
  rows.length
    ? `<div class="table"><table><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`
    : '<p>No records yet.</p>';

// Button: data attributes me request ka method, url aur body
const btn = (text, method, url, body, color = '') =>
  `<button class="${color}" data-method="${method}" data-url="${url}" data-body="${esc(JSON.stringify(body || null))}">${text}</button>`;

const blockBtns = (type, x) =>
  btn(x.isBlocked ? 'Unblock' : 'Block', 'PUT', `/${type}/${x._id}/block`, { isBlocked: !x.isBlocked }) +
  btn('Delete', 'DELETE', `/${type}/${x._id}`, null, 'red');

const bars = (title, items) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  return `<h3>${title}</h3>` + (items.map((i) =>
    `<div>${esc(i.label)}: ${i.value}<div class="bar" style="width:${(i.value / max) * 100}%"></div></div>`).join('') || '<p>No data yet.</p>');
};

const pages = {
  async dashboard() {
    const d = await api('/stats');
    return `<div class="cards">${Object.entries(d.cards).map(([k, v]) => `<div class="card">${k}<strong>${v}</strong></div>`).join('')}</div>` +
      bars('Orders by status', d.ordersByStatus) + bars('Top sellers (Rs)', d.topSellers);
  },
  async users() {
    const { list, buyers } = await api('/users');
    return table(['Name', 'Email', 'Status', 'Actions'],
      list.map((u) => [esc(u.name), esc(u.email), u.isBlocked ? 'Blocked' : 'Active', blockBtns('users', u)])) +
      '<h3>Buyers from orders</h3>' +
      table(['Name', 'Phone', 'Orders', 'Total (Rs)'], buyers.map((b) => [esc(b._id.name), esc(b._id.phone), b.orders, b.spent]));
  },
  async sellers() {
    const list = await api('/sellers');
    return table(['Shop', 'Name', 'Email', 'Books', 'Status', 'Actions'],
      list.map((s) => [esc(s.shopName), esc(s.name), esc(s.email), s.books, s.isBlocked ? 'Blocked' : 'Active', blockBtns('sellers', s)]));
  },
  async books() {
    const list = await api('/books');
    return table(['Picture', 'Title', 'Author', 'Seller', 'Price', 'Status', 'Actions'], list.map((b) => [
      b.images?.[0] ? `<img src="${esc(b.images[0])}" alt="">` : '-',
      esc(b.title), esc(b.author), esc(b.seller?.shopName), b.price, b.approval,
      btn('Approve', 'PUT', `/books/${b._id}/approval`, { approval: 'Approved' }, 'green') +
      btn('Reject', 'PUT', `/books/${b._id}/approval`, { approval: 'Rejected' }, 'red'),
    ]));
  },
  async reports() {
    const list = await api('/reports');
    return table(['Type', 'Subject', 'Message', 'By', 'Status', 'Actions'], list.map((r) => [
      r.type, esc(r.subject), esc(r.message), esc(r.reportedBy), r.status,
      (r.status === 'Open' ? btn('Resolve', 'PUT', `/reports/${r._id}/resolve`, null, 'green') : '') +
      btn('Delete', 'DELETE', `/reports/${r._id}`, null, 'red'),
    ]));
  },
};

let current = 'dashboard';
async function show(page) {
  current = page;
  document.querySelectorAll('nav [data-page]').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
  try {
    const html = await pages[page]();
    if (current === page) content.innerHTML = `<h1>${page[0].toUpperCase() + page.slice(1)}</h1>` + html;
  } catch (err) {
    content.textContent = err.message;
  }
}

document.querySelectorAll('nav [data-page]').forEach((b) => (b.onclick = () => show(b.dataset.page)));
$('logout').onclick = logout;

content.onclick = async (e) => {
  const { method, url, body } = e.target.dataset;
  if (!method || (method === 'DELETE' && !confirm('Delete this record?'))) return;
  try {
    await api(url, method, JSON.parse(body) || undefined);
    show(current);
  } catch (err) {
    alert(err.message);
  }
};

$('loginForm').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const { token } = await api('/login', 'POST', { email: $('email').value, password: $('password').value });
    localStorage.setItem('adminToken', token);
    location.reload();
  } catch (err) {
    alert(err.message);
  }
};

if (localStorage.getItem('adminToken')) {
  $('app').classList.remove('hidden');
  show('dashboard');
} else {
  $('loginForm').classList.remove('hidden');
}
