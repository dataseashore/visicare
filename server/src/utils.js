import dayjs from 'dayjs';

export function generatePatientId(dobISO, mobile, visitDateISO) {
  // Format: DDMMYY-last4mobile-MMYY  => e.g., 020295-7777-0825
  const dob = dayjs(dobISO);
  const visit = dayjs(visitDateISO || new Date());
  const dobPart = dob.isValid() ? dob.format('DDMMYY') : '000000';
  const mobilePart = (mobile || '').toString().slice(-4).padStart(4,'0');
  const visitPart = visit.format('MMYY');
  return `${dobPart}-${mobilePart}-${visitPart}`;
}

export function inr(n) {
  const v = Number(n || 0);
  return v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
