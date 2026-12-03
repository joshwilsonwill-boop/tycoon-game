// state.js: the whole game state for Oja Empire, plus the rules that
// move money, customers and days. No drawing lives here.

import { BUILDINGS, buildingById, saleValue, serviceTime, upgradeCost } from './buildings.js';

export const DAY_LENGTH = 75;
export const START_CASH = 1000;
export const STAFF_WAGE = 100;
export const STAFF_HIRE_COST = 50;

export const DAY_EVENTS = [
  { name: 'Market Day Rush', mult: 1.5, note: 'Crowds pour in from the bus park.' },
  { name: 'Festival Weekend', mult: 2.0, note: 'Music in the street. Everyone is spending.' },
  { name: 'Rainy Morning', mult: 0.7, note: 'Rain keeps shoppers home until noon.' },
  { name: 'Quiet Tuesday', mult: 0.9, note: 'A slow day. Loyal customers still come.' },
  { name: 'Payday Friday', mult: 1.3, note: 'Salaries landed. Pockets are full.' },
];

export const SLOT_POSITIONS = [
  { x: 90, y: 150 }, { x: 360, y: 150 }, { x: 630, y: 150 }, { x: 900, y: 150 },
  { x: 90, y: 400 }, { x: 360, y: 400 }, { x: 630, y: 400 }, { x: 900, y: 400 },
];

export const SLOT_W = 240;
export const SLOT_H = 190;

export function newGame() {
  return {
    screen: 'title',
    cash: START_CASH,
    day: 1,
    dayTime: 0,
    dayEvent: DAY_EVENTS[0],
    slots: SLOT_POSITIONS.map((p) => ({ x: p.x, y: p.y, building: null })),
    customers: [],
    staff: [],
    coins: [],
    selectedSlot: -1,
    buildMenuOpen: false,
    staffCount: 0,
    dayIncome: 0,
    daySales: 0,
    dayWages: 0,
    dayUpkeep: 0,
    lastProfit: null,
    message: 'Welcome to Oja Market. Click an empty plot to build.',
    messageTime: 0,
    spawnTimer: 0,
    servedTotal: 0,
    hoverSlot: -1,
    startedAt: Date.now(),
  };
}

export function builtCount(state) {
  return state.slots.filter((s) => s.building).length;
}

export function openStalls(state) {
  return state.slots.filter((s) => s.building);
}

export function canAfford(state, cost) {
  return state.cash >= cost;
}

// Buy a building on an empty slot. Returns true when the build lands.
export function buildOnSlot(state, slotIndex, typeId) {
  const slot = state.slots[slotIndex];
  if (!slot || slot.building) return false;
  const type = buildingById(typeId);
  if (!type) return false;
  if (!canAfford(state, type.cost)) {
    setMessage(state, 'Not enough cash for ' + type.name + '.');
    return false;
  }
  state.cash -= type.cost;
  slot.building = {
    id: type.id,
    name: type.name,
    short: type.short,
    cost: type.cost,
    income: type.income,
    service: type.service,
    upkeep: type.upkeep,
    colour: type.colour,
    roof: type.roof,
    blurb: type.blurb,
    level: 1,
    busyUntil: 0,
    served: 0,
  };
  state.dayUpkeep += 0;
  setMessage(state, type.name + ' built for $' + type.cost + '. Customers are coming.');
  return true;
}

// Raise a stall one level. Income rises, upkeep rises with it.
export function upgradeSlot(state, slotIndex) {
  const slot = state.slots[slotIndex];
  if (!slot || !slot.building) return false;
  const cost = upgradeCost(slot.building);
  if (!canAfford(state, cost)) {
    setMessage(state, 'Upgrade costs $' + cost + '. Save a little more.');
    return false;
  }
  state.cash -= cost;
  slot.building.level += 1;
  slot.building.upkeep = Math.round(slot.building.upkeep * 1.3);
  setMessage(state, slot.building.name + ' is now level ' + slot.building.level + '.');
  return true;
}

export function hireStaff(state) {
  if (builtCount(state) === 0) {
    setMessage(state, 'Build a stall first, then hire staff to run it.');
    return false;
  }
  if (!canAfford(state, STAFF_HIRE_COST)) {
    setMessage(state, 'Hiring costs $' + STAFF_HIRE_COST + ' up front.');
    return false;
  }
  state.cash -= STAFF_HIRE_COST;
  state.staffCount += 1;
  const stall = openStalls(state)[(state.staffCount - 1) % openStalls(state).length];
  state.staff.push({
    slot: state.slots.indexOf(stall),
    x: stall.x + 30 + (state.staffCount % 3) * 40,
    y: stall.y + 120,
    bob: Math.random() * 6,
    colour: ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b'][state.staffCount % 4],
  });
  setMessage(state, 'Hired a market hand. Service is faster now.');
  return true;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageTime = 4;
}

