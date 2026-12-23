import '@fontsource-variable/archivo/wdth.css';
import './styles.css';
import { findLocations } from './address-suggestions.js';

/* Menu (small screens) */
const menuToggle = document.querySelector('.menu-toggle');
const siteMenu = document.querySelector('.site-menu');

function setMenu(open) {
  siteMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? 'Close' : 'Menu';
}

document.documentElement.classList.add('js');
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
siteMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteMenu.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* Thermostat */
const thermostat = document.querySelector('[data-thermostat]');

if (thermostat) {
  const slider = thermostat.querySelector('input');
  const reading = thermostat.querySelector('[data-reading]');
  const note = thermostat.querySelector('[data-note]');
  const tickGroup = thermostat.querySelector('[data-ticks]');
  const hero = thermostat.closest('.hero');
  const tickCount = 61;
  // Blue on the cool half and orange on the warm half, like the company logo.
  const colorAt = (amount) => (amount <= 0.55 ? '#3498db' : '#f28c28');

  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const amount = index / (tickCount - 1);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', '160');
    line.setAttribute('x2', '160');
    line.setAttribute('y1', '14');
    line.setAttribute('y2', '40');
    line.setAttribute('transform', `rotate(${-135 + amount * 270} 160 160)`);
    line.setAttribute('stroke', colorAt(amount));
    tickGroup.append(line);
    return line;
  });

  const update = () => {
    const degrees = Number(slider.value);
    const amount = (degrees - slider.min) / (slider.max - slider.min);
    reading.textContent = degrees;
    slider.setAttribute('aria-valuetext', `${degrees} degrees`);
    hero.style.setProperty('--glow', colorAt(amount));
    ticks.forEach((tick, index) => tick.classList.toggle('is-on', index / (tickCount - 1) <= amount + 0.001));
    if (degrees <= 71) note.textContent = 'Crisp. If your system struggles to get this low, it may need a tune-up.';
    else if (degrees <= 77) note.textContent = 'Comfortable. A healthy system holds steady here, day and night.';
    else note.textContent = 'Warm. If it feels like this with the AC running, call us any time.';
  };

  slider.addEventListener('input', update);
  update();
}

/* Dialogs share one close behavior. The browser returns focus by itself. */
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
});

/* Gallery */
const lightbox = document.querySelector('.lightbox');

if (lightbox) {
  document.querySelectorAll('.photo').forEach((button) => {
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      const target = lightbox.querySelector('img');
      target.src = source.currentSrc || source.src;
      target.alt = source.alt;
      lightbox.querySelector('p').textContent = button.querySelector('span').textContent;
      lightbox.showModal();
    });
  });
}

/* Booking form */
const form = document.querySelector('.booking-form');

if (form) {
  const fields = [...form.querySelectorAll('.field input, .field textarea')];
  const status = form.querySelector('.form-status');
  const submitButton = form.querySelector('[type="submit"]');
  const confirmation = document.querySelector('.confirmation');
  const frame = document.querySelector('.hidden-frame');
  const details = form.querySelector('#details');
  const date = form.querySelector('#date');
  const now = new Date();
  let waiting = null;

  date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const requested = new URLSearchParams(window.location.search).get('service');
  if (requested) details.value = `${requested.slice(0, 80)}: `;

  const messages = {
    'first-name': 'Enter your first name.',
    'last-name': 'Enter your last name.',
    date: 'Choose a date, today or later.',
    time: 'Choose a time.',
    'service-address': 'Enter the address where you need service.',
    details: 'Tell us what you need help with.',
  };

  function getError(field) {
    if (field.id === 'phone') {
      const digits = field.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
      return digits.length === 10 ? '' : 'Enter a 10-digit phone number, for example 321-555-0123.';
    }
    return field.value.trim() && field.checkValidity() ? '' : messages[field.id];
  }

  function showError(field) {
    const message = getError(field);
    const error = document.getElementById(`${field.id}-error`);
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return message;
  }

  form.noValidate = true;
  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) showError(field);
    });
  });

  function finish() {
    window.clearTimeout(waiting);
    waiting = null;
    submitButton.disabled = false;
  }

  form.addEventListener('submit', (event) => {
    if (waiting) {
      event.preventDefault();
      return;
    }
    const invalid = fields.filter(showError);
    if (invalid.length) {
      event.preventDefault();
      status.textContent = invalid.length === 1 ? 'One field needs your attention.' : `${invalid.length} fields need your attention.`;
      invalid[0].focus();
      return;
    }
    status.textContent = 'Sending your request…';
    waiting = window.setTimeout(() => {
      finish();
      status.textContent = 'We could not confirm that your request was sent. Please call (321) 363-1397.';
    }, 20000);
    window.setTimeout(() => {
      if (waiting) submitButton.disabled = true;
    });
  });

  // The button was disabled while sending, so return focus to it by hand.
  confirmation.addEventListener('close', () => submitButton.focus());

  // The form posts into a hidden frame, which loads once the mail service answers.
  frame.addEventListener('load', () => {
    if (!waiting) return;
    finish();
    status.textContent = '';
    form.reset();
    confirmation.showModal();
  });

  /* Address suggestions */
  const input = form.querySelector('#service-address');
  const list = document.createElement('ul');
  list.id = 'address-suggestions';
  list.className = 'suggestions';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Suggested addresses');
  list.hidden = true;
  input.after(list);
  let active = -1;

  function closeList() {
    list.hidden = true;
    active = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function choose(option) {
    input.value = option.dataset.value;
    closeList();
    if (input.hasAttribute('aria-invalid')) showError(input);
  }

  function setActive(index) {
    const options = [...list.children];
    active = (index + options.length) % options.length;
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', options[active].id);
    options[active].scrollIntoView({ block: 'nearest' });
  }

  function openList() {
    const value = input.value.trim();
    const matches = value.length < 2 ? [] : findLocations(value).slice(0, 7);
    closeList();
    if (!matches.length) return;
    list.replaceChildren(
      ...matches.map(({ location, street }, index) => {
        const cityLine = `${location.city}, FL ${location.zip}`;
        const option = document.createElement('li');
        const county = document.createElement('span');
        option.id = `address-option-${index}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.dataset.value = street ? `${street}, ${cityLine}` : cityLine;
        option.textContent = `${option.dataset.value} `;
        county.textContent = location.region;
        option.append(county);
        option.addEventListener('mousedown', (event) => {
          event.preventDefault();
          choose(option);
        });
        return option;
      }),
    );
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  input.addEventListener('input', openList);
  input.addEventListener('blur', closeList);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (list.hidden) openList();
      if (list.hidden) return;
      event.preventDefault();
      if (event.key === 'ArrowDown') setActive(active + 1);
      else setActive(active < 0 ? list.children.length - 1 : active - 1);
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      choose(list.children[active]);
    } else if (event.key === 'Escape') {
      closeList();
    }
  });
}
