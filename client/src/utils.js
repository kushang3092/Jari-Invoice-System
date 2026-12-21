// Same rules as the server (server/src/utils/calc.js). The server recalculates on save.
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
  return [crore && three(crore) + ' Crore', lakh && two(lakh) + ' Lakh', thousand && two(thousand) + ' Thousand', rest && three(rest)]
    .filter(Boolean)
    .join(' ');
};

export function amountInWords(amount) {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  return `Rupees ${toWords(rupees)}${paise ? ` and ${toWords(paise)} Paise` : ''} Only`;
}

export function calcTotals(items) {
  const rows = items.map((i) => ({ ...i, total: round2((Number(i.quantity) || 0) * (Number(i.rate) || 0)) }));
  const taxable = round2(rows.reduce((s, r) => s + r.total, 0));
  const cgst = round2(taxable * 0.025);
  const sgst = round2(taxable * 0.025);
  const igst = round2(cgst + sgst);
  const totalAmount = round2(taxable + igst);
  return { items: rows, taxable, cgst, sgst, igst, totalAmount, amountInWords: amountInWords(totalAmount) };
}

export const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB').replaceAll('/', '-');

const STATES = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand',
  '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim',
  '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura',
  '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra & Nagar Haveli and Daman & Diu',
  '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
  '34': 'Puducherry', '35': 'Andaman & Nicobar', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh',
};
// Place of supply comes from the first two digits of the party's GST number
export const placeOfSupply = (gst = '') => {
  const code = gst.slice(0, 2);
  return STATES[code] ? `${code}-${STATES[code]}` : '';
};
