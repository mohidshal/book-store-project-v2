// Ye file har page me use hoti hai - server se baat karne ka common function

function getToken() {
  return localStorage.getItem('token');
}

// url: '/api/books', options: { method, body }
async function api(url, options = {}) {
  const headers = { Authorization: 'Bearer ' + getToken() };

  // Agar body FormData (pictures) nahi hai to JSON bhejna hai
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    // Token expire ho gaya to wapis login page
    if (res.status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('shopName');
      window.location.href = '/index.html';
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

// Chota sa message dikhane ke liye
function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = 'toast' + (isError ? ' error' : '');
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// User ka likha text safe banane ke liye (XSS se bachao)
function esc(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}
