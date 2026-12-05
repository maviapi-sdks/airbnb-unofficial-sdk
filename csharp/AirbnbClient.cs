// Unofficial Airbnb API client for .NET.
// Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace AirbnbSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class AirbnbClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public AirbnbClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/airbnb";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // Airbnb stays for a destination, one page (18 listings), with the top listings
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
    //   location (string): destination to search (city, neighborhood, address), e.g.
    //     "Rome"
    //   checkin (string): check-in date YYYY-MM-DD
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (string): number of adults
    //   price_min (string): minimum nightly price
    //   price_max (string): maximum nightly price
    //   room_type (string): entire_home, private_room, shared_room or hotel_room
    //   details (boolean): true to add full listing details to the top results
    //   top (integer): how many top results to enrich when details=true, 1 to 5. One of:
    //     1, 2, 3, 4, 5
    //   page (integer): result page, 1-based (18 listings per page)
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken);

    // One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
    // address, rating and guest occupancy.
    //
    // Each successful request uses 5 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   id (string, required): Airbnb listing (room) id, the number in
    //     https://www.airbnb.com/rooms/<id>
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ListingByIdAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/listing/{id}", parameters, cancellationToken, "id");

    // Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's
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
    //   location (string): destination to search (city, neighborhood, address), e.g.
    //     "Paris"
    //   checkin (string): check-in date YYYY-MM-DD
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (string): number of adults
    //   children (string): number of children
    //   infants (string): number of infants
    //   pets (string): number of pets
    //   price_min (string): minimum nightly price
    //   price_max (string): maximum nightly price
    //   room_type (string): entire_home, private_room, shared_room or hotel_room
    //   min_bedrooms (string): minimum bedrooms
    //   min_beds (string): minimum beds
    //   min_bathrooms (string): minimum bathrooms
    //   page (integer): result page, 1-based (18 listings per page)
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken);

    // Airbnb stays inside a map box, as "search as I move the map" shows them, one page of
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
    //   ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
    //   ne_lng (number): longitude of the north-east corner of the box
    //   sw_lat (number): latitude of the south-west corner of the box
    //   sw_lng (number): longitude of the south-west corner of the box
    //   checkin (string): check-in date YYYY-MM-DD
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (string): number of adults
    //   children (string): number of children
    //   infants (string): number of infants
    //   pets (string): number of pets
    //   price_min (string): minimum nightly price, in `currency`
    //   price_max (string): maximum nightly price, in `currency`
    //   room_type (string): entire_home, private_room, shared_room or hotel_room
    //   min_bedrooms (string): minimum bedrooms
    //   min_beds (string): minimum beds
    //   min_bathrooms (string): minimum bathrooms
    //   currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
    //   page (integer): result page, 1-based (18 listings per page)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchMapAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search-map", parameters, cancellationToken);

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("airbnb-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