export function pickDayEvent(day) {
  return DAY_EVENTS[(day * 7 + 3) % DAY_EVENTS.length];
}

// Close the day: wages and upkeep come out, profit is recorded.
export function endDay(state) {
  const wages = state.staffCount * STAFF_WAGE;
  const upkeep = openStalls(state).reduce((sum, s) => sum + s.building.upkeep, 0);
  const profit = state.dayIncome - wages - upkeep;
  state.cash -= wages + upkeep;
  state.dayWages = wages;
  state.dayUpkeep = upkeep;
  state.lastProfit = {
    day: state.day,
    income: state.dayIncome,
    sales: state.daySales,
    wages,
    upkeep,
    profit,
    cash: state.cash,
    event: state.dayEvent.name,
  };
  state.customers = [];
  state.coins = [];
  state.screen = 'profit';
  state.buildMenuOpen = false;
  state.selectedSlot = -1;
  return state.lastProfit;
}

export function nextDay(state) {
  state.day += 1;
  state.dayTime = 0;
  state.dayEvent = pickDayEvent(state.day);
  state.dayIncome = 0;
  state.daySales = 0;
  state.dayWages = 0;
  state.dayUpkeep = 0;
  state.screen = 'play';
  setMessage(state, 'Day ' + state.day + ': ' + state.dayEvent.name + '. ' + state.dayEvent.note);
}

export function startGame(state) {
  state.screen = 'play';
  state.dayEvent = pickDayEvent(1);
  setMessage(state, 'Day 1: ' + state.dayEvent.name + '. Click an empty plot to build.');
}

// Spawn one customer heading for a random open stall.
export function spawnCustomer(state, now) {
  const stalls = openStalls(state);
  if (stalls.length === 0) return;
  const slot = stalls[Math.floor(Math.random() * stalls.length)];
  const palette = ['#f97316', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f43f5e'];
  state.customers.push({
    x: 40,
    y: 640 + Math.random() * 30,
    targetX: slot.x + 90 + (Math.random() * 60 - 30),
    targetY: slot.y + SLOT_H + 8,
    slotIndex: state.slots.indexOf(slot),
    speed: 55 + Math.random() * 40,
    colour: palette[Math.floor(Math.random() * palette.length)],
    state: 'walk',
    wait: 0,
    paid: false,
  });
}

// Move customers, serve them, pay out. Called every frame with dt seconds.
export function updateCustomers(state, dt, now) {
  const stalls = state.slots;
  for (const c of state.customers) {
    if (c.state === 'walk') {
      const dx = c.targetX - c.x;
      const dy = c.targetY - c.y;
      const dist = Math.hypot(dx, dy);
      const step = c.speed * dt;
      if (dist <= step) {
        c.x = c.targetX;
        c.y = c.targetY;
        c.state = 'queue';
        c.wait = 0;
      } else {
        c.x += (dx / dist) * step;
        c.y += (dy / dist) * step;
      }
    } else if (c.state === 'queue') {
      const slot = stalls[c.slotIndex];
      const b = slot && slot.building;
      if (!b) { c.state = 'leave'; continue; }
      c.wait += dt;
      const serve = serviceTime(b, state.staffCount);
      if (c.wait >= serve) {
        const value = Math.round(saleValue(b) * state.dayEvent.mult);
        state.cash += value;
        state.dayIncome += value;
        state.daySales += 1;
        state.servedTotal += 1;
        b.served += 1;
        state.coins.push({ x: c.x, y: c.y - 20, vy: -70, life: 0.9, value });
        c.state = 'leave';
        c.paid = true;
      }
    } else if (c.state === 'leave') {
      c.x += 90 * dt;
      c.y += 30 * dt;
      if (c.x > 1300 || c.y > 740) c.gone = true;
    }
  }
  state.customers = state.customers.filter((c) => !c.gone);
  for (const coin of state.coins) {
    coin.y += coin.vy * dt;
    coin.vy += 120 * dt;
    coin.life -= dt;
  }
  state.coins = state.coins.filter((c) => c.life > 0);
  for (const s of state.staff) s.bob += dt * 3;
}

export function updateDay(state, dt) {
  if (state.screen !== 'play') return;
  state.dayTime += dt;
  if (state.messageTime > 0) state.messageTime -= dt;
  const stalls = builtCount(state);
  if (stalls > 0) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const base = 2.6 - Math.min(1.4, stalls * 0.18) - Math.min(0.8, state.staffCount * 0.15);
      state.spawnTimer = Math.max(0.7, base / state.dayEvent.mult);
      spawnCustomer(state, Date.now());
    }
  }
  updateCustomers(state, dt, Date.now());
  if (state.dayTime >= DAY_LENGTH) endDay(state);
}

export { BUILDINGS };
