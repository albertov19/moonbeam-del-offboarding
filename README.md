# Moonbeam Unbonding Tracker

A simple web utility to check pending unbonding (unstaking) requests for Moonbeam and Moonriver delegators.

## Features

- Select between Moonbeam and Moonriver networks
- Enter a delegator address to view pending unbonding requests
- See estimated time until each request becomes executable
- Displays collator, action type (Revoke/Decrease), amount, and target round

## How It Works

1. Queries `parachainStaking.delegatorState` for the given address
2. For each collator delegation, checks `parachainStaking.delegationScheduledRequests` for pending requests
3. Uses `parachainStaking.round()` to calculate estimated execution time based on current round and block time (~6s)

## Tech Stack

- Vanilla JS + HTML/CSS (dark theme)
- [@polkadot/api](https://polkadot.js.org/docs/api/) for Substrate chain queries
- [Vite](https://vitejs.dev/) for bundling

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for static hosting.

## Deployment

This app is deployed via GitHub Pages. Push to `main` to trigger automatic deployment.

## License

MIT
