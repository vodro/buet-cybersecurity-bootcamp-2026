// Small fetch wrapper. Errors carry a bilingual message: { en, bn }.
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* no JSON body */
  }
  if (!res.ok) {
    const err = new Error(data?.error?.en || `Request failed (${res.status})`);
    err.status = res.status;
    err.bi = data?.error || { en: "Could not reach the server.", bn: "সার্ভারের সাথে যোগাযোগ করা যায়নি।" };
    throw err;
  }
  return data;
}
