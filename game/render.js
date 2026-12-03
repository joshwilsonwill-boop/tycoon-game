// render.js: every pixel of Oja Empire, drawn procedurally on one canvas.
// No images, no fonts beyond the system stack, no network requests.

import { BUILDINGS, upgradeCost, saleValue } from './buildings.js';
import { SLOT_W, SLOT_H, DAY_LENGTH, STAFF_WAGE } from './state.js';

export const W = 1280;
export const H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align, bold) {
  ctx.fillStyle = colour;
  ctx.font = (bold ? 'bold ' : '') + size + 'px Arial, Helvetica, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPerson(ctx, x, y, colour, walk) {
  const bob = walk ? Math.sin(walk) * 2 : 0;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y - 22 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 6, y - 15 + bob, 12, 20);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(x - 6, y + 5, 5, 12);
  ctx.fillRect(x + 1, y + 5, 5, 12);
}

function drawBuildingArt(ctx, b, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  if (b.id === 'plantain') {
    ctx.fillStyle = '#f2b705';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(60 + i * 45, 105, 34, 12, -0.4 + i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#92400e';
    ctx.fillRect(20, 118, 200, 10);
  } else if (b.id === 'juice') {
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(70, 60, 46, 62);
    ctx.fillRect(124, 60, 46, 62);
    ctx.fillStyle = '#ff7a59';
    ctx.fillRect(74, 78, 38, 40);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(128, 78, 38, 40);
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(93, 60); ctx.lineTo(105, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(147, 60); ctx.lineTo(159, 34); ctx.stroke();
  } else if (b.id === 'suya') {
    ctx.fillStyle = '#44403c';
    ctx.fillRect(45, 90, 150, 14);
    ctx.fillStyle = '#b45309';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(65 + i * 38, 82, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(80 + i * 40, 70);
      ctx.quadraticCurveTo(70 + i * 40, 40, 86 + i * 40, 22);
      ctx.stroke();
    }
  } else if (b.id === 'ankara') {
    const cols = ['#7c3aed', '#db2777', '#f59e0b', '#059669'];
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.arc(48 + i * 48, 85, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(38 + i * 48, 68, 8, 34);
    }
  } else if (b.id === 'phone') {
    ctx.fillStyle = '#0c4a6e';
    roundRect(ctx, 82, 42, 76, 92, 10);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(90, 54, 60, 68);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(90, 54, 60, 18);
  } else {
    ctx.fillStyle = '#e0f2fe';
    roundRect(ctx, 60, 45, 120, 92, 8);
    ctx.fill();
    ctx.strokeStyle = '#155e75';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(120, 45); ctx.lineTo(120, 137); ctx.stroke();
    ctx.fillStyle = '#155e75';
    text(ctx, '*', 92, 80, 34, '#155e75', 'center', true);
    text(ctx, '*', 148, 80, 34, '#155e75', 'center', true);
  }
  ctx.restore();
}

export function drawHUD(ctx, state) {
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 64, W, 4);
  text(ctx, 'OJA EMPIRE', 20, 32, 26, '#fbbf24', 'left', true);
  text(ctx, 'Lagos Market Tycoon', 190, 34, 14, '#d1d5db', 'left', false);
  text(ctx, 'Cash: $' + state.cash, 430, 32, 22, '#4ade80', 'left', true);
  text(ctx, 'Day ' + state.day + ' / ' + state.dayEvent.name, 640, 32, 20, '#ffffff', 'left', true);
  text(ctx, 'Staff: ' + state.staffCount, 930, 32, 18, '#93c5fd', 'left', true);
  const left = Math.max(0, Math.ceil(DAY_LENGTH - state.dayTime));
  text(ctx, 'Day ends in ' + left + 's', 1030, 32, 16, '#fca5a5', 'left', false);
}

export function drawButtons(ctx, state) {
  const btns = [
    { id: 'hire', label: 'Hire Staff $50 + $100/day', x: 880, y: 676, w: 190, h: 34 },
    { id: 'endday', label: 'End Day (N)', x: 1080, y: 676, w: 180, h: 34 },
  ];
  for (const b of btns) {
    ctx.fillStyle = b.id === 'endday' ? '#b45309' : '#166534';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    text(ctx, b.label, b.x + b.w / 2, b.y + 18, 14, '#ffffff', 'center', true);
  }
  return btns;
}

export function drawPlot(ctx, state) {
  ctx.fillStyle = '#a16207';
  ctx.fillRect(0, 68, W, 600);
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 14; i += 1) ctx.fillRect(0, 100 + i * 44, W, 3);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 620, W, 48);
  text(ctx, 'OJA MARKET GATE', 24, 644, 16, '#fde68a', 'left', true);
  text(ctx, 'Customers walk in from the gate on the left', 260, 644, 14, '#fde68a', 'left', false);

  for (let i = 0; i < state.slots.length; i += 1) {
    const slot = state.slots[i];
    const hover = state.hoverSlot === i;
    ctx.fillStyle = slot.building ? slot.building.colour : '#fef3c7';
    ctx.globalAlpha = slot.building ? 1 : 0.55;
    roundRect(ctx, slot.x, slot.y, SLOT_W, SLOT_H, 12);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = hover ? '#ffffff' : '#78350f';
    ctx.lineWidth = hover ? 4 : 2;
    ctx.stroke();
    if (slot.building) {
      const b = slot.building;
      ctx.fillStyle = b.roof;
      roundRect(ctx, slot.x, slot.y, SLOT_W, 34, 12);
      ctx.fill();
      ctx.fillRect(slot.x, slot.y + 18, SLOT_W, 16);
      text(ctx, b.name + '  Lv ' + b.level, slot.x + 12, slot.y + 17, 15, '#ffffff', 'left', true);
      drawBuildingArt(ctx, b, slot.x, slot.y + 30, SLOT_W, SLOT_H - 30);
      text(ctx, '$' + saleValue(b) + ' per sale  -  sold ' + b.served, slot.x + 12, slot.y + SLOT_H - 28, 13, '#1f2937', 'left', true);
      text(ctx, 'Click to upgrade ($' + upgradeCost(b) + ')', slot.x + 12, slot.y + SLOT_H - 12, 12, '#1f2937', 'left', false);
    } else {
      ctx.fillStyle = '#92400e';
      text(ctx, '+ BUILD HERE', slot.x + SLOT_W / 2, slot.y + 80, 22, '#92400e', 'center', true);
      text(ctx, 'Slot ' + (i + 1) + ' - empty plot', slot.x + SLOT_W / 2, slot.y + 115, 14, '#92400e', 'center', false);
    }
  }

  for (const [idx, s] of state.staff.entries()) {
    const slot = state.slots[s.slot];
    if (!slot) continue;
    const sameSlot = state.staff.filter((o) => o.slot === s.slot).indexOf(s);
    drawPerson(ctx, slot.x + 28 + sameSlot * 30, slot.y + SLOT_H + 10, s.colour, s.bob);
  }
  for (const c of state.customers) {
    drawPerson(ctx, c.x, c.y, c.colour, c.state === 'walk' ? Date.now() / 90 : 0);
    if (c.state === 'queue') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(c.x, c.y - 38, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      text(ctx, '$', c.x, c.y - 37, 12, '#111827', 'center', true);
    }
  }
  for (const coin of state.coins) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, '+$' + coin.value, coin.x + 16, coin.y, 13, '#fef08a', 'left', true);
  }
}

