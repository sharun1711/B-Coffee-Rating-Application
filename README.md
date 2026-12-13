# Coffee Vote

Live app: https://b-coffee-rating-application.onrender.com

## What it does
A grid of coffee blends you can vote for. Votes are saved on the server, the screen updates instantly without a page refresh, and a leaderboard shows the top-rated blends. The page re-checks the server every 5 seconds, so other people's votes appear live.

## API
```
GET   /api/items             list all blends with vote counts
POST  /api/items/:id/vote    add one vote to a blend, returns the updated blend
GET   /api/leaderboard       blends sorted by votes with rank and total votes
```

## How it works
- Votes are stored in `data/items.json` (JSON file database)
- Clicking Vote updates the number immediately, then saves to the server; if the save fails the vote is undone and an error message is shown
- Leaderboard ranks are calculated on the server; ties share a rank

## Project structure
```
server/   Express API (index.js)
public/   Frontend (index.html, style.css, app.js)
data/     items.json (blends + vote counts)
```

## Run it on your computer
```
npm install
npm start
```
Open http://localhost:3000

## Notes
On free hosting the disk can reset on redeploy, so votes may be cleared.
