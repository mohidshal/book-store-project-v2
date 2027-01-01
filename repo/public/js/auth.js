// Login aur Register page ka code

// Agar pehle se login hai to seedha dashboard
if (getToken()) window.location.href = '/dashboard.html';

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Login <-> Register switch
document.getElementById('showRegister').onclick = () => {
  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
};
document.getElementById('showLogin').onclick = () => {
  registerForm.classList.add('hidden');
  loginForm.classList.remove('hidden');
};

// Token aur seller info save karke dashboard kholna
function saveAndGo(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('shopName', data.seller.shopName);
  window.location.href = '/dashboard.html';
}

function showError(id, message) {
  const box = document.getElementById(id);
  box.textContent = message;
  box.classList.remove('hidden');
}

// LOGIN
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value,
      },
    });
    saveAndGo(data);
  } catch (err) {
    showError('loginError', err.message);
  }
});

// REGISTER
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: document.getElementById('regName').value,
        shopName: document.getElementById('regShop').value,
        email: document.getElementById('regEmail').value,
        phone: document.getElementById('regPhone').value,
        password: document.getElementById('regPassword').value,
      },
    });
    saveAndGo(data);
  } catch (err) {
    showError('registerError', err.message);
  }
});
