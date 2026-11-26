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

    // One-call stay discovery: search a location and optionally enrich the top results
    // with full listing details. Chains search -> listing server-side.
    //
    // Parameters:
    //   location (string, required): Destination to search (city, neighborhood,
    //     address). Alias: q
    //   checkin (string): Check-in date YYYY-MM-DD
    //   checkout (string): Check-out date YYYY-MM-DD
    //   adults (integer): Number of adults
    //   price_min (integer): Minimum nightly price filter
    //   price_max (integer): Maximum nightly price filter
    //   room_type (string): Room type filter. One of: entire_home, private_room,
    //     shared_room, hotel_room
    //   details (boolean): Enrich the top results with full listing details
    //     (description, images, occupancy)
    //   top (integer): How many top results to enrich when details=true. One of: 1, 2,
    //     3, 4, 5
    //   page (integer): Source result page (18 per page)
    //   limit (integer): Max listings returned from the fetched page
    //   offset (integer): Offset within the fetched page
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken, "location");

    // Fetch a single Airbnb listing by id: name, description, images, coordinates,
    // address, rating and occupancy.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   id (string, required): Airbnb listing (room) id
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    public Task<JsonElement> ListingByIdAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/listing/{id}", parameters, cancellationToken, "id");

    // Search Airbnb stays by location and dates; returns listings with name, price,
    // rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   location (string, required): Destination to search (city, neighborhood,
    //     address). Alias: q
    //   checkin (string): Check-in date YYYY-MM-DD
    //   checkout (string): Check-out date YYYY-MM-DD
    //   adults (integer): Number of adults
    //   children (integer): Number of children
    //   infants (integer): Number of infants
    //   pets (integer): Number of pets
    //   price_min (integer): Minimum nightly price filter
    //   price_max (integer): Maximum nightly price filter
    //   room_type (string): Room type filter. One of: entire_home, private_room,
    //     shared_room, hotel_room
    //   min_bedrooms (integer): Minimum bedrooms
    //   min_beds (integer): Minimum beds
    //   min_bathrooms (integer): Minimum bathrooms
    //   page (integer): Source result page (18 listings per page)
    //   limit (integer): Max listings returned from the fetched page
    //   offset (integer): Offset within the fetched page
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken, "location");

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
