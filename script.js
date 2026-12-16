/* =========================================================
   STEP 1: ADD YOUR REAL CONTACT DETAILS HERE
   Example: github: 'https://github.com/your-username'
   Leave a value as '' until you have it.
   ========================================================= */
const CONTACT = {
  linkedin: '',
  github: '',
  email: ''
};

const root = document.documentElement;
const header = document.getElementById('header');
const menuBtn = document.getElementById('menuBtn');
const toast = document.getElementById('toast');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

root.classList.add('js');
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Small pop-up message ---------- */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ---------- Contact links ---------- */
document.querySelectorAll('[data-contact]').forEach(link => {
  const type = link.dataset.contact;
  const value = CONTACT[type];

  if (!value) {
    link.addEventListener('click', event => {
      event.preventDefault();
      showToast('This contact detail will be added soon.');
    });
    return;
  }

  if (type === 'email') {
    link.href = 'mailto:' + value;
  } else {
    link.href = value;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.querySelector('span').textContent = value.replace(/^https?:\/\/(www\.)?/, '');
});

/* ---------- Contact form: opens the visitor's email app ---------- */
const form = document.getElementById('contactForm');

if (!CONTACT.email) {
  document.getElementById('formNote').textContent = 'The form will work once an email address is added.';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!CONTACT.email) {
    showToast('No email address has been added yet, so this cannot be sent.');
    return;
  }
  const data = new FormData(form);
  const subject = encodeURIComponent(data.get('subject'));
  const body = encodeURIComponent(
    `${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`
  );
  window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
});

/* ---------- Mobile menu ---------- */
function setMenu(open) {
  header.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.querySelectorAll('.nav-menu a, .brand').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { if (!header.contains(e.target)) setMenu(false); });

/* ---------- Scroll: progress bar, header, active nav link ---------- */
const sections = document.querySelectorAll('main section');
const navLinks = document.querySelectorAll('.nav-link');

function onScroll() {
  const max = root.scrollHeight - window.innerHeight;
  document.getElementById('progress').style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  header.classList.toggle('scrolled', window.scrollY > 20);

  let current = 'hero';
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  if (max > 0 && window.scrollY >= max - 2) current = 'contact';

  navLinks.forEach(link => link.classList.toggle('active', link.hash === '#' + current));
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

/* ---------- Fade elements in as they appear ---------- */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

/* ---------- Typing effect in the hero ---------- */
const typed = document.getElementById('typed');
const words = ['Artificial Intelligence', 'Python', 'Machine Learning', 'Web Development'];

if (!reduceMotion) {
  let word = 0;
  let length = words[0].length;
  let deleting = true;

  function type() {
    length += deleting ? -1 : 1;
    typed.textContent = words[word].slice(0, length) || '​';
    let delay = deleting ? 45 : 90;

    if (!deleting && length === words[word].length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && length === 0) {
      deleting = false;
      word = (word + 1) % words.length;
      delay = 300;
    }
    setTimeout(type, delay);
  }
  setTimeout(type, 1800);
}

/* ---------- Mouse glow on cards ---------- */
document.querySelectorAll('.spotlight').forEach(card => {
  card.addEventListener('pointermove', event => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - box.left}px`);
    card.style.setProperty('--y', `${event.clientY - box.top}px`);
  });
});

/* ---------- Project filters ---------- */
const filters = document.querySelectorAll('.filter');

// hide a filter button if no project has that status
filters.forEach(button => {
  const choice = button.dataset.filter;
  button.hidden = choice !== 'all' && !document.querySelector(`.project[data-status="${choice}"]`);
});

filters.forEach(button => {
  button.addEventListener('click', () => {
    filters.forEach(b => {
      b.classList.toggle('active', b === button);
      b.setAttribute('aria-pressed', b === button);
    });
    const choice = button.dataset.filter;
    document.querySelectorAll('.project').forEach(card => {
      card.hidden = choice !== 'all' && card.dataset.status !== choice;
      card.classList.add('visible');
    });
  });
});

/* ---------- Project pop-up ---------- */
const modal = document.getElementById('modal');

document.querySelectorAll('.project').forEach(card => {
  card.querySelector('.card-link').addEventListener('click', () => {
    document.getElementById('modalTitle').textContent = card.querySelector('h3').textContent;
    document.getElementById('modalBody').innerHTML =
      card.querySelector('p:not(.meta)').outerHTML + card.querySelector('.details').innerHTML;
    modal.showModal();
  });
});

// close when clicking the dark area outside the pop-up
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right ||
                  event.clientY < box.top || event.clientY > box.bottom;
  if (outside) modal.close();
});
