// Verifica que el token funcione y que la cuenta pueda publicar. No publica nada.
const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!IG_ACCESS_TOKEN) { console.log('⚠️  Falta el secreto IG_ACCESS_TOKEN.'); process.exit(0); }
const get = async (path, fields) => {
  const r = await fetch(`https://graph.facebook.com/v25.0/${path}?fields=${fields}&access_token=${IG_ACCESS_TOKEN}`);
  return r.json();
};
const me = await get(IG_USER_ID, 'username,followers_count,media_count');
if (me.error) { console.log('❌ El token no funciona:', JSON.stringify(me.error)); process.exit(1); }
console.log(`✅ Conectado a @${me.username} (${me.followers_count} seguidores, ${me.media_count} publicaciones)`);
const lim = await get(`${IG_USER_ID}/content_publishing_limit`, 'quota_usage,config');
console.log('Límite de publicaciones:', JSON.stringify(lim.data?.[0] ?? lim));
