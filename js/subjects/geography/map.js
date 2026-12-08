// מפת המשימה של "גיאוגרפיה – חוקרים ארץ": רקע של מפה וקווי רוחב/אורך. המנוע מצייר מעל הרקע את האזורים והמסלול.
export const MAP = {
  positions: { 1: [96, 45], 2: [264, 115], 3: [96, 185], 4: [264, 255], 5: [96, 325], 6: [264, 395], 7: [96, 465] },
  background: `
    <defs><linearGradient id="gsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3a5a"/><stop offset="1" stop-color="#082a40"/></linearGradient>
      <radialGradient id="gglow" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffd36b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
    <rect width="360" height="520" fill="url(#gsea)"/>
    <circle cx="220" cy="250" r="150" fill="url(#gglow)"/>
    <g fill="none" stroke="#7fb7e6" stroke-width="1" opacity=".22"><path d="M0 130h360M0 260h360M0 390h360"/><path d="M90 0v520M180 0v520M270 0v520"/></g>
    <g fill="#c9a96b" opacity=".4"><path d="M250 0h110v80c-30 10-60 0-80 30s-20 70-40 110-40 40-30 90-30 80-60 120l-20 90h-30c30-60 40-130 30-190s20-110 40-160 40-120 80-170z"/><path d="M0 0h120c-20 60-40 90-30 130-40 20-60 10-90 30z" opacity=".6"/></g>
    <text x="180" y="508" class="cmp">ישראל – מיקום, גבולות ואזורים</text>
  `,
};
