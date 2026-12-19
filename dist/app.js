'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const nav = $('#nav');
const header = $('header');
const contact = $('#contact');
const estimate = $('#estimate');
const form = estimate.querySelector('form');
const fields = form.elements;
const dock = $('.dock');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.onclick = event => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
};
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width:981px)').addEventListener('change', () => toggleMenu(false));

const scopes = [
  {
    title: 'A maintenance visit',
    description: 'Take care of everyday wear before it becomes a bigger repair. A visit might include these items.',
    items: ['Replace worn weatherstripping around exterior doors.', 'Reseal gaps around windows and trim.', 'Adjust sticking doors and tighten loose hardware.'],
    action: 'Discuss a maintenance visit',
    image: 'home.webp',
    alt: 'A single-story home with painted trim'
  },
  {
    title: 'Between tenants',
    description: 'A move-out walkthrough turns a long punch list into a plan for the next move-in. Here’s what that could look like for a two-bedroom rental.',
    items: ['Patch nail holes and repair damaged corners.', 'Repaint the bedrooms and touch up baseboards.', 'Replace broken door stops and adjust cabinet hinges.'],
    action: 'Plan a make-ready',
    image: 'turnover.webp',
    alt: 'An empty rental home with freshly painted walls and wood floors'
  },
  {
    title: 'A living room repaint',
    description: 'Scuffed baseboards and a damaged wall can make the whole room look tired. Start with the surface repairs and work through the finish.',
    items: ['Protect floors and furnishings.', 'Patch damaged drywall, sand and spot-prime.', 'Paint the walls and refresh trim in the agreed colors.'],
    action: 'Discuss a repaint',
    image: 'paint.webp',
    alt: 'A painter rolling paint onto a sunlit wall'
  },
  {
    title: 'A front porch refresh',
    description: 'When the trim starts to split, a coat of paint alone won’t fix it. A targeted repair can keep the rest of the entry intact.',
    items: ['Check the extent of the damage before pricing the repair.', 'Replace damaged trim and secure loose boards.', 'Seal joints and finish the new wood to match.'],
    action: 'Discuss a construction project',
    image: 'maintenance.webp',
    alt: 'A worker fastening trim on a porch'
  }
];

const tabs = Array.from(document.querySelectorAll('[role=tab]'));
const panel = $('#scope');
let active = 0;
function showScope(index, scroll) {
  active = index;
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === index ? 0 : -1;
    tab.setAttribute('aria-selected', String(i === index));
  });
  const scope = scopes[index];
  panel.setAttribute('aria-labelledby', tabs[index].id);
  $('#work-photo').src = scope.image;
  $('#work-photo').alt = scope.alt;
  $('#job-title').textContent = scope.title;
  $('#job-description').textContent = scope.description;
  $('#tasks').replaceChildren(...scope.items.map(item => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }));
  $('#plan').textContent = scope.action;
  if (scroll) $('#services').scrollIntoView();
}
tabs.forEach((tab, index) => {
  tab.onclick = () => showScope(index, true);
  tab.onkeydown = event => {
    const next = {ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const i = (next + tabs.length) % tabs.length;
    tabs[i].focus();
    showScope(i, false);
  };
});

if ('IntersectionObserver' in window) {
  const watch = new IntersectionObserver(([entry]) => {
    dock.hidden = entry.isIntersecting;
  });
  watch.observe($('.hero .actions'));
}

function openEstimate(index) {
  if (contact.open) contact.close();
  if (index !== undefined) fields.service.selectedIndex = index;
  $('#result').textContent = '';
  estimate.showModal();
}

for (const dialog of [contact, estimate]) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
}
document.querySelectorAll('[data-contact]').forEach(b => b.onclick = () => contact.showModal());
document.querySelectorAll('[data-estimate]').forEach(b => b.onclick = () => openEstimate());
$('#plan').onclick = () => openEstimate(active);

function save(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type:'text/plain'}));
  a.download = name + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function sms(message) {
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return 'sms:+14322501127' + (apple ? '&' : '?') + 'body=' + encodeURIComponent(message);
}

const vendor = $('[data-sms]');
vendor.href = sms(vendor.dataset.sms);

function requestText() {
  return ["Hi Myles, could I get an estimate for " + fields.service.value.toLowerCase() + "?",
    fields.address.value.trim(), fields.work.value.trim()].filter(Boolean).join('\n');
}
form.oninput = () => { $('#result').textContent = ''; };
form.onsubmit = event => {
  event.preventDefault();
  $('#result').textContent = 'If your messaging app didn’t open, copy the details and text (432) 250-1127.';
  location.href = sms(requestText());
};
$('#copy').onclick = async () => {
  if (!form.reportValidity()) return;
  const text = requestText();
  try {
    await navigator.clipboard.writeText(text);
    $('#result').textContent = 'Copied. Text your request to (432) 250-1127.';
  } catch {
    $('#result').textContent = 'Copy this text for (432) 250-1127.\n' + text;
  }
};
$('#download').onclick = () => {
  if (form.reportValidity()) save('Boomerang-estimate', 'Myles Webb · (432) 250-1127\n\n' + requestText());
};

const items = [
  'Photograph each room before repairs',
  'Check locks, doors and window seals',
  'Mark drywall patches and paint touch-ups',
  'Check for leaks under sinks',
  'Test lighting and note broken hardware',
  'Walk the exterior and check trim'
];
const checks = $('#checks');
items.forEach(item => {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  label.append(input, item);
  checks.append(label);
});
checks.onchange = () => {
  $('#count').textContent = checks.querySelectorAll(':checked').length + ' of ' + items.length + ' checked';
};
checks.onchange();
$('#save').onclick = () => save('Move-out-checklist',items.map((t,i) =>
  (checks.children[i].firstChild.checked ? '[x] ' : '[ ] ') + t).join('\n'));
const value = id => Math.max(0, Number($(id).value));
$('#tools').oninput = () => {
  const total = value('#rent') * value('#days') / 30 + value('#cost');
  $('#total').textContent = 'Estimated total ' + total.toLocaleString('en-US', {style:'currency', currency:'USD'});
};
