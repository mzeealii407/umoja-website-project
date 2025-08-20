// Utility selectors
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const fmtCurrency = (n) => new Intl.NumberFormat('en-KE', {style:'currency', currency:'KES'}).format(n);

// LocalStorage keys
const LS_KEYS = { USERS: 'umj_users', CURRENT_USER: 'umj_current_user', PRODUCTS: 'umj_products', CART: 'umj_cart' };

// Dummy Data
const seedUsers = [
  { name: 'John Doe', email: 'john@example.com', password: '123456' },
  { name: 'Jane Smith', email: 'jane@example.com', password: 'password' }
];
const seedProducts = [
  { id: 1, name: 'Laptop', category: 'Electronics', price: 50000, image: 'images/laptop.jpg', description: 'High-performance laptop.' },
  { id: 2, name: 'Headphones', category: 'Electronics', price: 3000, image: 'images/headphones.jpg', description: 'Noise-cancelling headphones.' },
  { id: 3, name: 'Smartphone', category: 'Electronics', price: 35000, image: 'images/phone.jpg', description: 'Powerful smartphone with great camera.' },
  { id: 4, name: 'Backpack', category: 'Accessories', price: 2500, image: 'images/backpack.jpg', description: 'Durable everyday backpack.' },
  { id: 5, name: 'Sneakers', category: 'Fashion', price: 4200, image: 'images/sneakers.jpg', description: 'Comfy and stylish sneakers.' },
  { id: 6, name: 'Watch', category: 'Fashion', price: 8000, image: 'images/watch.jpg', description: 'Minimal wrist watch.' },
  { id: 7, name: 'Coffee Maker', category: 'Home', price: 5500, image: 'images/coffeemaker.jpg', description: 'Brew great coffee at home.' },
  { id: 8, name: 'Gaming Mouse', category: 'Electronics', price: 2200, image: 'images/mouse.jpg', description: 'Ergonomic gaming mouse.' }
];

// Storage helpers
function getUsers(){ return JSON.parse(localStorage.getItem(LS_KEYS.USERS) || '[]'); }
function setUsers(arr){ localStorage.setItem(LS_KEYS.USERS, JSON.stringify(arr)); }
function getCurrentUser(){ return JSON.parse(localStorage.getItem(LS_KEYS.CURRENT_USER) || 'null'); }
function setCurrentUser(user){ user ? localStorage.setItem(LS_KEYS.CURRENT_USER, JSON.stringify(user)) : localStorage.removeItem(LS_KEYS.CURRENT_USER); }
function getProducts(){ return JSON.parse(localStorage.getItem(LS_KEYS.PRODUCTS) || '[]'); }
function setProducts(arr){ localStorage.setItem(LS_KEYS.PRODUCTS, JSON.stringify(arr)); }
function getCart(){ return JSON.parse(localStorage.getItem(LS_KEYS.CART) || '[]'); }
function setCart(arr){ localStorage.setItem(LS_KEYS.CART, JSON.stringify(arr)); updateCartBadge(); }

// Seed dummy data on first load
(function seed(){
  if(!localStorage.getItem(LS_KEYS.USERS)) setUsers(seedUsers);
  if(!localStorage.getItem(LS_KEYS.PRODUCTS)) setProducts(seedProducts);
  if(!localStorage.getItem(LS_KEYS.CART)) setCart([]);
})();

// Header updates
function updateHeader(){
  const user = getCurrentUser();
  const chip = $('#userChip');
  if(user){
    chip.innerHTML = `<span>Hi, ${user.name.split(' ')[0]}</span> <button class="button ghost" id="logoutBtn">Logout</button>`;
    $('#logoutBtn').addEventListener('click', ()=>{ setCurrentUser(null); updateHeader(); });
  } else {
    chip.innerHTML = '<a href="login.html" class="button ghost">Login</a> <a href="signup.html" class="button">Sign up</a>';
  }
  updateCartBadge();
}
function updateCartBadge(){
  const count = getCart().reduce((sum,i)=> sum + i.qty, 0);
  $('#cartCount').textContent = count;
}

// Signup
function handleSignup(){
  const form = $('#signupForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const confirm = form.confirm.value;
    const msg = $('#signupMsg');
    if(password !== confirm){ msg.textContent = 'Passwords do not match.'; msg.className='error'; return; }
    const users = getUsers();
    if(users.some(u=> u.email === email)){ msg.textContent = 'Email already registered.'; msg.className='error'; return; }
    const user = { name, email, password };
    users.push(user); setUsers(users); setCurrentUser(user);
    location.href = 'products.html';
  });
}

// Login
function handleLogin(){
  const form = $('#loginForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const users = getUsers();
    const user = users.find(u=> u.email === email && u.password === password);
    if(!user) return alert('Invalid login');
    setCurrentUser(user);
    location.href = 'products.html';
  });
}

// Products
function renderProducts(list){
  const grid = $('#productsGrid');
  grid.innerHTML = '';
  list.forEach(p=>{
    grid.innerHTML += `
      <div class="card">
        <img src="${p.image}" alt="${p.name}">
        <div class="content">
          <strong>${p.name}</strong>
          <span class="price">${fmtCurrency(p.price)}</span>
          <p>${p.description}</p>
          <button class="button" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>`;
  });
}
function setupProductControls(){
  const all = getProducts();
  renderProducts(all);
}

// Cart
function addToCart(id){
  const p = getProducts().find(x=> x.id === id);
  const cart = getCart();
  const existing = cart.find(i=> i.id === id);
  if(existing) existing.qty++; else cart.push({ ...p, qty: 1 });
  setCart(cart);
}
function renderCart(){
  const body = $('#cartBody');
  const total = $('#cartTotal');
  let sum = 0;
  getCart().forEach((item,i)=>{
    sum += item.price * item.qty;
    body.innerHTML += `<tr><td>${item.name}</td><td>${item.qty}</td><td>${fmtCurrency(item.price*item.qty)}</td></tr>`;
  });
  total.textContent = fmtCurrency(sum);
}

// Checkout
function loadSummary(){
  const body = $('#summaryBody');
  const total = $('#summaryTotal');
  let sum = 0;
  getCart().forEach(item=>{
    sum += item.price * item.qty;
    body.innerHTML += `<tr><td>${item.name} x ${item.qty}</td><td>${fmtCurrency(item.price*item.qty)}</td></tr>`;
  });
  total.textContent = fmtCurrency(sum);
}

// Init
function initPage(){
  updateHeader();
  switch(document.body.dataset.page){
    case 'products': setupProductControls(); break;
    case 'cart': renderCart(); break;
    case 'checkout': loadSummary(); break;
    case 'login': handleLogin(); break;
    case 'signup': handleSignup(); break;
  }
}
document.addEventListener('DOMContentLoaded', initPage);