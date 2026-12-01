// WishMake: sample data and browser-only state. No server or real authentication.
const initial = {
    lists: [
        {
            id: 'holiday',
            name: 'Christmas wishes',
            occasion: 'Christmas',
            description: 'Little things for a cosy season.',
            gifts: [
                {
                    id: 'g1',
                    name: 'Everyday headphones',
                    description: 'Wireless headphones in a neutral colour.',
                    price: 79,
                    category: 'Tech',
                    reserved: false
                }, {
                    id: 'g2',
                    name: 'Ceramic coffee set',
                    description: 'Two handmade mugs for slow mornings.',
                    price: 32,
                    category: 'Home',
                    reserved: false
                }, {
                    id: 'g3',
                    name: 'Weekend workshop',
                    description: 'A pottery class for two.',
                    price: 55,
                    category: 'Experience',
                    reserved: false
                }
            ]
        }, {
            id: 'birthday',
            name: 'Birthday ideas',
            occasion: 'Birthday',
            description: 'A few favourites.',
            gifts: [
                {
                    id: 'g4',
                    name: 'Canvas tote',
                    description: 'A simple everyday bag.',
                    price: 24,
                    category: 'Style',
                    reserved: false
                }, {
                    id: 'g5',
                    name: 'Reading lamp',
                    description: 'Warm light for evening reading.',
                    price: 45,
                    category: 'Home',
                    reserved: false
                }
            ]
        }
    ],
    limit: 150,
    name: 'Guest',
    theme: 'blue'
};
let state;
try {
    state = JSON.parse(localStorage.getItem('wishmake-v1')) || initial;
}
catch (e) {
    state = initial;
}
const $ = s => document.querySelector(s), money = n => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(n), id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Escape user-entered strings before inserting them into HTML.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function save() {
    try {
        localStorage.setItem('wishmake-v1', JSON.stringify(state));
    }
    catch (e) {
        notify('Browser storage is unavailable; changes last only on this page.');
    }
}
function notify(s) {
    $('#notice').textContent = s;
}
function all() {
    return state.lists.flatMap(l => l.gifts);
}
function stat(label, value) {
    return `<article class="card"><p>${label}</p><div class="stat">${value}</div></article>`;
}
const page = document.body.dataset.page;
document.body.dataset.theme = state.theme;
document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === page + '.html')
        a.setAttribute('aria-current', 'page');
});
$('.menu').addEventListener('click', () => {
    let open = $('.navlinks').classList.toggle('open');
    $('.menu').setAttribute('aria-expanded', open);
});
const icons = { Tech: '◉', Home: '⌂', Style: '✿', Experience: '✦' };
function giftCard(g, actions) {
    return `<article class="card">\
<div class="giftart" aria-hidden="true">${icons[g.category] || '✳'}</div>\
<span class="tag">${esc(g.category)} · ${g.reserved ? 'Reserved' : 'Available'}</span>\
<h3>${esc(g.name)}</h3>\
<p>${esc(g.description)}</p>\
<div class="price">${money(g.price)}</div>\
<div class="actions">${actions}</div>\
</article>`;
}
if (page === 'dashboard')
    $('#stats').innerHTML = stat('My wishlists', state.lists.length) + stat('Gift ideas', all().length)
        + stat('Reserved gifts', all().filter(g => g.reserved).length);
if (page === 'wishlists')
    $('#lists').innerHTML = state.lists.map(l => `<article class="card">\
<span class="symbol">♡</span>\
<span class="tag">${esc(l.occasion)}</span>\
<h3>${esc(l.name)}</h3>\
<p>${esc(l.description)}</p>\
<p>${l.gifts.length} gifts</p>\
<a class="button" href="wishlist.html?id=${encodeURIComponent(l.id)}">Open list</a>\
</article>`).join('');
if (page === 'create')
    $('#listform').addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target), l = {
            id: id(),
            name: f.get('name'),
            occasion: f.get('occasion'),
            description: f.get('description'),
            gifts: []
        };
        state.lists.push(l);
        save();
        location.href = 'wishlist.html?id=' + l.id;
    });
