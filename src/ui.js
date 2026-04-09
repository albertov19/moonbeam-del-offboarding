import { formatBalance } from './constants.js';

const results = document.getElementById('results');

let activeNetwork = 'Moonbeam';
export function setActiveNetwork(name) { activeNetwork = name; }

export function truncateAddress(addr) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function formatTimeRemaining(date) {
  const diff = date.getTime() - Date.now();
  if (diff <= 0) return 'now';
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const rem = hours % 24;
    return `in ${days} day${days !== 1 ? 's' : ''} ${rem} hour${rem !== 1 ? 's' : ''}`;
  }
  return `in ${hours} hour${hours !== 1 ? 's' : ''} ${minutes} min`;
}

export function renderLoading() {
  results.innerHTML = `<div class="loading">Connecting to ${activeNetwork}...</div>`;
}

export function renderError(message) {
  const div = document.createElement('div');
  div.className = 'error';
  div.textContent = message;
  results.replaceChildren(div);
}

export function renderEmpty() {
  results.innerHTML = `<p class="placeholder">No pending unbonding requests found.</p>`;
}

export function renderNotDelegator() {
  results.innerHTML = `<p class="placeholder">This address is not a delegator on ${activeNetwork}.</p>`;
}

export function renderResults(data, config) {
  const { delegations, requests } = data;
  if (!requests.length) {
    results.innerHTML = `<p class="placeholder">Active delegator with ${delegations.length} collator(s) — no pending unbonding requests.</p>`;
    return;
  }

  const collators = new Set(requests.map((r) => r.collator));
  const dtf = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium', timeStyle: 'short',
  });

  const cards = requests.map((r) => {
    const badgeColor = r.action === 'Revoke' ? '#f85149' : '#d29922';
    const timeCell = r.isExecutable
      ? `<span class="badge" style="background:#238636;color:#fff">Ready to execute</span>`
      : `${dtf.format(r.estimatedDate)} <span style="color:var(--text-muted)">(${formatTimeRemaining(r.estimatedDate)})</span>`;

    return `<div class="result-card">
      <div class="card-row"><span class="card-label">Collator</span> <span title="${r.collator}">${truncateAddress(r.collator)}</span></div>
      <div class="card-row"><span class="card-label">Action</span> <span class="badge" style="background:${badgeColor};color:#fff">${r.action}</span></div>
      <div class="card-row"><span class="card-label">Amount</span> ${formatBalance(r.amount, config.decimals, config.symbol)}</div>
      <div class="card-row"><span class="card-label">Executable Round</span> ${r.whenExecutable} <span style="color:var(--text-muted)">(current: ${r.currentRound})</span></div>
      <div class="card-row"><span class="card-label">Estimated Time</span> ${timeCell}</div>
    </div>`;
  });

  results.innerHTML = `
    <p class="summary">Found <strong>${requests.length}</strong> pending request(s) across <strong>${collators.size}</strong> collator(s)</p>
    ${cards.join('')}`;
}
