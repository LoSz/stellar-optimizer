/**
 * The script a player runs on their HoYoLAB Battle Chronicle page (DevTools console or bookmark).
 * It asks HoYoLAB, with the player's own sign-in, for every character's details and saves them
 * unconverted as a `HoyolabExport` file; the site converts it (`hoyolabToGood`), so new
 * characters and fixes never need a new script. It talks to hoyolab.com only.
 * Kept as plain ES2018 text: a bundler must not rewrite it.
 */
export const HOYOLAB_EXPORT_SCRIPT = String.raw`(async () => {
  const API = 'https://sg-public-api.hoyolab.com/event/game_record/genshin/api/';
  const HEADERS = {
    'x-rpc-app_version': '1.5.0',
    'x-rpc-client_type': '5',
    'x-rpc-language': 'en-us',
    'x-rpc-lang': 'en-us',
  };
  const SERVERS = { 6: 'os_usa', 7: 'os_euro', 8: 'os_asia', 18: 'os_asia', 9: 'os_cht' };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const call = async (url, body) => {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        credentials: 'include',
        headers: body ? { ...HEADERS, 'content-type': 'application/json' } : HEADERS,
        body: body ? JSON.stringify(body) : undefined,
      });
      if ((res.status === 429 || res.status >= 500) && attempt < 3) {
        await sleep(800 * 2 ** attempt);
        continue;
      }
      const json = await res.json().catch(() => null);
      if (!json) throw new Error('HoYoLAB answered HTTP ' + res.status + '.');
      if (json.retcode === 10001 || json.retcode === -100)
        throw new Error('You are not signed in to HoYoLAB. Sign in on this page, then run the script again.');
      if (json.retcode === 10102)
        throw new Error('Your Battle Chronicle is private. In HoYoLAB, open Battle Chronicle settings, make it public and turn on Character Details, then run the script again.');
      if (json.retcode !== 0) throw new Error((json.message || 'HoYoLAB error') + ' (' + json.retcode + ')');
      return json.data || {};
    }
  };
  try {
    if (!/(^|\.)hoyolab\.com$/.test(location.hostname))
      throw new Error('Run this on your Battle Chronicle page at act.hoyolab.com (signed in).');
    let roles = [];
    const ltuid = (document.cookie.match(/(?:^|;\s*)ltuid(?:_v2)?=(\d+)/) || [])[1];
    if (ltuid) {
      try {
        const card = await call('https://bbs-api-os.hoyolab.com/game_record/card/wapi/getGameRecordCard?uid=' + ltuid);
        roles = (card.list || []).filter((r) => r.game_id === 2 && r.game_role_id);
      } catch (e) {}
    }
    let role = roles[0];
    if (roles.length > 1) {
      const pick = prompt(
        'Which Genshin account? Enter its number:\n' +
          roles.map((r, i) => i + 1 + ') ' + r.nickname + ' · UID ' + r.game_role_id).join('\n'),
        '1'
      );
      if (pick === null) return;
      role = roles[Number(pick) - 1] || roles[0];
    }
    if (!role) {
      const uid = (prompt('Your Genshin Impact UID:') || '').trim();
      if (!uid) return;
      role = { game_role_id: uid, region: SERVERS[uid.slice(0, -8)] };
      if (!/^\d{9,10}$/.test(uid) || !role.region)
        throw new Error('That is not a UID HoYoLAB serves: global server UIDs start with 6, 7, 8, 9 or 18.');
    }
    const uid = String(role.game_role_id);
    const server = role.region || SERVERS[uid.slice(0, -8)];
    console.log('[Stellar Optimizer] Reading the characters of UID ' + uid + '…');
    const list = (await call(API + 'character/list', { role_id: uid, server })).list || [];
    if (!list.length)
      throw new Error('HoYoLAB returned no characters. Make your Battle Chronicle public with Character Details on.');
    const details = [];
    const ids = list.map((c) => c.id);
    for (let i = 0; i < ids.length; i += 8) {
      details.push(await call(API + 'character/detail', { role_id: uid, server, character_ids: ids.slice(i, i + 8) }));
      console.log('[Stellar Optimizer] ' + Math.min(i + 8, ids.length) + ' of ' + ids.length + ' characters');
      await sleep(300);
    }
    const file = {
      format: 'HoYoLAB',
      game: 'genshin',
      version: 1,
      source: 'Stellar Optimizer HoYoLAB exporter',
      exportedAt: new Date().toISOString(),
      uid,
      server,
      nickname: role.nickname,
      level: role.level,
      details,
    };
    const text = JSON.stringify(file);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = 'hoyolab-genshin-' + uid + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (e) {}
    alert(
      'Saved ' + list.length + ' characters to ' + a.download + (copied ? ' and copied them' : '') +
        '.\nIn Stellar Optimizer, choose Import from HoYoLAB and open the file' + (copied ? ' or paste.' : '.')
    );
  } catch (e) {
    console.error(e);
    alert('Stellar Optimizer export failed: ' + (e && e.message ? e.message : e));
  }
})();`

/** The script as a bookmark URL (drag the link to the bookmarks bar, then click it on HoYoLAB). */
export const HOYOLAB_EXPORT_BOOKMARKLET = `javascript:${encodeURIComponent(
  HOYOLAB_EXPORT_SCRIPT.replace(/\n\s*/g, '\n')
)}`

export const HOYOLAB_BATTLE_CHRONICLE_URL =
  'https://act.hoyolab.com/app/community-game-records-sea/index.html#/ys'
