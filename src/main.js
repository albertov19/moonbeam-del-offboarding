import './style.css';
import { NETWORKS } from './constants.js';
import { connect, disconnect, queryUnbondingRequests } from './chain.js';
import {
  setActiveNetwork, renderLoading, renderError,
  renderEmpty, renderNotDelegator, renderResults,
} from './ui.js';

const networkSelect = document.getElementById('network');
const addressInput = document.getElementById('address');
const submitBtn = document.getElementById('submit');

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

function getNetworkConfig() {
  const key = networkSelect.value;
  return { key, config: NETWORKS[key] };
}

networkSelect.addEventListener('change', () => {
  const { config } = getNetworkConfig();
  document.documentElement.style.setProperty('--accent', config.accentColor);
  setActiveNetwork(config.name);
});

async function handleSubmit() {
  const address = addressInput.value.trim();
  const { key, config } = getNetworkConfig();

  if (!ADDRESS_RE.test(address)) {
    renderError('Invalid address. Please enter a valid Ethereum-style address (0x followed by 40 hex characters).');
    return;
  }

  submitBtn.disabled = true;
  addressInput.disabled = true;
  setActiveNetwork(config.name);

  try {
    renderLoading();
    const api = await connect(key);
    const data = await queryUnbondingRequests(api, address, config);

    if (!data.delegations.length) {
      renderNotDelegator();
    } else if (!data.requests.length) {
      renderEmpty();
    } else {
      renderResults(data, config);
    }
  } catch (err) {
    renderError(err.message || 'An unexpected error occurred.');
  } finally {
    submitBtn.disabled = false;
    addressInput.disabled = false;
  }
}

submitBtn.addEventListener('click', handleSubmit);
addressInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSubmit();
});

window.addEventListener('beforeunload', disconnect);
