// client/src/utils/consents/common.js
export const styles = {
  title: { fontSize: 16, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
  small: { fontSize: 9 },
};

export function buildHeader(title, data = {}) {
  const line = (label, val) => `${label}: ${val || '________'}`;
  return {
    stack: [
      { text: title, style: 'title' },
      {
        columns: [
          { text: line('Name', data.patientName), style: 'small' },
          { text: line('Reg. No', data.regNo || data.patientId), style: 'small', alignment: 'right' },
        ],
        margin: [0, 4, 0, 0],
      },
      {
        columns: [
          { text: line('Age', data.age) + (data.sex ? ` / ${data.sex}` : ''), style: 'small' },
          { text: line('Date', data.date), style: 'small', alignment: 'right' },
        ],
      },
      { text: line('Doctor', data.doctor || data.doctorName), style: 'small' },
      { canvas: [ { type: 'line', x1: 0, y1: 8, x2: 515, y2: 8, lineWidth: 0.5 } ] },
    ]
  };
}