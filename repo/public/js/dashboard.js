// Seller dashboard ka code

// Login check
if (!getToken()) window.location.href = '/index.html';

document.getElementById('shopName').textContent = localStorage.getItem('shopName') || '';

let books = [];
let orders = [];
let editingId = null; // null = nayi book, warna edit

const booksList = document.getElementById('booksList');
const ordersList = document.getElementById('ordersList');
const bookModal = document.getElementById('bookModal');
const bookForm = document.getElementById('bookForm');

// ---------- Data load ----------
async function loadData() {
  try {
    books = await api('/api/books');
    orders = await api('/api/orders');
    showStats();
    showBooks();
    showOrders();
  } catch (err) {
    showToast(err.message, true);
  }
}

function showStats() {
  document.getElementById('statBooks').textContent = books.length;
  document.getElementById('statStock').textContent = books.reduce((sum, b) => sum + b.stock, 0);
  document.getElementById('statOut').textContent = books.filter((b) => b.stock === 0).length;
  document.getElementById('statPending').textContent = orders.filter((o) => o.status === 'Pending').length;
}

// ---------- Books ----------
function showBooks() {
  if (books.length === 0) {
    booksList.innerHTML = '<div class="empty" style="grid-column:1/-1">You have no books yet. Click "Add new book" to list your first one.</div>';
    return;
  }

  booksList.innerHTML = books
    .map((book) => {
      const image = book.images.length
        ? `<img src="${book.images[0]}" alt="${esc(book.title)}" />`
        : '📚';
      const stockBadge = book.stock === 0 ? '<span class="badge out">Out of stock</span>' : '';

      return `
        <div class="book">
          <div class="book-img">${image}</div>
          <div class="book-body">
            <h3>${esc(book.title)}</h3>
            <div class="author">by ${esc(book.author)}</div>
            <div class="price">Rs ${book.price}</div>
            <div><span class="badge">${book.condition}</span> ${stockBadge}</div>
            <div class="stock-box">
              Stock:
              <button onclick="changeStock('${book._id}', ${book.stock - 1})">−</button>
              <strong>${book.stock}</strong>
              <button onclick="changeStock('${book._id}', ${book.stock + 1})">+</button>
            </div>
            <div class="book-actions">
              <button class="btn btn-light btn-small" onclick="openForm('${book._id}')">Edit</button>
              <button class="btn btn-danger btn-small" onclick="deleteBook('${book._id}')">Delete</button>
            </div>
          </div>
        </div>`;
    })
    .join('');
}

async function changeStock(id, newStock) {
  if (newStock < 0) return;
  try {
    await api('/api/books/' + id + '/stock', { method: 'PUT', body: { stock: newStock } });
    loadData();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteBook(id) {
  if (!confirm('Delete this book?')) return;
  try {
    await api('/api/books/' + id, { method: 'DELETE' });
    showToast('Book deleted');
    loadData();
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- Add / Edit form ----------
function openForm(id) {
  bookForm.reset();
  document.getElementById('preview').innerHTML = '';
  document.getElementById('formError').classList.add('hidden');
  editingId = id || null;

  if (editingId) {
    const book = books.find((b) => b._id === id);
    document.getElementById('modalTitle').textContent = 'Edit book';
    bookForm.title.value = book.title;
    bookForm.author.value = book.author;
    bookForm.price.value = book.price;
    bookForm.stock.value = book.stock;
    bookForm.condition.value = book.condition;
    bookForm.description.value = book.description || '';
    // Purani pictures dikhao
    document.getElementById('preview').innerHTML = book.images.map((img) => `<img src="${img}" />`).join('');
  } else {
    document.getElementById('modalTitle').textContent = 'Add new book';
  }

  bookModal.classList.remove('hidden');
}

function closeForm() {
  bookModal.classList.add('hidden');
}

// Nayi chuni hui pictures ka preview
document.getElementById('imageInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files);
  document.getElementById('preview').innerHTML = files
    .map((file) => `<img src="${URL.createObjectURL(file)}" />`)
    .join('');
});

bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(bookForm); // pictures bhi isi me hain
  const url = editingId ? '/api/books/' + editingId : '/api/books';
  const method = editingId ? 'PUT' : 'POST';

  try {
    await api(url, { method, body: formData });
    closeForm();
    showToast(editingId ? 'Book updated' : 'Book added');
    loadData();
  } catch (err) {
    const box = document.getElementById('formError');
    box.textContent = err.message;
    box.classList.remove('hidden');
  }
});

// ---------- Orders ----------
function showOrders() {
  if (orders.length === 0) {
    ordersList.innerHTML = '<div class="empty">No orders yet. They will show up here when buyers order your books.</div>';
    return;
  }

  const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

  ordersList.innerHTML = `
    <div class="table-wrap">
      <table>
        <tr>
          <th>Book</th><th>Buyer</th><th>Address</th><th>Qty</th><th>Total</th><th>Date</th><th>Status</th>
        </tr>
        ${orders
          .map(
            (order) => `
          <tr>
            <td>${order.book ? esc(order.book.title) : 'Deleted book'}</td>
            <td>${esc(order.buyerName)}<br /><span class="hint">${esc(order.buyerPhone)}</span></td>
            <td>${esc(order.address)}</td>
            <td>${order.quantity}</td>
            <td>Rs ${order.totalPrice}</td>
            <td>${new Date(order.createdAt).toLocaleDateString()}</td>
            <td>
              <select onchange="changeStatus('${order._id}', this.value)">
                ${statuses.map((s) => `<option ${s === order.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </td>
          </tr>`
          )
          .join('')}
      </table>
    </div>`;
}

async function changeStatus(id, status) {
  try {
    await api('/api/orders/' + id + '/status', { method: 'PUT', body: { status } });
    showToast('Order marked as ' + status);
    loadData();
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- Buttons & Navigation ----------
document.getElementById('addBookBtn').onclick = () => openForm();
document.getElementById('cancelBtn').onclick = closeForm;

document.getElementById('logoutBtn').onclick = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('shopName');
  window.location.href = '/index.html';
};

document.querySelectorAll('.nav button').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('.nav button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('booksPage').classList.toggle('hidden', btn.dataset.page !== 'booksPage');
    document.getElementById('ordersPage').classList.toggle('hidden', btn.dataset.page !== 'ordersPage');
  };
});

loadData();
