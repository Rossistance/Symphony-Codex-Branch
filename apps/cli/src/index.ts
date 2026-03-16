const base = `http://${process.env.GATEWAY_HOST ?? '127.0.0.1'}:${process.env.GATEWAY_PORT ?? '18789'}`;
const [command = 'status', ...args] = process.argv.slice(2);

const call = async (target: string, init?: RequestInit) => {
  const response = await fetch(`${base}${target}`, {
    headers: { 'content-type': 'application/json' },
    ...init
  });
  const body = await response.json();
  console.log(JSON.stringify(body, null, 2));
};

switch (command) {
  case 'status':
    await call('/status');
    break;
  case 'chat':
    await call('/chat', {
      method: 'POST',
      body: JSON.stringify({
        input: args.join(' ') || 'hello',
        surface: 'cli'
      })
    });
    break;
  case 'tasks':
    await call('/tasks');
    break;
  case 'approvals':
    await call('/approvals');
    break;
  case 'logs':
    await call('/logs');
    break;
  case 'usage':
    await call('/usage');
    break;
  case 'connectors':
    await call('/connectors');
    break;
  case 'conversations':
    await call('/conversations');
    break;
  case 'whatsapp-login':
    await call('/channels/whatsapp/login', { method: 'POST', body: JSON.stringify({}) });
    break;
  case 'whatsapp-confirm':
    await call('/channels/whatsapp/confirm', {
      method: 'POST',
      body: JSON.stringify({ pairingCode: args[0] })
    });
    break;
  case 'doctor':
    await call('/dashboard/snapshot');
    break;
  default:
    console.log('usage: symphony [status|chat|tasks|approvals|logs|usage|connectors|conversations|whatsapp-login|whatsapp-confirm|doctor]');
}
