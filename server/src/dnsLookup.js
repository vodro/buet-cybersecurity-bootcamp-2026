// Real DNS lookups (like the nslookup command), with a saved backup list
// for when the lab has no internet.
const dns = require("dns");
const { getPages } = require("./setup");

const resolver = new dns.promises.Resolver({ timeout: 2500, tries: 2 });

// Turn "HTTP://WWW.Example.com/home" into "www.example.com"
const cleanName = (s) =>
  String(s || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/?#]/)[0].replace(/:\d+$/, "").replace(/\.$/, "");

const VALID_NAME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

// Network problems (no internet) as opposed to "this name does not exist"
const OFFLINE_CODES = new Set(["ETIMEOUT", "ECONNREFUSED", "EAI_AGAIN", "ESERVFAIL", "ECONNRESET", "EREFUSED"]);

function backupLookup(name) {
  const records = getPages().dns?.records || {};
  for (const [k, v] of Object.entries(records)) {
    if (cleanName(k) === name || cleanName(k) === `www.${name}`) return Array.isArray(v) ? v : [v];
  }
  return null;
}

// Returns { name, ips: [...] | [], source: "live" | "backup", server }
async function lookup(rawName) {
  const name = cleanName(rawName);
  if (!VALID_NAME.test(name)) return { name, ips: [], invalid: true };
  const server = resolver.getServers()[0] || "";
  try {
    const ips = await resolver.resolve4(name);
    return { name, ips, source: "live", server };
  } catch (err) {
    if (err.code === "ENOTFOUND" || err.code === "ENODATA") return { name, ips: [], source: "live", server };
    if (OFFLINE_CODES.has(err.code)) {
      const ips = backupLookup(name);
      return { name, ips: ips || [], source: "backup", server, offline: true };
    }
    throw err;
  }
}

module.exports = { lookup, cleanName };
