# Hotel React

A game that teaches React by having you run a hotel. You type real JSX, and the dollhouse on the screen changes to match. It has 12 levels across three nights, and you don't need to know any React to start.

![The grand opening: guests line up in the lobby while rooms fill, empty and need cleaning](docs/rush.png)

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install
npm run dev
```

Then open the address it prints. Your progress is saved in the browser.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the game and updates it as you edit |
| `npm test` | Checks the game rules and every lesson's answers |
| `npm run build` | Makes a version to publish, in `dist/` |

## Publish it

GitHub Pages can't run the source files directly. They have to be built first, and `.github/workflows/pages.yml` does that on every push to `main`.

Set it up once: in the repository on GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**. After that, every push publishes the game. You can watch it happen in the **Actions** tab.

## How to play

Each lesson starts with something going wrong in the hotel. You fix it by filling in one small piece of code at a time, and wrong answers get an explanation of what happened.

![The state lesson: the guest is in the room, but the door still says vacant](docs/state-lesson.png)

- **Stars:** finish a lesson without help for three. Hints cost one star, and having the answer filled in costs two. You can replay any level.
- **Money:** stars and rushes pay. Spend it in the shop on things for the hotel, two of which help in the rush.
- **The rush:** every night ends with 60 seconds of guests. Check-ins in a row pay more, and too few check-ins means trying again.
- **Powers:** each lesson on nights two and three adds a power to later rushes.

| A finished level | The shop |
|---|---|
| ![Three stars, a promotion and a new rush power](docs/win.png) | ![Eight things to buy, from a lobby palm to a hot air balloon](docs/shop.png) |

## The levels

| # | Level | What it teaches | Rush power |
|---|---|---|---|
| | **Night one** | | |
| 1 | Build the rooms | Components | |
| 2 | Number the doors | Props | |
| 3 | Open for guests | State | |
| 4 | The rush | | |
| | **Night two** | | |
| 5 | Ring the bell | Events | Ring the bell so the line waits longer |
| 6 | Hang the signs | Conditional rendering | Rooms that suit the guest light up |
| 7 | Sort the luggage | Lists and keys | $5 more for each check-in |
| 8 | The second rush | | |
| | **Night three** | | |
| 9 | Run the front desk | Lifting state up | A wrong room goes to someone who wants it |
| 10 | Set the wake-up calls | Effects and cleanup | Guests check out sooner |
| 11 | Wire the main power | Context | Clean every dirty room at once |
| 12 | The grand opening | | |

### The bugs are real

In several lessons the game has the actual bug. In "Sort the luggage", each bag is React state. Without a key, React reuses the wrong guest, and the bags really do end up with the wrong people.

![Four guests in the lobby, each holding someone else's bag](docs/luggage.png)

Rooms flash gold only when React re-renders them. In "Hang the signs", cleaning one room flashes that room and no other.

![Rooms with brooms and "Do not disturb" signs, next to the code that shows them](docs/signs.png)

## Where things are

| Folder | What's in it |
|---|---|
| `src/levels/` | One file per lesson, including its text. `index.js` sets the order |
| `src/components/` | The hotel, rooms, guests, code panel, top bar, shop and win screen |
| `src/game/` | The rules, with no React components: checking answers, the rush, stars and money, sounds |
| `test/` | Tests for `src/game/` |
| `docs/` | The pictures on this page |

The game reads what players type but never runs it. Each blank has its own check in `checkState.js` or `checkLessons.js`, so it understands the answers to its lessons, not all of JavaScript.

### Add a level

1. Copy a short lesson, such as `src/levels/MainPower.jsx`. Its `steps` list holds the goals, instructions, hints and answers.
2. Add a check for each blank to `src/game/checkLessons.js`. It returns `null` for a right answer, or a sentence that explains what to change.
3. Add the level to `src/levels/index.js`. Nights are four levels long, so for a fourth night, also add its name to `NIGHTS` there. Raise `LEVEL_COUNT` in `src/game/progress.js`, and update the star total in `src/components/TopBar.jsx`.
4. Add right and wrong answers to `test/game.test.js`.

## Ideas for a fourth night

- Forms: a check-in card with controlled inputs
- Fetching data: bookings that arrive late or not at all
- Custom hooks: turn the wake-up call into `useAlarm`
- Reducers: rewrite the front desk as one list of actions
