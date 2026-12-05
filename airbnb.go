// Package airbnb is an unofficial Airbnb API client.
//
// Search Airbnb short-term rental listings by location and dates, and fetch listing
// details — clean JSON from Airbnb's server-rendered search and listing pages.
//
// Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb
package airbnb

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Airbnb API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/airbnb",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Explore: Airbnb stays for a destination, one page (18 listings), with the top listings
// optionally carrying full details.
//
// Same results as /search. With details=true the first top listings carry details
// (full description, all photos, guest occupancy) and the other rows carry details:
// null.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - location (string): destination to search (city, neighborhood, address), e.g.
//     "Rome"
//   - checkin (string): check-in date YYYY-MM-DD
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (string): number of adults
//   - price_min (string): minimum nightly price
//   - price_max (string): maximum nightly price
//   - room_type (string): entire_home, private_room, shared_room or hotel_room
//   - details (boolean): true to add full listing details to the top results
//   - top (integer): how many top results to enrich when details=true, 1 to 5. One of:
//     1, 2, 3, 4, 5
//   - page (integer): result page, 1-based (18 listings per page)
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params)
}

// ListingById: One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
// address, rating and guest occupancy.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - id (string, required): Airbnb listing (room) id, the number in
//     https://www.airbnb.com/rooms/<id>
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) ListingById(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/listing/{id}", params, "id")
}

// Search: Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's
// own order.
//
// Price is as shown (total for the stay when dates are given). Returns page_count and
// has_more for walking the pages.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - location (string): destination to search (city, neighborhood, address), e.g.
//     "Paris"
//   - checkin (string): check-in date YYYY-MM-DD
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (string): number of adults
//   - children (string): number of children
//   - infants (string): number of infants
//   - pets (string): number of pets
//   - price_min (string): minimum nightly price
//   - price_max (string): maximum nightly price
//   - room_type (string): entire_home, private_room, shared_room or hotel_room
//   - min_bedrooms (string): minimum bedrooms
//   - min_beds (string): minimum beds
//   - min_bathrooms (string): minimum bathrooms
//   - page (integer): result page, 1-based (18 listings per page)
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params)
}

// SearchMap: Airbnb stays inside a map box, as "search as I move the map" shows them, one page of
// up to 18 listings in Airbnb's order.
//
// Without checkin/checkout Airbnb prices each listing for its own suggested short
// stay, given in `stay`. price_total is the whole stay as Airbnb shows it and
// price_nightly is the rate before fees and taxes. location_is_approximate is true
// when the pin is not the exact address. Also returns page, page_count and has_more.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
//   - ne_lng (number): longitude of the north-east corner of the box
//   - sw_lat (number): latitude of the south-west corner of the box
//   - sw_lng (number): longitude of the south-west corner of the box
//   - checkin (string): check-in date YYYY-MM-DD
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (string): number of adults
//   - children (string): number of children
//   - infants (string): number of infants
//   - pets (string): number of pets
//   - price_min (string): minimum nightly price, in `currency`
//   - price_max (string): maximum nightly price, in `currency`
//   - room_type (string): entire_home, private_room, shared_room or hotel_room
//   - min_bedrooms (string): minimum bedrooms
//   - min_beds (string): minimum beds
//   - min_bathrooms (string): minimum bathrooms
//   - currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
//   - page (integer): result page, 1-based (18 listings per page)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) SearchMap(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search-map", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "airbnb-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
