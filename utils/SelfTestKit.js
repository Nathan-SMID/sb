class FakeCollection extends Map {
  filter(fn) {
    const out = new FakeCollection();
    for (const [key, value] of this) if (fn(value, key)) out.set(key, value);
    return out;
  }
  first(count) {
    if (count === undefined) return [...this.values()][0] || null;
    return [...this.values()].slice(0, count);
  }
  map(fn) {
    const out = new FakeCollection();
    for (const [key, value] of this) out.set(key, fn(value, key));
    return out;
  }
  join(separator) {
    return [...this.values()].join(separator);
  }
  sort(fn) {
    const out = new FakeCollection();
    for (const [key, value] of [...this.entries()].sort((a, b) => fn(a[1], b[1]))) out.set(key, value);
    return out;
  }
  toArray() {
    return [...this.values()];
  }
  find(fn) {
    return [...this.values()].find(fn) || null;
  }
  some(fn) {
    return [...this.values()].some(fn);
  }
}

const noop = async () => ({});
const passthrough = () => noop;

function fakeMessage(id, content, channel, author) {
  const msg = {
    id,
    content,
    channel,
    author,
    guild: channel.guild,
    createdTimestamp: Date.now(),
    createdAt: new Date(),
    editedTimestamp: null,
    pinned: false,
    tts: false,
    embeds: [],
    attachments: new FakeCollection(),
    stickers: new FakeCollection(),
    reactions: { cache: new FakeCollection() },
    mentions: {
      users: new FakeCollection(),
      members: new FakeCollection(),
      channels: new FakeCollection(),
      roles: new FakeCollection(),
      everyone: false,
    },
    member: {
      id: author.id,
      user: author,
      permissions: { has: () => true },
      roles: { cache: new FakeCollection() },
    },
    reference: null,
    send: noop,
    edit: noop,
    delete: noop,
    react: noop,
    reply: noop,
    pin: noop,
    unpin: noop,
    fetch: noop,
    crosspost: noop,
    suppressEmbeds: noop,
    awaitMessageComponent: () => new Promise(() => {}),
    createMessageCollector: () => ({ on: () => {}, stop: () => {}, collect: () => {} }),
  };
  return msg;
}

