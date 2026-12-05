export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface ExploreParams {
  /**
   * destination to search (city, neighborhood, address), e.g. "Rome"
   */
  "location"?: string;
  /**
   * check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: string;
  /**
   * minimum nightly price
   */
  "price_min"?: string;
  /**
   * maximum nightly price
   */
  "price_max"?: string;
  /**
   * entire_home, private_room, shared_room or hotel_room
   */
  "room_type"?: string;
  /**
   * true to add full listing details to the top results
   */
  "details"?: boolean;
  /**
   * how many top results to enrich when details=true, 1 to 5. One of: 1, 2, 3, 4, 5
   */
  "top"?: number;
  /**
   * result page, 1-based (18 listings per page)
   */
  "page"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface ListingByIdParams {
  /**
   * Airbnb listing (room) id, the number in https://www.airbnb.com/rooms/<id>
   */
  "id": string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchParams {
  /**
   * destination to search (city, neighborhood, address), e.g. "Paris"
   */
  "location"?: string;
  /**
   * check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: string;
  /**
   * number of children
   */
  "children"?: string;
  /**
   * number of infants
   */
  "infants"?: string;
  /**
   * number of pets
   */
  "pets"?: string;
  /**
   * minimum nightly price
   */
  "price_min"?: string;
  /**
   * maximum nightly price
   */
  "price_max"?: string;
  /**
   * entire_home, private_room, shared_room or hotel_room
   */
  "room_type"?: string;
  /**
   * minimum bedrooms
   */
  "min_bedrooms"?: string;
  /**
   * minimum beds
   */
  "min_beds"?: string;
  /**
   * minimum bathrooms
   */
  "min_bathrooms"?: string;
  /**
   * result page, 1-based (18 listings per page)
   */
  "page"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchMapParams {
  /**
   * latitude of the north-east corner of the box (decimal degrees)
   */
  "ne_lat"?: number;
  /**
   * longitude of the north-east corner of the box
   */
  "ne_lng"?: number;
  /**
   * latitude of the south-west corner of the box
   */
  "sw_lat"?: number;
  /**
   * longitude of the south-west corner of the box
   */
  "sw_lng"?: number;
  /**
   * check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: string;
  /**
   * number of children
   */
  "children"?: string;
  /**
   * number of infants
   */
  "infants"?: string;
  /**
   * number of pets
   */
  "pets"?: string;
  /**
   * minimum nightly price, in `currency`
   */
  "price_min"?: string;
  /**
   * maximum nightly price, in `currency`
   */
  "price_max"?: string;
  /**
   * entire_home, private_room, shared_room or hotel_room
   */
  "room_type"?: string;
  /**
   * minimum bedrooms
   */
  "min_bedrooms"?: string;
  /**
   * minimum beds
   */
  "min_beds"?: string;
  /**
   * minimum bathrooms
   */
  "min_bathrooms"?: string;
  /**
   * ISO currency code for prices, e.g. USD, EUR, GBP
   */
  "currency"?: string;
  /**
   * result page, 1-based (18 listings per page)
   */
  "page"?: number;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class AirbnbClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * Airbnb stays for a destination, one page (18 listings), with the top listings
   * optionally carrying full details.
   *
   * Same results as /search. With details=true the first top listings carry details
   * (full description, all photos, guest occupancy) and the other rows carry details:
   * null.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   *
   * Parameters:
   *   location (string): destination to search (city, neighborhood, address), e.g.
   *     "Rome"
   *   checkin (string): check-in date YYYY-MM-DD
   *   checkout (string): check-out date YYYY-MM-DD
   *   adults (string): number of adults
   *   price_min (string): minimum nightly price
   *   price_max (string): maximum nightly price
   *   room_type (string): entire_home, private_room, shared_room or hotel_room
   *   details (boolean): true to add full listing details to the top results
   *   top (integer): how many top results to enrich when details=true, 1 to 5. One of:
   *     1, 2, 3, 4, 5
   *   page (integer): result page, 1-based (18 listings per page)
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
  /**
   * One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
   * address, rating and guest occupancy.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   *
   * Parameters:
   *   id (string, required): Airbnb listing (room) id, the number in
   *     https://www.airbnb.com/rooms/<id>
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  listingById(params: ListingByIdParams): Promise<Record<string, any>>;
  /**
   * Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's
   * own order.
   *
   * Price is as shown (total for the stay when dates are given). Returns page_count and
   * has_more for walking the pages.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   *
   * Parameters:
   *   location (string): destination to search (city, neighborhood, address), e.g.
   *     "Paris"
   *   checkin (string): check-in date YYYY-MM-DD
   *   checkout (string): check-out date YYYY-MM-DD
   *   adults (string): number of adults
   *   children (string): number of children
   *   infants (string): number of infants
   *   pets (string): number of pets
   *   price_min (string): minimum nightly price
   *   price_max (string): maximum nightly price
   *   room_type (string): entire_home, private_room, shared_room or hotel_room
   *   min_bedrooms (string): minimum bedrooms
   *   min_beds (string): minimum beds
   *   min_bathrooms (string): minimum bathrooms
   *   page (integer): result page, 1-based (18 listings per page)
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  search(params?: SearchParams): Promise<Record<string, any>>;
  /**
   * Airbnb stays inside a map box, as "search as I move the map" shows them, one page of
   * up to 18 listings in Airbnb's order.
   *
   * Without checkin/checkout Airbnb prices each listing for its own suggested short
   * stay, given in `stay`. price_total is the whole stay as Airbnb shows it and
   * price_nightly is the rate before fees and taxes. location_is_approximate is true
   * when the pin is not the exact address. Also returns page, page_count and has_more.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   *
   * Parameters:
   *   ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
   *   ne_lng (number): longitude of the north-east corner of the box
   *   sw_lat (number): latitude of the south-west corner of the box
   *   sw_lng (number): longitude of the south-west corner of the box
   *   checkin (string): check-in date YYYY-MM-DD
   *   checkout (string): check-out date YYYY-MM-DD
   *   adults (string): number of adults
   *   children (string): number of children
   *   infants (string): number of infants
   *   pets (string): number of pets
   *   price_min (string): minimum nightly price, in `currency`
   *   price_max (string): maximum nightly price, in `currency`
   *   room_type (string): entire_home, private_room, shared_room or hotel_room
   *   min_bedrooms (string): minimum bedrooms
   *   min_beds (string): minimum beds
   *   min_bathrooms (string): minimum bathrooms
   *   currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
   *   page (integer): result page, 1-based (18 listings per page)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  searchMap(params?: SearchMapParams): Promise<Record<string, any>>;
}
