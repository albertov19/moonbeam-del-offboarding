export const NETWORKS = {
  moonbeam: {
    name: 'Moonbeam',
    symbol: 'GLMR',
    decimals: 18,
    wss: 'wss://wss.api.moonbeam.network',
    blockTime: 6,
    accentColor: '#e6007a',
  },
  moonriver: {
    name: 'Moonriver',
    symbol: 'MOVR',
    decimals: 18,
    wss: 'wss://wss.api.moonriver.moonbeam.network',
    blockTime: 6,
    accentColor: '#53cbc8',
  },
};

export function formatBalance(raw, decimals, symbol) {
  const bi = BigInt(raw);
  const divisor = 10n ** BigInt(decimals);
  const abs = bi < 0n ? -bi : bi;
  const sign = bi < 0n ? '-' : '';
  const whole = abs / divisor;
  const frac = abs % divisor;
  const fracStr = frac.toString().padStart(decimals, '0').slice(0, 4);
  const formatted = whole.toLocaleString('en-US');
  return `${sign}${formatted}.${fracStr} ${symbol}`;
}
