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
   * Destination to search (city, neighborhood, address). Alias: q
   */
  "location": string;
  /**
   * Check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * Check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * Number of adults
   */
  "adults"?: number;
  /**
   * Minimum nightly price filter
   */
  "price_min"?: number;
  /**
   * Maximum nightly price filter
   */
  "price_max"?: number;
  /**
   * Room type filter. One of: entire_home, private_room, shared_room, hotel_room
   */
  "room_type"?: string;
  /**
   * Enrich the top results with full listing details (description, images, occupancy)
   */
  "details"?: boolean;
  /**
   * How many top results to enrich when details=true. One of: 1, 2, 3, 4, 5
   */
  "top"?: number;
  /**
   * Source result page (18 per page)
   */
  "page"?: number;
  /**
   * Max listings returned from the fetched page
   */
  "limit"?: number;
  /**
   * Offset within the fetched page
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ListingByIdParams {
  /**
   * Airbnb listing (room) id
   */
  "id": string;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
}

export interface SearchParams {
  /**
   * Destination to search (city, neighborhood, address). Alias: q
   */
  "location": string;
  /**
   * Check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * Check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * Number of adults
   */
  "adults"?: number;
  /**
   * Number of children
   */
  "children"?: number;
  /**
   * Number of infants
   */
  "infants"?: number;
  /**
   * Number of pets
   */
  "pets"?: number;
  /**
   * Minimum nightly price filter
   */
  "price_min"?: number;
  /**
   * Maximum nightly price filter
   */
  "price_max"?: number;
  /**
   * Room type filter. One of: entire_home, private_room, shared_room, hotel_room
   */
  "room_type"?: string;
  /**
   * Minimum bedrooms
   */
  "min_bedrooms"?: number;
  /**
   * Minimum beds
   */
  "min_beds"?: number;
  /**
   * Minimum bathrooms
   */
  "min_bathrooms"?: number;
  /**
   * Source result page (18 listings per page)
   */
  "page"?: number;
  /**
   * Max listings returned from the fetched page
   */
  "limit"?: number;
  /**
   * Offset within the fetched page
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export declare class AirbnbClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * One-call stay discovery: search a location and optionally enrich the top results
   * with full listing details. Chains search -> listing server-side.
   *
   * Parameters:
   *   location (string, required): Destination to search (city, neighborhood,
   *     address). Alias: q
   *   checkin (string): Check-in date YYYY-MM-DD
   *   checkout (string): Check-out date YYYY-MM-DD
   *   adults (integer): Number of adults
   *   price_min (integer): Minimum nightly price filter
   *   price_max (integer): Maximum nightly price filter
   *   room_type (string): Room type filter. One of: entire_home, private_room,
   *     shared_room, hotel_room
   *   details (boolean): Enrich the top results with full listing details
   *     (description, images, occupancy)
   *   top (integer): How many top results to enrich when details=true. One of: 1, 2,
   *     3, 4, 5
   *   page (integer): Source result page (18 per page)
   *   limit (integer): Max listings returned from the fetched page
   *   offset (integer): Offset within the fetched page
   *   refresh (boolean): Bypass and repopulate the cache
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  explore(params: ExploreParams): Promise<Record<string, any>>;
  /**
   * Fetch a single Airbnb listing by id: name, description, images, coordinates,
   * address, rating and occupancy.
   *
   * Each successful request uses 10 credits.
   *
   * Parameters:
   *   id (string, required): Airbnb listing (room) id
   *   refresh (boolean): Bypass and repopulate the cache
   *   undefined (string)
   */
  listingById(params: ListingByIdParams): Promise<Record<string, any>>;
  /**
   * Search Airbnb stays by location and dates; returns listings with name, price,
   * rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).
   *
   * Each successful request uses 10 credits.
   *
   * Parameters:
   *   location (string, required): Destination to search (city, neighborhood,
   *     address). Alias: q
   *   checkin (string): Check-in date YYYY-MM-DD
   *   checkout (string): Check-out date YYYY-MM-DD
   *   adults (integer): Number of adults
   *   children (integer): Number of children
   *   infants (integer): Number of infants
   *   pets (integer): Number of pets
   *   price_min (integer): Minimum nightly price filter
   *   price_max (integer): Maximum nightly price filter
   *   room_type (string): Room type filter. One of: entire_home, private_room,
   *     shared_room, hotel_room
   *   min_bedrooms (integer): Minimum bedrooms
   *   min_beds (integer): Minimum beds
   *   min_bathrooms (integer): Minimum bathrooms
   *   page (integer): Source result page (18 listings per page)
   *   limit (integer): Max listings returned from the fetched page
   *   offset (integer): Offset within the fetched page
   *   refresh (boolean): Bypass and repopulate the cache
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  search(params: SearchParams): Promise<Record<string, any>>;
}