export function drawBuildMenu(ctx, state) {
  if (!state.buildMenuOpen) return;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, H);
  const px = 290, py = 90, pw = 700, ph = 540;
  ctx.fillStyle = '#fffbeb';
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'BUILD ON SLOT ' + (state.selectedSlot + 1), px + pw / 2, py + 34, 26, '#92400e', 'center', true);
  text(ctx, 'Pick a stall. Keys 1 to 6 work too. Esc closes.', px + pw / 2, py + 62, 14, '#78350f', 'center', false);
  const rows = [];
  BUILDINGS.forEach((b, i) => {
    const y = py + 92 + i * 68;
    const afford = state.cash >= b.cost;
    ctx.fillStyle = afford ? '#ffffff' : '#e5e7eb';
    roundRect(ctx, px + 24, y, pw - 48, 58, 10);
    ctx.fill();
    ctx.fillStyle = b.colour;
    ctx.fillRect(px + 36, y + 10, 38, 38);
    text(ctx, (i + 1) + '. ' + b.name, px + 88, y + 20, 18, '#111827', 'left', true);
    text(ctx, b.blurb, px + 88, y + 42, 13, '#4b5563', 'left', false);
    text(ctx, 'Cost $' + b.cost + '  -  $' + b.income + '/sale', px + pw - 36, y + 29, 16, afford ? '#166534' : '#b91c1c', 'right', true);
    rows.push({ id: b.id, x: px + 24, y, w: pw - 48, h: 58 });
  });
  text(ctx, 'Your cash: $' + state.cash, px + pw / 2, py + ph - 22, 16, '#92400e', 'center', true);
  return rows;
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = '#451a03';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f59e0b';
  for (let i = 0; i < 8; i += 1) {
    const cx = 120 + i * 150;
    ctx.beginPath();
    ctx.arc(cx, 120, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 2, 120, 4, 26);
    ctx.fillStyle = i % 2 ? '#f97316' : '#f59e0b';
  }
  text(ctx, 'OJA EMPIRE', W / 2, 250, 84, '#fbbf24', 'center', true);
  text(ctx, 'A Lagos Market Tycoon', W / 2, 315, 30, '#fef3c7', 'center', false);
  text(ctx, 'Build stalls. Serve customers. Grow your market, one day at a time.', W / 2, 360, 20, '#fde68a', 'center', false);
  ctx.fillStyle = '#166534';
  roundRect(ctx, W / 2 - 160, 420, 320, 64, 12);
  ctx.fill();
  text(ctx, 'START MARKET DAY  (Enter)', W / 2, 452, 22, '#ffffff', 'center', true);
  text(ctx, 'How to play: click an empty plot, pick a stall, watch customers pay.', W / 2, 530, 16, '#fde68a', 'center', false);
  text(ctx, 'Hire staff to serve faster. Press N to end the day and see your profit.', W / 2, 558, 16, '#fde68a', 'center', false);
  text(ctx, 'Six stalls: Plantain $150 - Juice $250 - Suya $300 - Ankara $500 - Phone $600 - Cold Room $800', W / 2, 600, 15, '#ffffff', 'center', false);
  text(ctx, 'Original game. All art drawn in code. No images, no network.', W / 2, 668, 13, '#d6a419', 'center', false);
}

