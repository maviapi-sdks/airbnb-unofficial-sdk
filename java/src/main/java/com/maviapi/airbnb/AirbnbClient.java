// Unofficial Airbnb API client for Java 11+.
// Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb

package com.maviapi.airbnb;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Airbnb API client. Every method returns the response body: a JSON document. */
public class AirbnbClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public AirbnbClient() {
        this(null, null);
    }

    public AirbnbClient(String apiKey) {
        this(apiKey, null);
    }

    public AirbnbClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/airbnb";
    }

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
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
    }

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
    public String listingById(Map<String, Object> params) {
        return get("/listing/{id}", params, "id");
    }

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
    public String search(Map<String, Object> params) {
        return get("/search", params);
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
    public String searchMap(Map<String, Object> params) {
        return get("/search-map", params);
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "airbnb-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
