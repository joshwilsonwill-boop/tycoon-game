# Oja Empire - A Lagos Market Tycoon

Build stalls, serve customers, and grow your market, one day at a time.

## How to play

Open `game/index.html` in desktop Chrome. No install, no network, no account.

- Click **START MARKET DAY** on the title screen.
- Click an empty plot, then pick a stall from the build menu (or press keys 1 to 6).
- Six stalls: Plantain Stand $150, Juice Bar $250, Suya Grill $300, Ankara Stall $500, Phone Kiosk $600, Cold Room $800. Each earns a different amount per sale.
- Customers walk in from the gate, queue at your stalls, and pay. Watch the coins pop.
- Click a built stall to upgrade it. Income rises 50 percent per level.
- Press **H** or the Hire Staff button to hire a market hand ($50 to hire, $100 a day in wages). Staff serve customers faster.
- Press **N** or End Day to close the day and see your profit report: income, wages, upkeep, and profit. Then start the next day.
- Each day brings a different market event: Market Day Rush, Festival Weekend, Rainy Morning, Quiet Tuesday, or Payday Friday. Demand shifts with it.

## Files

- `game/index.html` - the page that loads the game.
- `game/main.js` - boot, game loop, input, and screenshot scenes.
- `game/state.js` - game state and the economy rules.
- `game/buildings.js` - the six building types and their costs.
- `game/render.js` - all drawing, done procedurally on canvas.
- `main.ts` - hands the game in with the make.fun dossier library.
- `screenshots/` - four screenshots of the game itself.

All art is drawn in code. All names are original. No third party images, footage, or code.
