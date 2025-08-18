import PDFDocument from 'pdfkit';
import dayjs from 'dayjs';
import fs from 'fs';
import path from 'path';

function amountInWords(num) {
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const n = Math.round(Number(num||0));
  if (n === 0) return 'Zero Rupees Only';
  function inWords(n){
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n/10)] + (n%10 ? ' ' + a[n%10] : '');
    if (n < 1000) return a[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' + inWords(n%100) : '');
    if (n < 100000) return inWords(Math.floor(n/1000)) + ' Thousand ' + inWords(n%1000);
    if (n < 10000000) return inWords(Math.floor(n/100000)) + ' Lakh ' + inWords(n%100000);
    return inWords(Math.floor(n/10000000)) + ' Crore ' + inWords(n%10000000);
  }
  return inWords(n).trim() + ' Rupees Only';
}

export async function streamBillPDF(res, { hospital, patient, bill, items, saveToPath }) {
  const doc = new PDFDocument({ margin: 36, size: 'A4' });

  // also save to disk if path provided
  if (saveToPath) {
    fs.mkdirSync(path.dirname(saveToPath), { recursive: true });
    const fileStream = fs.createWriteStream(saveToPath);
    doc.pipe(fileStream);
  }

  doc.pipe(res);

  const blue = '#0a6dd9';
  doc
    .fontSize(16).fillColor(blue).text(hospital?.name || 'Visicare Eye Hospital', { align:'left' })
    .moveDown(0.2)
    .fontSize(9).fillColor('black').text(hospital?.address || '', { align:'left' })
    .moveDown(0.5)
    .fontSize(12).fillColor(blue).text('BILL OF SUPPLY', { align:'right' })
    .moveTo(36, 90).lineTo(559, 90).stroke(blue);

  // Bill meta
  doc.fontSize(9).fillColor('black');
  const metaTop = 100;
  doc.text(`Bill No: ${bill.bill_no}`, 36, metaTop);
  doc.text(`Bill Date: ${dayjs(bill.date).format('DD/MM/YYYY HH:mm')}`, 36, metaTop+12);
  doc.text(`Patient: ${patient?.name || ''}`, 300, metaTop);
  doc.text(`Patient ID: ${patient?.patient_id || ''}`, 300, metaTop+12);
  doc.text(`Phone: ${patient?.mobile || ''}`, 300, metaTop+24);

  // Table header
  let y = 150;
  doc.fillColor(blue).fontSize(10).text('Description', 36, y);
  doc.text('Qty', 360, y, { width:40, align:'right' });
  doc.text('Rate', 410, y, { width:60, align:'right' });
  doc.text('Disc%', 470, y, { width:40, align:'right' });
  doc.text('Total', 510, y, { width:60, align:'right' });
  doc.moveTo(36, y+14).lineTo(559, y+14).stroke(blue);

  // Rows
  y += 20;
  doc.fontSize(9).fillColor('black');
  let sub=0, discount=0;
  items.forEach((it) => {
    const qty = Number(it.qty||1);
    const rate = Number(it.rate||0);
    const line = qty*rate;
    const discAmt = Math.round(line * Number(it.discount_pct||0)/100 * 100)/100;
    sub += line; discount += discAmt;
    const totalLine = line - discAmt;

    doc.text(it.description || ('Service #' + (it.service_id || '')), 36, y, { width:300 });
    doc.text(qty.toString(), 360, y, { width:40, align:'right' });
    doc.text(rate.toFixed(2), 410, y, { width:60, align:'right' });
    doc.text((it.discount_pct||0).toString(), 470, y, { width:40, align:'right' });
    doc.text(totalLine.toFixed(2), 510, y, { width:60, align:'right' });
    y += 16;
  });

  doc.moveTo(36, y+2).lineTo(559, y+2).stroke(blue);
  y += 12;
  const net = sub - discount;

  doc.fontSize(10);
  doc.text('Subtotal', 400, y, { width:100, align:'right' });
  doc.text(sub.toFixed(2), 510, y, { width:60, align:'right' });
  y += 14;
  doc.text('Discount', 400, y, { width:100, align:'right' });
  doc.text(('-' + discount.toFixed(2)), 510, y, { width:60, align:'right' });
  y += 14;
  doc.fillColor(blue).fontSize(12).text('Net Payable', 380, y, { width:120, align:'right' });
  doc.text(net.toFixed(2), 510, y, { width:60, align:'right' });

  y += 24;
  doc.fillColor('black').fontSize(9).text('Amount in words: ' + amountInWords(net), 36, y, { width:440 });
  y += 36;

  doc.fontSize(8).fillColor('#666').text('Disclaimer: Electronic mode of payment options are prominently displayed & offered to the customer against this invoice.', 36, y, { width:523 });
  doc.end();
}
