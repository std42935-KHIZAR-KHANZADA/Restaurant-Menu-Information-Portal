// Menu filter (DOM manipulation)
const buttons = document.querySelectorAll('[data-filter]');
buttons.forEach(btn => btn.addEventListener('click', () => {
  buttons.forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('#dishes li').forEach(li => {
    li.hidden = btn.dataset.filter !== 'all' && li.dataset.type !== btn.dataset.filter;
  });
}));

// Contact form validation
const form = document.getElementById('form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const rules = {
    name: [v => v.length >= 2, 'Enter your name (at least 2 letters).'],
    email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter an email like name@example.com.'],
    message: [v => v.length >= 10, 'Write at least 10 characters.']
  };
  let valid = true;
  for (const [id, [test, error]] of Object.entries(rules)) {
    const field = document.getElementById(id);
    const ok = test(field.value.trim());
    field.parentElement.nextElementSibling.textContent = ok ? '' : error;
    if (!ok) valid = false;
  }
  document.getElementById('status').textContent = valid
    ? 'Your message passed all checks. (Demo site: nothing is sent.)' : '';
  if (valid) form.reset();
});

// Shopping cart
const cart = {}; // dish name -> { price, qty }

function renderCart() {
  const list = document.getElementById('items');
  list.innerHTML = '';
  let total = 0, count = 0;
  for (const [name, { price, qty }] of Object.entries(cart)) {
    total += price * qty;
    count += qty;
    const li = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = `${name} x ${qty} = Rs ${(price * qty).toLocaleString()}`;
    li.append(text, cartButton('-', name, -1), cartButton('+', name, 1));
    list.append(li);
  }
  if (!count) list.innerHTML = '<li>Your cart is empty. Add a dish from the menu.</li>';
  document.getElementById('total').textContent = total.toLocaleString();
  document.getElementById('count').textContent = count;
}

function cartButton(label, name, change) {
  const b = document.createElement('button');
  b.textContent = label;
  b.setAttribute('aria-label', (change > 0 ? 'Add one ' : 'Remove one ') + name);
  b.addEventListener('click', () => changeQty(name, change));
  return b;
}

function changeQty(name, change, price) {
  if (!cart[name]) cart[name] = { price, qty: 0 };
  cart[name].qty += change;
  if (cart[name].qty <= 0) delete cart[name];
  document.getElementById('orderStatus').textContent = '';
  renderCart();
}

document.querySelectorAll('#dishes li').forEach(li => {
  const name = li.querySelector('h3').textContent;
  const price = Number(li.querySelector('span').textContent.replace(/\D/g, ''));
  const add = document.createElement('button');
  add.className = 'add';
  add.textContent = 'Add to cart';
  add.addEventListener('click', () => changeQty(name, 1, price));
  li.append(add);
});

document.getElementById('order').addEventListener('click', () => {
  const empty = Object.keys(cart).length === 0;
  if (!empty) Object.keys(cart).forEach(name => delete cart[name]);
  renderCart();
  document.getElementById('orderStatus').textContent = empty
    ? 'Add a dish before placing an order.'
    : 'Order received. (Demo site: nothing is sent or charged.)';
});

renderCart();
