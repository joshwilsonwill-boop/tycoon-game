// main.js: boot, game loop, mouse and keyboard input, and the
// deterministic screenshot scenes (?shot=title|build|play|profit).
// The game runs on one canvas at 1280x720 with no network requests.

import { BUILDINGS, buildingById } from './buildings.js';
import {
  newGame, startGame, nextDay, endDay, buildOnSlot, upgradeSlot,
  hireStaff, updateDay, setMessage, pickDayEvent,
} from './state.js';
import { render, drawBuildMenu, W, H } from './render.js';
import { SLOT_W, SLOT_H } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

let state = newGame();
let lastTime = performance.now();
let menuRows = [];

function paint() {
  render(ctx, state);
  if (state.buildMenuOpen) {
    const rows = drawBuildMenu(ctx, state);
    if (rows) menuRows = rows;
  }
}

function slotAt(x, y) {
  for (let i = 0; i < state.slots.length; i += 1) {
    const s = state.slots[i];
    if (x >= s.x && x <= s.x + SLOT_W && y >= s.y && y <= s.y + SLOT_H) return i;
  }
  return -1;
}

function onClick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) * (W / rect.width);
  const y = (clientY - rect.top) * (H / rect.height);

  if (state.screen === 'title') {
    if (x >= W / 2 - 160 && x <= W / 2 + 160 && y >= 420 && y <= 484) startGame(state);
    paint();
    return;
  }
  if (state.screen === 'profit') {
    if (x >= 400 && x <= 620 && y >= 510 && y <= 566) { nextDay(state); paint(); return; }
    if (x >= 660 && x <= 880 && y >= 510 && y <= 566) { state = newGame(); startGame(state); paint(); return; }
    return;
  }

  if (state.buildMenuOpen) {
    for (const row of menuRows) {
      if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) {
        const slot = state.selectedSlot;
        if (buildOnSlot(state, slot, row.id)) {
          state.buildMenuOpen = false;
          state.selectedSlot = -1;
        }
        paint();
        return;
      }
    }
    state.buildMenuOpen = false;
    state.selectedSlot = -1;
    paint();
    return;
  }

  if (y >= 676 && y <= 710) {
    if (x >= 880 && x <= 1070) { hireStaff(state); paint(); return; }
    if (x >= 1080 && x <= 1260) { endDay(state); paint(); return; }
  }

  const slotIndex = slotAt(x, y);
  if (slotIndex >= 0) {
    const slot = state.slots[slotIndex];
    if (slot.building) {
      upgradeSlot(state, slotIndex);
    } else {
      state.selectedSlot = slotIndex;
      state.buildMenuOpen = true;
      setMessage(state, 'Slot ' + (slotIndex + 1) + ': pick a stall to build.');
    }
    paint();
  }
}

canvas.addEventListener('click', (e) => onClick(e.clientX, e.clientY));
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  const y = (e.clientY - rect.top) * (H / rect.height);
  state.hoverSlot = state.screen === 'play' ? slotAt(x, y) : -1;
});

