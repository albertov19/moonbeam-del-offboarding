import { ApiPromise, WsProvider } from '@polkadot/api';
import { NETWORKS } from './constants.js';

let cachedApi = null;
let cachedNetwork = null;

export async function connect(networkKey) {
  const config = NETWORKS[networkKey];
  if (!config) throw new Error(`Unknown network: ${networkKey}`);
  if (cachedApi && cachedNetwork === networkKey && cachedApi.isConnected) return cachedApi;
  await disconnect();
  const provider = new WsProvider(config.wss, 1000);
  cachedApi = await Promise.race([
    ApiPromise.create({ provider }),
    new Promise((_, reject) => setTimeout(() => {
      provider.disconnect();
      reject(new Error('Connection timed out. Please try again.'));
    }, 15_000)),
  ]);
  cachedNetwork = networkKey;
  return cachedApi;
}

export async function disconnect() {
  if (cachedApi) {
    await cachedApi.disconnect();
    cachedApi = null;
    cachedNetwork = null;
  }
}

export async function queryUnbondingRequests(api, delegatorAddress, networkConfig) {
  const delegatorState = await api.query.parachainStaking.delegatorState(delegatorAddress);
  if (delegatorState.isNone) return { delegations: [], requests: [], round: null };

  const roundInfo = await api.query.parachainStaking.round();
  const current = roundInfo.current.toNumber();
  const length = roundInfo.length.toNumber();

  const stateData = delegatorState.unwrap();
  const delegations = stateData.delegations.map((d) => ({
    owner: d.owner.toString(),
    amount: d.amount.toString(),
  }));

  const collatorAddresses = delegations.map((d) => d.owner);
  const scheduledResults = await Promise.all(
    collatorAddresses.map((addr) =>
      api.query.parachainStaking.delegationScheduledRequests(addr, delegatorAddress)
    )
  );

  const requests = [];

  scheduledResults.forEach((reqVec, idx) => {
    const collator = collatorAddresses[idx];
    for (const req of reqVec) {
      const whenExecutable = req.whenExecutable.toNumber();
      const action = req.action.isRevoke ? 'Revoke' : 'Decrease';
      const amount = req.action.isRevoke
        ? req.action.asRevoke.toString()
        : req.action.asDecrease.toString();
      const roundsRemaining = whenExecutable - current;
      const estimatedSeconds = roundsRemaining * length * networkConfig.blockTime;
      requests.push({
        collator,
        action,
        amount,
        whenExecutable,
        currentRound: current,
        roundsRemaining,
        estimatedDate: new Date(Date.now() + estimatedSeconds * 1000),
        isExecutable: roundsRemaining <= 0,
      });
    }
  });

  return { delegations, requests, round: { current, length } };
}
