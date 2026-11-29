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
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ListingByIdParams {
  /**
   * Airbnb listing (room) id, the number in https://www.airbnb.com/rooms/<id>
   */
  "id": string;
  undefined?: string;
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
  undefined?: string;
  undefined?: string;
  undefined?: string;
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
  undefined?: string;
}

export declare class AirbnbClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * Airbnb stays for a destination, one result page (18 listings) in Airbnb's own order,
   * like /search, and when details=true the first `top` listings also carry `details`
   * with their full description, all photos and guest occupancy (the other rows then
   * carry details: null).
   *
   * Each successful request uses 5 credits.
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
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
  /**
   * One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
   * address, rating and guest occupancy.
   *
   * Each successful request uses 5 credits.
   *
   * Parameters:
   *   id (string, required): Airbnb listing (room) id, the number in
   *     https://www.airbnb.com/rooms/<id>
   *   undefined (string)
   */
  listingById(params: ListingByIdParams): Promise<Record<string, any>>;
  /**
   * Airbnb stays for a destination, one result page (18 listings) at a time in Airbnb's
   * own order: name, title, subtitle, rating, price as shown (total for the stay when
   * dates are given), room facts, coordinates and photos. Also returns page_count and
   * has_more for walking the pages.
   *
   * Each successful request uses 5 credits.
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
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  search(params?: SearchParams): Promise<Record<string, any>>;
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
   *   undefined (string)
   */
  searchMap(params?: SearchMapParams): Promise<Record<string, any>>;
}
