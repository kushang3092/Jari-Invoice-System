const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const two = (n) => (n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : ''));
const three = (n) =>
  (n >= 100 ? ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? two(n % 100) : '');

const toWords = (n) => {
  if (n === 0) return 'Zero';
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  return [
    crore && three(crore) + ' Crore',
    lakh && two(lakh) + ' Lakh',
    thousand && two(thousand) + ' Thousand',
    rest && three(rest),
  ]
    .filter(Boolean)
    .join(' ');
};

// Indian numbering: 91980 -> "Rupees Ninety One Thousand Nine Hundred Eighty Only"
export function amountInWords(amount) {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  return `Rupees ${toWords(rupees)}${paise ? ` and ${toWords(paise)} Paise` : ''} Only`;
}

// Total = taxable + 5% tax. IGST (5%) is simply CGST + SGST shown together, so it is not added twice.
export function calcTotals(items) {
  const rows = items.map((i) => ({ ...i, total: round2((Number(i.quantity) || 0) * (Number(i.rate) || 0)) }));
  const taxable = round2(rows.reduce((s, r) => s + r.total, 0));
  const cgst = round2(taxable * 0.025);
  const sgst = round2(taxable * 0.025);
  const igst = round2(cgst + sgst);
  const totalAmount = round2(taxable + igst);
  return { items: rows, taxable, cgst, sgst, igst, totalAmount, amountInWords: amountInWords(totalAmount) };
}
