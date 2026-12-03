const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const isCrossOriginMutation = (method: string, headers: Headers) => {
  if (SAFE_METHODS.has(method.toUpperCase())) return false;

  const site = headers.get('sec-fetch-site');
  if (site) return site !== 'same-origin' && site !== 'none';

  const origin = headers.get('origin');
  if (!origin) return false;

  try {
    const { host } = new URL(origin);
    const allowedHosts = [headers.get('host'), headers.get('x-forwarded-host')];
    return !allowedHosts.includes(host);
  } catch {
    return true;
  }
};

export default isCrossOriginMutation;