export function makeSandbox(client, commandName) {
  const sent = [];
  const selfId = client.user?.id || "0";
  const now = new Date();

  const permissions = {
    bitfield: 0n,
    has: () => true,
    toArray: () => ["Administrator", "SendMessages"],
  };

  const author = {
    id: selfId,
    bot: false,
    username: "selftest",
    tag: "selftest#0000",
    discriminator: "0000",
    createdAt: now,
    flags: { bitfield: 0n, toArray: () => [] },
    displayAvatarURL: () => null,
    bannerURL: () => null,
    send: noop,
    createDM: noop,
    fetch: noop,
  };

  const everyone = {
    id: "0",
    name: "@everyone",
    position: 0,
    hexColor: "#000000",
    members: new FakeCollection(),
    permissions: { bitfield: 0n, has: () => true },
    delete: noop,
  };

  const member = {
    id: selfId,
    user: author,
    nickname: null,
    joinedAt: now,
    premiumSince: null,
    kickable: true,
    bannable: true,
    permissions,
    roles: { cache: new FakeCollection([["0", everyone]]), highest: { position: 99 } },
    setNickname: noop,
    kick: noop,
    ban: noop,
    send: noop,
  };

  const guild = {
    id: "0",
    name: "SelfTest",
    ownerId: selfId,
    memberCount: 1,
    available: true,
    createdAt: now,
    features: [],
    iconURL: () => null,
    bannerURL: () => null,
    roles: { cache: new FakeCollection([["0", everyone]]), everyone, fetch: noop, create: noop },
    channels: { cache: new FakeCollection(), fetch: noop, create: noop },
    members: { cache: new FakeCollection([[selfId, member]]), fetch: noop, unban: noop },
    emojis: { cache: new FakeCollection(), fetch: noop },
    stickers: { cache: new FakeCollection(), fetch: noop },
    bans: { fetch: async () => new FakeCollection() },
    invites: { fetch: noop },
    fetchWebhooks: async () => new FakeCollection(),
    setWidgetSettings: noop,
    fetchAuditLogs: async () => ({ entries: new FakeCollection() }),
    permissionsFor: () => permissions,
    edit: noop,
    leave: noop,
  };

  const channel = {
    id: "0",
    name: "selftest",
    type: "GUILD_TEXT",
    guild,
    nsfw: false,
    position: 0,
    topic: null,
    createdAt: now,
    members: new FakeCollection([[selfId, member]]),
    send: async (text) => {
      sent.push(String(text).slice(0, 500));
      return fakeMessage("sent", String(text), channel, author);
    },
    sendTyping: noop,
    edit: noop,
    delete: noop,
    setName: noop,
    setTopic: noop,
    setNSFW: noop,
    setUserLimit: noop,
    setRTCRegion: noop,
    setRateLimitPerUser: noop,
    clone: async () => channel,
    fetchWebhooks: async () => new FakeCollection(),
    bulkDelete: noop,
    permissionOverwrites: {
      cache: new FakeCollection(),
      edit: noop,
      create: noop,
      delete: noop,
    },
    permissionsFor: () => permissions,
    messages: {
      fetch: async () => new FakeCollection(),
      fetchPinned: async () => new FakeCollection(),
      bulkDelete: noop,
      createMessageCollector: () => ({ on: () => {}, stop: () => {} }),
    },
    threads: { cache: new FakeCollection(), create: noop },
  };

  const message = fakeMessage("selftest", `${client.prefix || "!"}${commandName}`, channel, author);
  message.member = member;
  message.flags = { bitfield: 0n, toArray: () => [] };
  message.createdAt = now;
  message.editedAt = null;

  const safeConfig = {
    ...(client.config || {}),
    selfbot: {
      ...(client.config?.selfbot || {}),
      token: "SELFTEST.INVALID.TOKEN",
    },
  };

  const fakeClient = new Proxy(
    {
      ...client,
      token: "SELFTEST.INVALID.TOKEN",
      config: safeConfig,
      prefix: client.prefix || "!",
      user: { ...(client.user || {}), ...author, send: noop, setActivity: noop, setStatus: noop, setPresence: noop },
      users: { cache: new FakeCollection([[selfId, author]]), fetch: async () => author },
      guilds: { cache: new FakeCollection([["0", guild]]) },
      channels: { cache: new FakeCollection([["0", channel]]), fetch: noop },
      relationships: { cache: new FakeCollection() },
      rest: { get: noop, post: noop },
      options: {},
      api: {
        channels: () => ({
          settings: { put: noop, post: noop, patch: noop, delete: noop },
          set: noop,
          delete: noop,
        }),
      },
      ws: { destroy: noop, send: noop },
      _chronos: new Map(),
      vcLogs: [],
      cooldowns: new Map(),
      commands: client.commands,
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (typeof prop === "symbol") return undefined;
        return passthrough();
      },
    }
  );

  return { client: fakeClient, message, sent };
}

export async function safeExecute(command, client, message, timeoutMs = 2500) {
  let timer;
  try {
    const result = await Promise.race([
      Promise.resolve(command.execute(client, message, [])).then(() => ({ status: "ok" })),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve({ status: "timeout" }), timeoutMs);
      }),
    ]);
    return result;
  } catch (err) {
    return { status: "error", error: String(err?.message || err).slice(0, 160) };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const state = {
  running: false,
  stopped: false,
  index: 0,
  total: 0,
  delayMs: 3000,
  startedAt: null,
  counts: { ok: 0, error: 0, timeout: 0, skip: 0 },
  errors: [],
};

export function testState() {
  return { ...state, counts: { ...state.counts }, errors: [...state.errors] };
}

export function stopTest() {
  state.stopped = true;
  return true;
}

export function startTest(total, delayMs) {
  state.running = true;
  state.stopped = false;
  state.index = 0;
  state.total = total;
  state.delayMs = delayMs;
  state.startedAt = Date.now();
  state.counts = { ok: 0, error: 0, timeout: 0, skip: 0 };
  state.errors = [];
  return true;
}

export function recordResult(name, result) {
  state.index++;
  const status = result.status;
  if (status in state.counts) state.counts[status]++;
  if (status === "error" || status === "timeout") {
    state.errors.push({ name, detail: result.error || "délai dépassé" });
  }
  return state.index;
}

export function finishTest() {
  state.running = false;
  return true;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatStatus() {
  const elapsed = state.startedAt ? Math.round((Date.now() - state.startedAt) / 1000) : 0;
  return (
    `> 🧪 **Test séquentiel** — ${state.running ? "en cours" : "terminé"}\n` +
    `> Progression : ${state.index}/${state.total}\n` +
    `> OK ${state.counts.ok} • erreurs ${state.counts.error} • timeouts ${state.counts.timeout} • ignorées ${state.counts.skip}\n` +
    `> Délai : ${state.delayMs}ms • écoulé : ${elapsed}s`
  );
}

export { FakeCollection };