export function drawProfit(ctx, state) {
  const p = state.lastProfit;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, W, 6);
  text(ctx, 'DAY ' + (p ? p.day : state.day) + ' PROFIT REPORT', W / 2, 90, 40, '#fbbf24', 'center', true);
  if (p) text(ctx, p.event + ' - ' + p.sales + ' sales served', W / 2, 130, 18, '#d1d5db', 'center', false);
  const px = 340, pw = 600;
  ctx.fillStyle = '#1f2937';
  roundRect(ctx, px, 170, pw, 300, 14);
  ctx.fill();
  const rows = p ? [
    ['Income from sales', '$' + p.income, '#4ade80'],
    ['Staff wages (' + state.staffCount + ' staff)', '-$' + p.wages, '#fca5a5'],
    ['Stall upkeep', '-$' + p.upkeep, '#fca5a5'],
    ['Profit for the day', (p.profit >= 0 ? '+$' : '-$') + Math.abs(p.profit), p.profit >= 0 ? '#4ade80' : '#f87171'],
    ['Cash now', '$' + p.cash, '#ffffff'],
  ] : [];
  rows.forEach((r, i) => {
    const y = 210 + i * 52;
    if (i === 3) {
      ctx.fillStyle = '#374151';
      ctx.fillRect(px + 20, y - 26, pw - 40, 2);
    }
    text(ctx, r[0], px + 30, y, 20, '#e5e7eb', 'left', i === 3 || i === 4);
    text(ctx, r[1], px + pw - 30, y, 20, r[2], 'right', true);
  });
  ctx.fillStyle = '#166534';
  roundRect(ctx, 400, 510, 220, 56, 10);
  ctx.fill();
  text(ctx, 'NEXT DAY (N)', 510, 538, 20, '#ffffff', 'center', true);
  ctx.fillStyle = '#374151';
  roundRect(ctx, 660, 510, 220, 56, 10);
  ctx.fill();
  text(ctx, 'RESTART (R)', 770, 538, 20, '#ffffff', 'center', true);
  text(ctx, 'Tip: stalls earn more on Market Day and Festival days. Hire staff before the rush.', W / 2, 620, 15, '#9ca3af', 'center', false);
}

export function drawFooter(ctx, state) {
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 676, W, 44);
  text(ctx, state.message, 20, 698, 15, '#fde68a', 'left', false);
  text(ctx, 'Income $' + state.dayIncome + '  |  Sales ' + state.daySales + '  |  Served ' + state.servedTotal, 620, 698, 14, '#d1d5db', 'left', false);
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'profit') {
    drawProfit(ctx, state);
  } else {
    drawHUD(ctx, state);
    drawPlot(ctx, state);
    drawFooter(ctx, state);
    drawButtons(ctx, state);
    drawBuildMenu(ctx, state);
  }
}
