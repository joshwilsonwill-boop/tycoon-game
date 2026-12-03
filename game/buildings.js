// buildings.js: the six building types of Oja Empire.
// Each type has its own cost, income per sale, service time, colour and
// silhouette, so a stall is readable at a glance on the plot.

export const BUILDINGS = [
  {
    id: 'plantain',
    name: 'Plantain Stand',
    short: 'Plantain',
    cost: 150,
    income: 12,
    service: 2.2,
    upkeep: 5,
    colour: '#f2b705',
    roof: '#d97706',
    blurb: 'Cheap and quick. Fried plantain sells itself.',
  },
  {
    id: 'juice',
    name: 'Juice Bar',
    short: 'Juice Bar',
    cost: 250,
    income: 18,
    service: 2.6,
    upkeep: 8,
    colour: '#ff7a59',
    roof: '#e11d48',
    blurb: 'Fresh oranges and zobo for hot afternoons.',
  },
  {
    id: 'suya',
    name: 'Suya Grill',
    short: 'Suya Grill',
    cost: 300,
    income: 24,
    service: 3.4,
    upkeep: 10,
    colour: '#b45309',
    roof: '#7c2d12',
    blurb: 'Smoke, spice and a queue that never ends.',
  },
  {
    id: 'ankara',
    name: 'Ankara Stall',
    short: 'Ankara',
    cost: 500,
    income: 38,
    service: 3.8,
    upkeep: 14,
    colour: '#7c3aed',
    roof: '#4c1d95',
    blurb: 'Bold fabric, bold prices, happy tailors.',
  },
  {
    id: 'phone',
    name: 'Phone Kiosk',
    short: 'Phone Kiosk',
    cost: 600,
    income: 46,
    service: 4.2,
    upkeep: 16,
    colour: '#0ea5e9',
    roof: '#0c4a6e',
    blurb: 'Airtime, chargers and repairs, all day long.',
  },
  {
    id: 'coldroom',
    name: 'Cold Room',
    short: 'Cold Room',
    cost: 800,
    income: 60,
    service: 4.6,
    upkeep: 20,
    colour: '#67e8f9',
    roof: '#155e75',
    blurb: 'Ice cold drinks and frozen goods. Premium spot.',
  },
];

// Cost to raise a built stall one level. Income rises 50 percent per level.
export function upgradeCost(building) {
  return Math.round(building.cost * 0.6 * building.level);
}

export function saleValue(building) {
  return Math.round(building.income * (1 + 0.5 * (building.level - 1)));
}

export function serviceTime(building, staffCount) {
  const speed = 1 + 0.25 * staffCount;
  return building.service / speed;
}

export function buildingById(id) {
  return BUILDINGS.find((b) => b.id === id);
}