if (page === 'wishlist') {
    const list = state.lists.find(l => l.id === new URLSearchParams(location.search).get('id')) || state.lists[0];
    let editing = null;
    $('#listtitle').textContent = list.name;
    $('#listdescription').textContent = list.description;
    const form = $('#giftform');
    function render() {
        $('#ownedgifts').innerHTML = list.gifts.map(g => giftCard(g, `<button data-edit="${esc(g.id)}">Edit</button>\
<button class="secondary" data-delete="${esc(g.id)}">Delete</button>`)).join('')
            || '<p>No gifts yet. Add your first idea above.</p>';
    }
    function reset() {
        editing = null;
        form.reset();
        $('#formtitle').textContent = 'Add a gift';
        $('#cancel').hidden = true;
    }
    form.addEventListener('submit', e => {
        e.preventDefault();
        let f = new FormData(form), g = {
            id: editing || id(),
            name: f.get('name'),
            description: f.get('description'),
            price: Number(f.get('price')),
            category: f.get('category'),
            reserved: false
        };
        if (editing) {
            let i = list.gifts.findIndex(x => x.id === editing);
            g.reserved = list.gifts[i].reserved;
            list.gifts[i] = g;
        }
        else
            list.gifts.push(g);
        save();
        reset();
        render();
        notify('Gift saved.');
    });
    $('#cancel').onclick = reset;
    $('#ownedgifts').onclick = e => {
        let b = e.target.closest('button');
        if (!b)
            return;
        let g = list.gifts.find(x => x.id === (b.dataset.edit || b.dataset.delete));
        if (!g)
            return;
        if (b.dataset.edit) {
            editing = g.id;
            ['name', 'description', 'price', 'category'].forEach(k => form.elements[k].value = g[k]);
            $('#formtitle').textContent = 'Edit gift';
            $('#cancel').hidden = false;
            form.scrollIntoView({ behavior: 'smooth' });
        }
        else if (confirm('Delete this gift?')) {
            list.gifts = list.gifts.filter(x => x.id !== g.id);
            if (editing === g.id)
                reset();
            save();
            render();
            notify('Gift deleted.');
        }
    };
    $('#share').onclick = async () => {
        let url = new URL('discover.html', location.href);
        url.searchParams.set('shared', JSON.stringify(list));
        try {
            await navigator.clipboard.writeText(url.href);
            notify('Snapshot link copied.');
        }
        catch (e) {
            prompt('Copy this snapshot link', url.href);
        }
    };
    render();
}
if (page === 'discover') {
    let source = all();
    let raw = new URLSearchParams(location.search).get('shared');
    if (raw) {
        try {
            let l = JSON.parse(raw);
            if (!Array.isArray(l.gifts))
                throw Error();
            source = l.gifts.filter(g => typeof g.name === 'string' && typeof g.id === 'string' && Number.isFinite(g.price) && g.price >= 0).map(g => ({ ...g, id: 'shared-' + g.id }));
            notify('Viewing a shared snapshot. Reservations remain local.');
            let shared = state.lists.find(l => l.id === 'shared-demo');
            if (!shared) {
                shared = {
                    id: 'shared-demo',
                    name: 'Imported gift ideas',
                    occasion: 'Other',
                    description: 'Local snapshot',
                    gifts: []
                };
                state.lists.push(shared);
            }
            source = source.map(g => {
                let old = shared.gifts.find(x => x.id === g.id);
                if (old)
                    return old;
                shared.gifts.push(g);
                return g;
            });
            save();
        }
        catch (e) {
            notify('Invalid shared link; showing local gifts.');
        }
    }
    function render() {
        let q = $('#search').value.toLowerCase(), cat = $('#category').value, max = $('#maxprice').value, st = $('#status').value;
        let filtered = source.filter(g => g.name.toLowerCase().includes(q) && (cat === 'All' || g.category === cat)
            && (max === '' || g.price <= Number(max))
            && (st === 'All' || (st === 'Reserved') === g.reserved));
        $('#resultcount').textContent = filtered.length + ' gifts found';
        $('#discovergifts').innerHTML = filtered.map(g => giftCard(g, `<button data-reserve="${esc(g.id)}" ${g.reserved ? 'disabled' : ''}>${g.reserved ? 'Reserved' : 'Reserve gift'}</button>`)).join('')
            || '<p>No gifts match these filters.</p>';
    }
    $('.filters').addEventListener('input', render);
    $('#discovergifts').onclick = e => {
        let b = e.target.closest('[data-reserve]');
        if (!b || b.disabled)
            return;
        let g = source.find(x => x.id === b.dataset.reserve);
        g.reserved = true;
        save();
        render();
        notify('Gift reserved in this browser.');
    };
    render();
}
if (page === 'budget') {
    const f = $('#budgetform');
    f.elements.limit.value = state.limit;
    function render() {
        let gifts = all().filter(g => g.reserved), total = gifts.reduce((sum, g) => sum + g.price, 0), remaining = state.limit - total;
        $('#budgetstats').innerHTML = stat('Spending limit', money(state.limit)) + stat('Reserved total', money(total))
            + stat('Remaining', money(remaining));
        $('#progress').value = state.limit ? Math.min(100, total / state.limit * 100) : total ? 100 : 0;
        $('#budgetmessage').textContent = remaining < 0 ? 'Over budget by ' + money(-remaining) : 'You have ' + money(remaining) + ' left to spend.';
        $('#reserved').innerHTML = gifts.map(g => `<div class="rowitem">\
<span>${esc(g.name)} · ${money(g.price)}</span>\
<button class="secondary" data-release="${esc(g.id)}">Release</button>\
</div>`).join('')
            || '<p>No reserved gifts yet. <a href="discover.html">Browse gifts</a>.</p>';
    }
    f.onsubmit = e => {
        e.preventDefault();
        state.limit = Number(f.elements.limit.value);
        save();
        render();
    };
    $('#reserved').onclick = e => {
        let b = e.target.closest('[data-release]');
        if (b) {
            all().find(g => g.id === b.dataset.release).reserved = false;
            save();
            render();
        }
    };
    render();
}
if ($('.auth'))
    $('.auth').onsubmit = e => {
        e.preventDefault();
        if (e.target.elements.name) {
            state.name = e.target.elements.name.value;
            save();
        }
        location.href = 'dashboard.html';
    };