document.addEventListener('keydown', (e) => {
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startGame(state); paint(); return; }
  if (state.screen === 'profit') {
    if (e.key === 'n' || e.key === 'N' || e.key === 'Enter') { nextDay(state); paint(); }
    if (e.key === 'r' || e.key === 'R') { state = newGame(); startGame(state); paint(); }
    return;
  }
  if (state.screen !== 'play') return;
  if (e.key === 'Escape') { state.buildMenuOpen = false; state.selectedSlot = -1; paint(); return; }
  if (e.key === 'n' || e.key === 'N') { endDay(state); paint(); return; }
  if (e.key === 'h' || e.key === 'H') { hireStaff(state); paint(); return; }
  const num = Number(e.key);
  if (state.buildMenuOpen && num >= 1 && num <= BUILDINGS.length) {
    const slot = state.selectedSlot;
    if (buildOnSlot(state, slot, BUILDINGS[num - 1].id)) {
      state.buildMenuOpen = false;
      state.selectedSlot = -1;
    }
    paint();
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateDay(state, dt);
  paint();
  requestAnimationFrame(frame);
}

// ---- deterministic screenshot scenes -------------------------------------
// ?shot=title|build|play|profit paints one exact scene synchronously and
// sets window.__shotReady so the capture rig knows the frame is done.

function stageShot(shot) {
  try {
    if (shot === 'title') {
      state = newGame();
    } else if (shot === 'build') {
      state = newGame();
      startGame(state);
      state.selectedSlot = 0;
      state.buildMenuOpen = true;
      buildOnSlot(state, 4, 'plantain');
      state.selectedSlot = 0;
      state.buildMenuOpen = true;
      setMessage(state, 'Slot 1: pick a stall to build. Six types, each with its own cost.');
    } else if (shot === 'play') {
      state = newGame();
      startGame(state);
      state.day = 3;
      state.dayEvent = { name: 'Festival Weekend', mult: 2.0, note: 'Music in the street. Everyone is spending.' };
      state.cash = 2480;
      state.dayIncome = 412;
      state.daySales = 14;
      state.servedTotal = 41;
      buildOnSlot(state, 0, 'plantain');
      buildOnSlot(state, 1, 'suya');
      buildOnSlot(state, 2, 'juice');
      buildOnSlot(state, 4, 'ankara');
      buildOnSlot(state, 5, 'phone');
      state.cash = 2480;
      state.staffCount = 2;
      state.staff = [
        { slot: 0, x: 120, y: 270, bob: 0, colour: '#ef4444' },
        { slot: 1, x: 390, y: 270, bob: 2, colour: '#22c55e' },
      ];
      state.customers = [
        { x: 180, y: 348, targetX: 180, targetY: 348, slotIndex: 0, speed: 60, colour: '#f97316', state: 'queue', wait: 1.2, paid: false },
        { x: 450, y: 348, targetX: 450, targetY: 348, slotIndex: 1, speed: 60, colour: '#8b5cf6', state: 'queue', wait: 2.0, paid: false },
        { x: 720, y: 348, targetX: 720, targetY: 348, slotIndex: 2, speed: 60, colour: '#06b6d4', state: 'queue', wait: 0.8, paid: false },
        { x: 120, y: 640, targetX: 180, targetY: 348, slotIndex: 0, speed: 70, colour: '#ec4899', state: 'walk', wait: 0, paid: false },
        { x: 300, y: 655, targetX: 450, targetY: 348, slotIndex: 1, speed: 70, colour: '#84cc16', state: 'walk', wait: 0, paid: false },
        { x: 700, y: 598, targetX: 720, targetY: 598, slotIndex: 4, speed: 60, colour: '#f43f5e', state: 'queue', wait: 1.5, paid: false },
        { x: 960, y: 598, targetX: 990, targetY: 598, slotIndex: 5, speed: 60, colour: '#f97316', state: 'queue', wait: 2.2, paid: false },
      ];
      state.coins = [
        { x: 180, y: 318, vy: -40, life: 0.8, value: 12 },
        { x: 450, y: 318, vy: -40, life: 0.8, value: 24 },
        { x: 720, y: 318, vy: -40, life: 0.8, value: 18 },
      ];
      state.slots[0].building.served = 9;
      state.slots[1].building.served = 7;
      state.slots[2].building.served = 6;
      state.slots[4].building.served = 5;
      state.slots[5].building.served = 4;
      setMessage(state, 'Day 3: Festival Weekend. The market is busy, stalls are earning.');
    } else if (shot === 'profit') {
      state = newGame();
      startGame(state);
      state.day = 2;
      state.dayIncome = 486;
      state.daySales = 19;
      state.staffCount = 2;
      state.cash = 1240;
      state.lastProfit = {
        day: 2, income: 486, sales: 19, wages: 200, upkeep: 42, profit: 244, cash: 1240, event: 'Market Day Rush',
      };
      state.screen = 'profit';
    } else {
      window.__shotError = 'unknown shot: ' + shot;
      return;
    }
    paint();
    window.__shotReady = true;
  } catch (err) {
    window.__shotError = String(err && err.message ? err.message : err);
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  paint();
  requestAnimationFrame(frame);
}
