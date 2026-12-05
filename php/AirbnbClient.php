<?php

// Unofficial Airbnb API client for PHP.
// Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb

declare(strict_types=1);

namespace AirbnbSdk;

/** An error status answered by the API. */
class ApiError extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
    ) {
        parent::__construct("$status $errorCode: $message", $status);
    }
}

class AirbnbClient
{
    public const DEMO_KEY = 'mvk_test_playground_5f3c1a8d';

    private string $apiKey;
    private string $baseUrl;

    /**
     * With no $apiKey it uses the MAVIAPI_API_KEY environment variable, then the
     * shared demo key.
     */
    public function __construct(?string $apiKey = null, ?string $baseUrl = null, private int $timeout = 120)
    {
        $this->apiKey = $apiKey ?: (getenv('MAVIAPI_API_KEY') ?: self::DEMO_KEY);
        $root = $baseUrl ?: (getenv('MAVIAPI_BASE_URL') ?: 'https://api.maviapi.com');
        $this->baseUrl = rtrim($root, '/') . '/v1/sites/airbnb';
    }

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
     *   $location (string): destination to search (city, neighborhood, address), e.g.
     *     "Rome"
     *   $checkin (string): check-in date YYYY-MM-DD
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (string): number of adults
     *   $price_min (string): minimum nightly price
     *   $price_max (string): maximum nightly price
     *   $room_type (string): entire_home, private_room, shared_room or hotel_room
     *   $details (boolean): true to add full listing details to the top results
     *   $top (integer): how many top results to enrich when details=true, 1 to 5. One
     *     of: 1, 2, 3, 4, 5
     *   $page (integer): result page, 1-based (18 listings per page)
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   $cursor (string): pagination.next_cursor of the previous page, sent with the
     *     same other params: the next page of the same stored copy of the list, so a walk
     *     never skips or repeats a row when the cache refreshes or the site reorders. A
     *     cursor for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function explore(?string $location = null, ?string $checkin = null, ?string $checkout = null, ?string $adults = null, ?string $price_min = null, ?string $price_max = null, ?string $room_type = null, ?bool $details = null, ?int $top = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?string $fields = null, ?string $cursor = null, ?int $max_age = null): array
    {
        return $this->get('/explore', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'price_min' => $price_min, 'price_max' => $price_max, 'room_type' => $room_type, 'details' => $details, 'top' => $top, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'fields' => $fields, 'cursor' => $cursor, 'max_age' => $max_age]);
    }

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
     *   $id (string, required): Airbnb listing (room) id, the number in
     *     https://www.airbnb.com/rooms/<id>
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function listingById(string $id, ?int $max_age = null): array
    {
        return $this->get('/listing/{id}', ['id' => $id, 'max_age' => $max_age]);
    }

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
     *   $location (string): destination to search (city, neighborhood, address), e.g.
     *     "Paris"
     *   $checkin (string): check-in date YYYY-MM-DD
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (string): number of adults
     *   $children (string): number of children
     *   $infants (string): number of infants
     *   $pets (string): number of pets
     *   $price_min (string): minimum nightly price
     *   $price_max (string): maximum nightly price
     *   $room_type (string): entire_home, private_room, shared_room or hotel_room
     *   $min_bedrooms (string): minimum bedrooms
     *   $min_beds (string): minimum beds
     *   $min_bathrooms (string): minimum bathrooms
     *   $page (integer): result page, 1-based (18 listings per page)
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   $cursor (string): pagination.next_cursor of the previous page, sent with the
     *     same other params: the next page of the same stored copy of the list, so a walk
     *     never skips or repeats a row when the cache refreshes or the site reorders. A
     *     cursor for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function search(?string $location = null, ?string $checkin = null, ?string $checkout = null, ?string $adults = null, ?string $children = null, ?string $infants = null, ?string $pets = null, ?string $price_min = null, ?string $price_max = null, ?string $room_type = null, ?string $min_bedrooms = null, ?string $min_beds = null, ?string $min_bathrooms = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?string $fields = null, ?string $cursor = null, ?int $max_age = null): array
    {
        return $this->get('/search', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'infants' => $infants, 'pets' => $pets, 'price_min' => $price_min, 'price_max' => $price_max, 'room_type' => $room_type, 'min_bedrooms' => $min_bedrooms, 'min_beds' => $min_beds, 'min_bathrooms' => $min_bathrooms, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'fields' => $fields, 'cursor' => $cursor, 'max_age' => $max_age]);
    }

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
     *   $ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
     *   $ne_lng (number): longitude of the north-east corner of the box
     *   $sw_lat (number): latitude of the south-west corner of the box
     *   $sw_lng (number): longitude of the south-west corner of the box
     *   $checkin (string): check-in date YYYY-MM-DD
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (string): number of adults
     *   $children (string): number of children
     *   $infants (string): number of infants
     *   $pets (string): number of pets
     *   $price_min (string): minimum nightly price, in `currency`
     *   $price_max (string): maximum nightly price, in `currency`
     *   $room_type (string): entire_home, private_room, shared_room or hotel_room
     *   $min_bedrooms (string): minimum bedrooms
     *   $min_beds (string): minimum beds
     *   $min_bathrooms (string): minimum bathrooms
     *   $currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
     *   $page (integer): result page, 1-based (18 listings per page)
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function searchMap(?float $ne_lat = null, ?float $ne_lng = null, ?float $sw_lat = null, ?float $sw_lng = null, ?string $checkin = null, ?string $checkout = null, ?string $adults = null, ?string $children = null, ?string $infants = null, ?string $pets = null, ?string $price_min = null, ?string $price_max = null, ?string $room_type = null, ?string $min_bedrooms = null, ?string $min_beds = null, ?string $min_bathrooms = null, ?string $currency = null, ?int $page = null, ?int $max_age = null): array
    {
        return $this->get('/search-map', ['ne_lat' => $ne_lat, 'ne_lng' => $ne_lng, 'sw_lat' => $sw_lat, 'sw_lng' => $sw_lng, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'infants' => $infants, 'pets' => $pets, 'price_min' => $price_min, 'price_max' => $price_max, 'room_type' => $room_type, 'min_bedrooms' => $min_bedrooms, 'min_beds' => $min_beds, 'min_bathrooms' => $min_bathrooms, 'currency' => $currency, 'page' => $page, 'max_age' => $max_age]);
    }

    /**
     * @param array<string, scalar|null> $params
     * @return array<string, mixed>
     */
    private function get(string $path, array $params): array
    {
        $query = [];
        foreach ($params as $name => $value) {
            if ($value === null) {
                continue;
            }
            $text = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;
            $token = '{' . $name . '}';
            if (str_contains($path, $token)) {
                $path = str_replace($token, rawurlencode($text), $path);
            } else {
                $query[$name] = $text;
            }
        }
        $curl = curl_init($this->baseUrl . $path . ($query ? '?' . http_build_query($query) : ''));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_USERAGENT => 'airbnb-unofficial-sdk/0.1.0 (php)',
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->apiKey, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        if ($body === false) {
            throw new ApiError(0, 'network_error', curl_error($curl));
        }
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $data = json_decode($body, true);
        if ($status >= 400) {
            $detail = is_array($data) ? $data : [];
            throw new ApiError(
                $status,
                (string) ($detail['error'] ?? 'http_error'),
                (string) ($detail['message'] ?? substr($body, 0, 200)),
            );
        }
        return is_array($data) ? $data : [];
    }
}
