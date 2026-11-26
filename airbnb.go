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

// Explore: One-call stay discovery: search a location and optionally enrich the top results
// with full listing details. Chains search -> listing server-side.
//
// Parameters:
//
//   - location (string, required): Destination to search (city, neighborhood,
//     address). Alias: q
//   - checkin (string): Check-in date YYYY-MM-DD
//   - checkout (string): Check-out date YYYY-MM-DD
//   - adults (integer): Number of adults
//   - price_min (integer): Minimum nightly price filter
//   - price_max (integer): Maximum nightly price filter
//   - room_type (string): Room type filter. One of: entire_home, private_room,
//     shared_room, hotel_room
//   - details (boolean): Enrich the top results with full listing details
//     (description, images, occupancy)
//   - top (integer): How many top results to enrich when details=true. One of: 1, 2,
//     3, 4, 5
//   - page (integer): Source result page (18 per page)
//   - limit (integer): Max listings returned from the fetched page
//   - offset (integer): Offset within the fetched page
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params, "location")
}

// ListingById: Fetch a single Airbnb listing by id: name, description, images, coordinates,
// address, rating and occupancy.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - id (string, required): Airbnb listing (room) id
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
func (c *Client) ListingById(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/listing/{id}", params, "id")
}

// Search: Search Airbnb stays by location and dates; returns listings with name, price,
// rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - location (string, required): Destination to search (city, neighborhood,
//     address). Alias: q
//   - checkin (string): Check-in date YYYY-MM-DD
//   - checkout (string): Check-out date YYYY-MM-DD
//   - adults (integer): Number of adults
//   - children (integer): Number of children
//   - infants (integer): Number of infants
//   - pets (integer): Number of pets
//   - price_min (integer): Minimum nightly price filter
//   - price_max (integer): Maximum nightly price filter
//   - room_type (string): Room type filter. One of: entire_home, private_room,
//     shared_room, hotel_room
//   - min_bedrooms (integer): Minimum bedrooms
//   - min_beds (integer): Minimum beds
//   - min_bathrooms (integer): Minimum bathrooms
//   - page (integer): Source result page (18 listings per page)
//   - limit (integer): Max listings returned from the fetched page
//   - offset (integer): Offset within the fetched page
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params, "location")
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
