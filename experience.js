// A small example wishlist on the homepage. It does not change saved user data.
const birthday = document.querySelector('.birthday-story');
if (birthday) {
    const gifts = [...birthday.querySelectorAll('.paper-gift')];
    const budget = birthday.querySelector('#birthday-budget');
    const remaining = birthday.querySelector('#birthday-left');
    const feedback = birthday.querySelector('#birthday-feedback');
    function updateBirthday() {
        const selected = gifts.filter(gift => gift.getAttribute('aria-pressed') === 'true');
        const total = selected.reduce((sum, gift) => sum + Number(gift.dataset.price), 0);
        const left = Math.max(0, Number(budget.value) || 0) - total;
        remaining.textContent = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(left);
        remaining.classList.toggle('over-budget', left < 0);
        feedback.textContent = left < 0 ? 'A little over budget — try removing a gift.' : selected.length ? `${selected.length} gift${selected.length === 1 ? '' : 's'} picked. Sandra will be delighted!` : 'Choose a gift to get started.';
    }
    gifts.forEach(gift => gift.addEventListener('click', () => {
        const selected = gift.getAttribute('aria-pressed') === 'true';
        gift.setAttribute('aria-pressed', String(!selected));
        gift.querySelector('.gift-check').textContent = selected ? '+' : '✓';
        updateBirthday();
    }));
    budget.addEventListener('input', updateBirthday);
    birthday.querySelector('#birthday-reset').addEventListener('click', () => {
        gifts.forEach(gift => {
            gift.setAttribute('aria-pressed', 'false');
            gift.querySelector('.gift-check').textContent = '+';
        });
        budget.value = 50;
        updateBirthday();
    });
    updateBirthday();
}
