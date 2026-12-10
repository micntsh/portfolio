const form = document.getElementById('ticket-form');
const branch = document.getElementById('branch');
const dateInput = document.getElementById('visit-date');
const quantity = document.getElementById('quantity');
const review = document.getElementById('review');
const confirmButton = document.getElementById('confirm');
const confirmation = document.getElementById('confirmation');
const again = document.getElementById('again');
const instruction = document.getElementById('instruction');
const currency = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
});
const requestedBranch = new URLSearchParams(location.search).get('c');
if (Array.from(branch.options).some(option => option.value === requestedBranch)) {
  branch.value = requestedBranch;
}

const today = new Date();
const pad = number => String(number).padStart(2, '0');
dateInput.min = [today.getFullYear(), pad(today.getMonth() + 1), pad(today.getDate())].join('-');
dateInput.value = dateInput.min;

function clearReview() {
  instruction.hidden = false;
  review.hidden = true;
  confirmButton.hidden = false;
  confirmation.textContent = '';
  again.hidden = true;
}

form.addEventListener('input', clearReview);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const choice = branch.selectedOptions[0];
  const visit = new Date(dateInput.value + 'T12:00:00');
  const weekend = visit.getDay() === 0 || visit.getDay() === 6;
  const rate = Number(weekend ? choice.dataset.weekend : choice.dataset.weekday);
  const count = quantity.valueAsNumber;
  document.getElementById('place').textContent = choice.textContent;
  document.getElementById('date-label').textContent = visit.toLocaleDateString('id-ID', { dateStyle: 'full' });
  document.getElementById('items').textContent = count + ' × ' + currency.format(rate);
  document.getElementById('amount').textContent = currency.format(count * rate);
  instruction.hidden = true;
  review.hidden = false;
  confirmButton.hidden = false;
  confirmation.textContent = '';
  again.hidden = true;
  confirmButton.focus();
});

confirmButton.addEventListener('click', () => {
  confirmButton.hidden = true;
  confirmation.textContent = 'Simulasi selesai untuk ' + branch.selectedOptions[0].textContent + '. Tidak ada tiket atau tagihan yang diterbitkan.';
  again.hidden = false;
  confirmation.focus();
});

again.addEventListener('click', () => {
  clearReview();
  dateInput.focus();
});
