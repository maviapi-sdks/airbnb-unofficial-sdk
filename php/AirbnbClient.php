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
     * One-call stay discovery: search a location and optionally enrich the top results
     * with full listing details. Chains search -> listing server-side.
     *
     * Parameters:
     *   $location (string, required): Destination to search (city, neighborhood,
     *     address). Alias: q
     *   $checkin (string): Check-in date YYYY-MM-DD
     *   $checkout (string): Check-out date YYYY-MM-DD
     *   $adults (integer): Number of adults
     *   $price_min (integer): Minimum nightly price filter
     *   $price_max (integer): Maximum nightly price filter
     *   $room_type (string): Room type filter. One of: entire_home, private_room,
     *     shared_room, hotel_room
     *   $details (boolean): Enrich the top results with full listing details
     *     (description, images, occupancy)
     *   $top (integer): How many top results to enrich when details=true. One of: 1, 2,
     *     3, 4, 5
     *   $page (integer): Source result page (18 per page)
     *   $limit (integer): Max listings returned from the fetched page
     *   $offset (integer): Offset within the fetched page
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(string $location, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $price_min = null, ?int $price_max = null, ?string $room_type = null, ?bool $details = null, ?int $top = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'price_min' => $price_min, 'price_max' => $price_max, 'room_type' => $room_type, 'details' => $details, 'top' => $top, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Fetch a single Airbnb listing by id: name, description, images, coordinates,
     * address, rating and occupancy.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $id (string, required): Airbnb listing (room) id
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function listingById(string $id, ?bool $refresh = null, ?string $undefined = null): array
    {
        return $this->get('/listing/{id}', ['id' => $id, 'refresh' => $refresh, undefined => $undefined]);
    }

    /**
     * Search Airbnb stays by location and dates; returns listings with name, price,
     * rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $location (string, required): Destination to search (city, neighborhood,
     *     address). Alias: q
     *   $checkin (string): Check-in date YYYY-MM-DD
     *   $checkout (string): Check-out date YYYY-MM-DD
     *   $adults (integer): Number of adults
     *   $children (integer): Number of children
     *   $infants (integer): Number of infants
     *   $pets (integer): Number of pets
     *   $price_min (integer): Minimum nightly price filter
     *   $price_max (integer): Maximum nightly price filter
     *   $room_type (string): Room type filter. One of: entire_home, private_room,
     *     shared_room, hotel_room
     *   $min_bedrooms (integer): Minimum bedrooms
     *   $min_beds (integer): Minimum beds
     *   $min_bathrooms (integer): Minimum bathrooms
     *   $page (integer): Source result page (18 listings per page)
     *   $limit (integer): Max listings returned from the fetched page
     *   $offset (integer): Offset within the fetched page
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function search(string $location, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $infants = null, ?int $pets = null, ?int $price_min = null, ?int $price_max = null, ?string $room_type = null, ?int $min_bedrooms = null, ?int $min_beds = null, ?int $min_bathrooms = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/search', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'infants' => $infants, 'pets' => $pets, 'price_min' => $price_min, 'price_max' => $price_max, 'room_type' => $room_type, 'min_bedrooms' => $min_bedrooms, 'min_beds' => $min_beds, 'min_bathrooms' => $min_bathrooms, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
