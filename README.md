# Lego phone

A phone for your minifigure. The game happens on the table with real minifigures, real dice and real pieces. The phone keeps track of the money, the clock, the city and everybody in it.

## Put it online

1. In Netlify, choose **Add new project**, then **Import an existing project**, and pick this repository.
2. Leave the settings as they are. `netlify.toml` already has them.
3. Press **Deploy**. Saving works right away, with no database or keys to set up.

Every push to `main` puts a new version online. Games in progress are kept.

There are no passwords on player names: anybody who can open the site can play as anybody. To keep strangers out, set a site password in Netlify under **Project configuration > General > Visitor access**.

## Run it on your computer

```
npm install
npm run dev
```

Then open http://localhost:8888. Games made this way are gone when you stop it.

`npm test` checks the shared clock, votes, parties and saves, and that the site can be built.

## If a glitch breaks somebody's game

A solo game keeps a copy of its last 5 mornings. Everybody can go back to one of them once per game. After that, or for a glitch, it takes a code. On the phone: **Party app > Go back in time > Something broke instead**, then pick a morning. It shows a request number. `node dev/rescue.mjs ABCD-12-0` turns that number into the code to type in. Each code works once.

## Where things are

| Folder | What it is |
| --- | --- |
| `public/` | The phone. Plain HTML, CSS and scripts. `index.html` lists the scripts in the order they load |
| `build.mjs` | Netlify runs this (`npm run build`). It puts all the scripts in one file so the site opens faster |
| `public/net.js` | Names, parties, rules, learning skills, saving and staying in step with the other phones |
| `public/data*.js`, `trade.js` | Names, prices, jobs, odds and other lists. Start here to change a number |
| `public/deal.js` | Negotiating, plus the good and bad sides of people you can hire |
| `public/rent.js` | Renting places, being a landlord and property managers |
| `public/works.js` | What is special about clothing, building supply, jewelry, robot and space companies |
| `public/staff.js` | Going to work, your boss, hiring workers and hired gunmen |
| `public/sell.js` | Selling to customers: what they ask, which answers fit, and what each kind of salesman sells |
| `public/framed.js` | Finding out who framed you for murder, and getting them back |
| `public/casino.js` | The casino in the back room of the hideout: chips, blackjack and Texas Hold'em, and how people there play |
| `public/food.js` | The Food app: every food, best deal first, and where to buy it |
| `public/folders.js` | The home screen: moving apps around and folders |
| `public/lead.js` | The Sales page of a service company: ads, who it is for, the shop, the sales manager, the salespeople who find customers, why customers left and the best price |
| `public/fsales.js` | The Sales page of a factory: who can buy each product, its reputation, demonstrations, copycats and sales teams |
| `public/crew.js` | Teams of workers inside a service company: leads, what they are good at and bonuses |
| `public/dividend.js` | Dividends: getting money out of a company, by hand or a part of each day's profit |
| `public/debt.js` | Loans, missed payments, closing a company, bankruptcy, selling an app and going hungry |
| `lib/game.mjs` | What the server does: parties, the clock, skip votes and shared events |
| `netlify/functions/api.mjs` | Connects the server to Netlify and its storage |
| `dev/` | A small server for trying it on your computer, and the test city that test sites get at `/try.html` |

## How the shared game works

- Each player's own life (money, job, companies) is worked out on their phone and saved to the server every few seconds. Any phone can pick up any player.
- The server keeps the day and night clock, the votes, the rules, the news and any apocalypse.
- Share prices and city events come from numbers based on the game and the day, so every phone gets the same ones.
- Test deploys keep their own games, apart from the real ones.
