// The address students use to reach this server, e.g. http://192.168.1.50:8080
// Set PUBLIC_URL in .env; otherwise use the address the visitor typed.
function baseUrl(req) {
  const fromEnv = (process.env.PUBLIC_URL || "").trim().replace(/\/+$/, "");
  return fromEnv || `${req.protocol}://${req.get("host")}`;
}

module.exports = { baseUrl };