if (page === 'profile') {
    let f = $('#profileform');
    f.elements.name.value = state.name;
    f.elements.theme.value = state.theme;
    f.onsubmit = e => {
        e.preventDefault();
        state.name = f.elements.name.value;
        state.theme = f.elements.theme.value;
        document.body.dataset.theme = state.theme;
        save();
        notify('Preferences saved.');
    };
}
if (page === 'contact')
    $('#contactform').onsubmit = e => {
        e.preventDefault();
        notify('Form validated. No message was sent.');
        e.target.reset();
    };
// Progressive enhancement: motion, device preview, and footer navigation.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.device-section').forEach(section => {
    const stage = section.querySelector('.device-stage');
    const captions = {
        both: 'Responsive layouts, designed together.',
        desktop: 'Desktop: a wider dashboard with side-by-side overview cards.',
        mobile: 'Mobile: stacked content and compact controls for smaller screens.'
    };
    section.querySelectorAll('[data-device]').forEach(button => {
        button.addEventListener('click', () => {
            stage.dataset.view = button.dataset.device;
            section.querySelectorAll('[data-device]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            section.querySelector('#device-caption').textContent = captions[button.dataset.device];
        });
    });
});
document.querySelector('.back-top')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' }));
if (!reducedMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-ready');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}
// Scroll progress drives the gift lid and keeps the animation reversible.
const cinema = document.querySelector('.cinema');
if (cinema) {
    const unwrap = cinema.querySelector('.unwrap');
    let manual = false, opened = false, queued = false;
    function paintGift(progress) {
        const p = Math.max(0, Math.min(1, progress));
        cinema.style.setProperty('--open', p);
        cinema.style.setProperty('--lift', `${-128 * p}px`);
        cinema.style.setProperty('--rise', `${-78 * p}px`);
        cinema.style.setProperty('--turn', `${-13 * p}deg`);
        cinema.style.setProperty('--reveal', p);
    }
    function updateGift() {
        queued = false;
        if (manual || reducedMotion)
            return;
        const distance = Math.max(120, cinema.offsetHeight - cinema.querySelector('.cinema-sticky').offsetHeight);
        paintGift(-cinema.getBoundingClientRect().top / distance);
    }
    unwrap.addEventListener('click', () => {
        manual = true;
        opened = !opened;
        paintGift(opened ? 1 : 0);
        unwrap.innerHTML = opened ? 'Close the gift <span>↘</span>' : 'Unwrap the surprise <span>↗</span>';
        unwrap.setAttribute('aria-pressed', String(opened));
    });
    unwrap.setAttribute('aria-pressed', 'false');
    if (!reducedMotion) {
        window.addEventListener('scroll', () => {
            if (!queued) {
                queued = true;
                requestAnimationFrame(updateGift);
            }
        }, { passive: true });
        window.addEventListener('resize', updateGift);
        updateGift();
    }
    else {
        paintGift(1);
        opened = true;
        unwrap.setAttribute('aria-pressed', 'true');
        unwrap.innerHTML = 'Close the gift <span>↘</span>';
    }
}
// Occasion planning: sorted dates and persistent browser state.
if (page === 'calendar') {
    state.events ||= [
        {
            id: 'sample-event',
            name: 'Christmas Day',
            date: '2026-12-25',
            notes: 'Plan gifts before the holidays.'
        }
    ];
    const form = $('#eventform');
    function renderEvents() {
        $('#events').innerHTML = state.events.slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => `<article class="event-row">\
<div class="date-tile">${esc(e.date.slice(8))}<small>${esc(new Date(e.date + 'T12:00:00').toLocaleString('en-IE', { month: 'short', year: 'numeric' }))}</small>\
</div>\
<div>\
<h3>${esc(e.name)}</h3>\
<p>${esc(e.notes)}</p>\
</div>\
<button class="secondary" data-remove-event="${esc(e.id)}">Remove</button>\
</article>`).join('')
            || '<p>No occasions yet. Add one above.</p>';
    }
    form.onsubmit = e => {
        e.preventDefault();
        const f = new FormData(form);
        state.events.push({ id: id(),
            name: f.get('name'),
            date: f.get('date'),
            notes: f.get('notes') });
        save();
        form.reset();
        renderEvents();
        notify('Occasion added.');
    };
    $('#events').onclick = e => {
        const b = e.target.closest('[data-remove-event]');
        if (b) {
            state.events = state.events.filter(x => x.id !== b.dataset.removeEvent);
            save();
            renderEvents();
            notify('Occasion removed.');
        }
    };
    renderEvents();
}
if (page === 'guide') {
    $('#faqsearch').oninput = e => {
        const q = e.target.value.toLowerCase();
        let count = 0;
        document.querySelectorAll('#faqs details').forEach(d => {
            d.hidden = !d.textContent.toLowerCase().includes(q);
            if (!d.hidden)
                count++;
        });
        $('#faqcount').textContent = count + ' matching answers';
    };
}
