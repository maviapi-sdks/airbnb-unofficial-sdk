// Unofficial Airbnb API client for JavaScript and TypeScript.
// Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class AirbnbClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/airbnb";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * Airbnb stays for a destination, one result page (18 listings) in Airbnb's own order,
   * like /search, and when details=true the first `top` listings also carry `details`
   * with their full description, all photos and guest occupancy (the other rows then
   * carry details: null).
   *
   * Each successful request uses 5 credits.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
   * address, rating and guest occupancy.
   *
   * Each successful request uses 5 credits.
   */
  listingById(params) {
    return this.request("/listing/{id}", params, ["id"]);
  }

  /**
   * Airbnb stays for a destination, one result page (18 listings) at a time in Airbnb's
   * own order: name, title, subtitle, rating, price as shown (total for the stay when
   * dates are given), room facts, coordinates and photos. Also returns page_count and
   * has_more for walking the pages.
   *
   * Each successful request uses 5 credits.
   */
  search(params = {}) {
    return this.request("/search", params, []);
  }

  /**
   * Airbnb stays whose pins fall inside a map box, as the site's "search as I move the
   * map" shows them, one page of up to 18 listings in Airbnb's own order. Each listing
   * has id, name, title, subtitle, rating {value, count}, room_info, images, coordinate
   * {latitude, longitude}, price_total (whole stay as Airbnb shows it, fees and taxes
   * included where the site includes them), price_nightly (nightly rate before fees and
   * taxes), currency, property_type (e.g. "Entire rental unit"), location_is_approximate
   * (true when the pin is not the exact address), stay {checkin, checkout} the dates the
   * price is for, and url (listing link carrying the dates and guests). Without
   * checkin/checkout Airbnb prices each listing for its own suggested short stay, given
   * in `stay`. Also returns page, page_count and has_more.
   *
   * Each successful request uses 5 credits.
   */
  searchMap(params = {}) {
    return this.request("/search-map", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "airbnb-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
