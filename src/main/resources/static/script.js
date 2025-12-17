/* script.js - dom selection, events, fetch, localStorage, modal */

// ---------- NAV MENU TOGGLE (mobile) ----------
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.querySelector('.links');

menuBtn?.addEventListener('click', () => {
  if (navLinks.style.display === 'block') navLinks.style.display = '';
  else navLinks.style.display = 'block';
});

// ---------- HERO BUTTON (DOM update + style) ----------
const cta = document.getElementById('cta');
const heroTitle = document.getElementById('heroTitle');

cta.addEventListener('click', () => {
  heroTitle.textContent = 'Hello — You changed this!';
  heroTitle.style.color = '#0b5fff';
  // tiny animation
  heroTitle.animate([{ transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 300 });
});

// ---------- IMAGE MODAL (click any card image) ----------
const modal = document.getElementById('imgModal');
const modalImg = document.getElementById('modalImg');
const modalClose = document.getElementById('modalClose');

document.querySelectorAll('.card-img').forEach(img => {
  img.addEventListener('click', (e) => {
    const src = e.currentTarget.getAttribute('src');
    modalImg.src = src.replace('400x200', '800x400'); // show larger if available
    modal.classList.remove('hidden');
  });
});
modalClose.addEventListener('click', () => modal.classList.add('hidden'));
// click outside to close
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

// ---------- FETCH USERS (fetch demo + render) ----------
const loadBtn = document.getElementById('loadUsers');
const usersList = document.getElementById('usersList');

loadBtn.addEventListener('click', async () => {
  loadBtn.disabled = true;
  loadBtn.textContent = 'Loading...';
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/users');
    if (!res.ok) throw new Error('Network error');
    const users = await res.json();
    usersList.innerHTML = users.map(u => `<li>${u.name} — <small>${u.email}</small></li>`).join('');
  } catch (err) {
    usersList.innerHTML = `<li>Error loading users</li>`;
    console.error(err);
  } finally {
    loadBtn.disabled = false;
    loadBtn.textContent = 'Load Users';
  }
});

// ---------- TODO APP (localStorage) ----------
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');

let todos = JSON.parse(localStorage.getItem('todos_v1') || '[]');
renderTodos();

const todoError = document.getElementById('todoError');

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text === "") {
     todoError.textContent = "*Required";
     return;
  }

  todoError.textContent = "";
  todos.push({ id: Date.now(), text, done: false });
  todoInput.value = '';
  saveAndRender();
});

function saveAndRender() {
  localStorage.setItem('todos_v1', JSON.stringify(todos));
  renderTodos();
}

function renderTodos() {
  if (!todoList) return;
  todoList.innerHTML = todos.map(t => `
    <li class="todo-item" data-id="${t.id}">
      <div>
        <input type="checkbox" ${t.done ? 'checked' : ''} class="todo-check">
        <span class="text" style="${t.done ? 'text-decoration:line-through; opacity:0.6' : ''}">${escapeHtml(t.text)}</span>
        <p class="delete-error"></p>
      </div>
      <div>
        <button class="btn small delete">Delete</button>
      </div>
    </li>
  `).join('');

  // attach listeners
  document.querySelectorAll('.todo-item').forEach(li => {
    const id = Number(li.dataset.id);
    li.querySelector('.delete').addEventListener('click', () => {
      const errorMsg = li.querySelector('.delete-error');
      const isChecked = li.querySelector('.todo-check').checked;

      if (!isChecked) {
        errorMsg.textContent = "*Please check the box before deleting.";
        return;
      }

      // clear error if deleting after checking
      errorMsg.textContent = "";

      // proceed with delete
      todos = todos.filter(t => t.id !== id);
      saveAndRender();
    });


  });
}

// small helper to avoid XSS when rendering user strings
function escapeHtml(str) {
  return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

// ---------- CONTACT FORM VALIDATION (simple) ----------
const contactForm = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();

  if (name.length < 2) return showMsg('Please enter a valid name (min 2 chars).', true);
  if (!validateEmail(email)) return showMsg('Please enter a valid email address.', true);
  if (message.length < 10) return showMsg('Message should be at least 10 characters.', true);

  // pretend to send...
  showMsg('Thanks! Your message was sent (demo).', false);
  contactForm.reset();
});

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showMsg(text, isError) {
  formMsg.textContent = text;
  formMsg.style.color = isError ? '#ef4444' : '#16a34a';
  setTimeout(() => formMsg.textContent = '', 4000);
}
