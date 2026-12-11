# Airbnb Unofficial SDK

Unofficial **Airbnb API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Search Airbnb short-term rental listings by location and dates, and fetch listing details — clean JSON from Airbnb's server-rendered search and listing pages.

- **4 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/airbnb?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Airbnb (airbnb.com). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/airbnb-unofficial-sdk#subdirectory=python"
```

```python
from airbnb_sdk import AirbnbClient

client = AirbnbClient()  # or AirbnbClient("mvk_live_...")
result = client.explore(location="Rome")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/airbnb-unofficial-sdk
```

```javascript
import { AirbnbClient } from "airbnb-unofficial-sdk";

const client = new AirbnbClient(); // or new AirbnbClient({ apiKey: "mvk_live_..." })
const result = await client.explore({ location: "Rome" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/airbnb-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	airbnb "github.com/maviapi-sdks/airbnb-unofficial-sdk"
)

func main() {
	client := airbnb.New("") // or airbnb.New("mvk_live_...")
	result, err := client.Explore(context.Background(), airbnb.Params{"location": "Rome"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.airbnb-unofficial-sdk vcs https://github.com/maviapi-sdks/airbnb-unofficial-sdk
composer require maviapi-sdks/airbnb-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use AirbnbSdk\AirbnbClient;

$client = new AirbnbClient(); // or new AirbnbClient('mvk_live_...')
$result = $client->explore(location: 'Rome');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "airbnb_sdk", git: "https://github.com/maviapi-sdks/airbnb-unofficial-sdk", branch: "main"
```

```ruby
require "airbnb_sdk"

client = AirbnbSdk::Client.new # or AirbnbSdk::Client.new(api_key: "mvk_live_...")
result = client.explore(location: "Rome")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>airbnb-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`AirbnbClient.java`](java/src/main/java/com/maviapi/airbnb/AirbnbClient.java) into your project.

```java
import com.maviapi.airbnb.AirbnbClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        AirbnbClient client = new AirbnbClient(); // or new AirbnbClient("mvk_live_...")
        String json = client.explore(Map.of("location", "Rome"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/airbnb-unofficial-sdk
dotnet add reference airbnb-unofficial-sdk/csharp/AirbnbSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`AirbnbClient.cs`](csharp/AirbnbClient.cs) into your project.

```csharp
using AirbnbSdk;

var client = new AirbnbClient(); // or new AirbnbClient("mvk_live_...")
var result = await client.ExploreAsync(new Dictionary<string, object?> { ["location"] = "Rome" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /explore`](#get-explore) | Airbnb stays for a destination, one page (18 listings), with the top listings optionally carrying full details. | 5 |
| [`GET /listing/{id}`](#get-listingid) | One Airbnb listing (room) by id: name, description, photo URLs, coordinates, address, rating and guest occupancy. | 5 |
| [`GET /search`](#get-search) | Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's own order. | 5 |
| [`GET /search-map`](#get-search-map) | Airbnb stays inside a map box, as "search as I move the map" shows them, one page of up to 18 listings in Airbnb's order. | 5 |

Try each one in the browser on the [Airbnb API page](https://maviapi.com/apis/airbnb?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/airbnb`. API version 2026-12-02. The same contract is in [`openapi.json`](openapi.json).

### `GET /explore`

Airbnb stays for a destination, one page (18 listings), with the top listings optionally carrying full details.

Same results as /search. With details=true the first top listings carry details (full description, all photos, guest occupancy) and the other rows carry details: null.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `location` (string, optional): destination to search (city, neighborhood, address), e.g. "Rome". Example: `Rome`.
- `checkin` (string, optional): check-in date YYYY-MM-DD.
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (string, optional): number of adults.
- `price_min` (string, optional): minimum nightly price.
- `price_max` (string, optional): maximum nightly price.
- `room_type` (string, optional): entire_home, private_room, shared_room or hotel_room.
- `details` (boolean, optional): true to add full listing details to the top results. Example: `false`.
- `top` (integer, optional): how many top results to enrich when details=true, 1 to 5. One of: `1`, `2`, `3`, `4`, `5`. Example: `3`.
- `page` (integer, optional): result page, 1-based (18 listings per page). Example: `1`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "location": "Rome",
    "page": 1,
    "page_count": 15,
    "has_more": true,
    "listings": [
      {
        "id": "48090007",
        "url": "https://www.airbnb.com/rooms/48090007",
        "name": "Colosseum art déco' elegant room",
        "title": "Room in Rome",
        "subtitle": "Colosseum art déco' elegant room",
        "rating": {
          "value": 4.82,
          "count": 325
        },
        "price": {
          "amount": 61,
          "currency": "€",
          "display": "€61",
          "original": "€105",
          "qualifier": "total",
          "label": "€61 total",
          "secondary": null
        },
        "room_info": [
          "Business host"
        ],
        "coordinate": {
          "latitude": 41.8888,
          "longitude": 12.4954
        },
        "images": [
          "https://a0.muscache.com/im/pictures/60fa9dcc-1697-47ba-be52-f3fde6617851.jpg"
        ]
      }
    ],
    "pagination": {
      "count": 18,
      "has_more": true,
      "next_cursor": "WzEsIjhmYjc2OGM5IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-27T09:43:13.745Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /listing/{id}`

One Airbnb listing (room) by id: name, description, photo URLs, coordinates, address, rating and guest occupancy.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `listing_by_id` (Python, Ruby) · `listingById` (JavaScript/TypeScript, PHP, Java) · `ListingById` (Go) · `ListingByIdAsync` (C#)

Parameters:

- `id` (string, required, in the path): Airbnb listing (room) id, the number in https://www.airbnb.com/rooms/<id>. Example: `36874457`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "id": "36874457",
    "url": "https://www.airbnb.com/rooms/36874457",
    "name": "a room with a postcard view",
    "description": "In the heart of the trendy Marais district,an attic ,18th century little room with a great view.Very good place to spend a night and have a rest after a sightseeing.",
    "images": [
      "https://a0.muscache.com/im/pictures/ad516954-79e3-4b4d-affe-0dfb669db2f5.jpg"
    ],
    "coordinate": {
      "latitude": 48.8577,
      "longitude": 2.35649
    },
    "address": {
      "locality": "Paris",
      "region": null,
      "country": null
    },
    "rating": {
      "value": 4.77,
      "count": 233
    },
    "occupancy": 1,
    "fetched_at": "2026-11-27T09:43:11.784Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search`

Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's own order.

Price is as shown (total for the stay when dates are given). Returns page_count and has_more for walking the pages.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `location` (string, optional): destination to search (city, neighborhood, address), e.g. "Paris". Example: `Paris`.
- `checkin` (string, optional): check-in date YYYY-MM-DD.
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (string, optional): number of adults.
- `children` (string, optional): number of children.
- `infants` (string, optional): number of infants.
- `pets` (string, optional): number of pets.
- `price_min` (string, optional): minimum nightly price.
- `price_max` (string, optional): maximum nightly price.
- `room_type` (string, optional): entire_home, private_room, shared_room or hotel_room.
- `min_bedrooms` (string, optional): minimum bedrooms.
- `min_beds` (string, optional): minimum beds.
- `min_bathrooms` (string, optional): minimum bathrooms.
- `page` (integer, optional): result page, 1-based (18 listings per page). Example: `1`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "location": "Paris",
    "page": 1,
    "page_count": 15,
    "has_more": true,
    "listings": [
      {
        "id": "1049191757120097973",
        "url": "https://www.airbnb.com/rooms/1049191757120097973",
        "name": "Tiny Attic near Notre Dame, access after 22:00",
        "title": "Room in Paris",
        "subtitle": "Tiny Attic near Notre Dame, access after 22:00",
        "rating": {
          "value": 4.75,
          "count": 237
        },
        "price": {
          "amount": 28,
          "currency": "€",
          "display": "€28",
          "original": "€42",
          "qualifier": "total",
          "label": "€28 total",
          "secondary": null
        },
        "room_info": [
          "Individual host"
        ],
        "coordinate": {
          "latitude": 48.85168361969195,
          "longitude": 2.3449184636806324
        },
        "images": [
          "https://a0.muscache.com/im/pictures/hosting/Hosting-1049191757120097973/original/3f3755c6-a578-4a27-9d2f-19f5d49840c3.jpeg"
        ]
      }
    ],
    "pagination": {
      "count": 18,
      "has_more": true,
      "next_cursor": "WzEsIjhhZjEzOWI3IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-27T09:43:12.887Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search-map`

Airbnb stays inside a map box, as "search as I move the map" shows them, one page of up to 18 listings in Airbnb's order.

Without checkin/checkout Airbnb prices each listing for its own suggested short stay, given in `stay`. price_total is the whole stay as Airbnb shows it and price_nightly is the rate before fees and taxes. location_is_approximate is true when the pin is not the exact address. Also returns page, page_count and has_more.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search_map` (Python, Ruby) · `searchMap` (JavaScript/TypeScript, PHP, Java) · `SearchMap` (Go) · `SearchMapAsync` (C#)

Parameters:

- `ne_lat` (number, optional): latitude of the north-east corner of the box (decimal degrees). Example: `48.87`.
- `ne_lng` (number, optional): longitude of the north-east corner of the box. Example: `2.37`.
- `sw_lat` (number, optional): latitude of the south-west corner of the box. Example: `48.85`.
- `sw_lng` (number, optional): longitude of the south-west corner of the box. Example: `2.33`.
- `checkin` (string, optional): check-in date YYYY-MM-DD.
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (string, optional): number of adults.
- `children` (string, optional): number of children.
- `infants` (string, optional): number of infants.
- `pets` (string, optional): number of pets.
- `price_min` (string, optional): minimum nightly price, in `currency`.
- `price_max` (string, optional): maximum nightly price, in `currency`.
- `room_type` (string, optional): entire_home, private_room, shared_room or hotel_room.
- `min_bedrooms` (string, optional): minimum bedrooms.
- `min_beds` (string, optional): minimum beds.
- `min_bathrooms` (string, optional): minimum bathrooms.
- `currency` (string, optional): ISO currency code for prices, e.g. USD, EUR, GBP. Example: `USD`.
- `page` (integer, optional): result page, 1-based (18 listings per page). Example: `1`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "bounds": {
      "ne_lat": 48.87,
      "ne_lng": 2.37,
      "sw_lat": 48.85,
      "sw_lng": 2.33
    },
    "page": 1,
    "page_count": 15,
    "has_more": true,
    "listings": [
      {
        "id": "1608106044729305914",
        "url": "https://www.airbnb.com/rooms/1608106044729305914?check_in=2026-12-01&check_out=2026-12-02",
        "name": "New Hotel Republique",
        "title": null,
        "subtitle": null,
        "rating": {
          "value": 4.53,
          "count": 64
        },
        "room_info": [
          "Pets allowed"
        ],
        "coordinate": {
          "latitude": 48.8661,
          "longitude": 2.3685
        },
        "images": [
          "https://a0.muscache.com/im/pictures/BnbProperty/BnbProperty-1648566480666575963/original/c247948c-2f45-4ae5-8295-e3d158945cb6.jpeg"
        ],
        "price_total": 177,
        "price_nightly": 152.25,
        "currency": "USD",
        "stay": {
          "checkin": "2026-12-01",
          "checkout": "2026-12-02"
        },
        "property_type": "Room in hotel",
        "location_is_approximate": false
      }
    ],
    "pagination": {
      "count": 18,
      "has_more": true,
      "next_cursor": "WzEsIjhjOTA2ZGNmIixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-28T14:51:11.596Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Airbnb API page](https://maviapi.com/apis/airbnb?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/airbnb/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/airbnb/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb) and get an API for it.

Other unofficial SDKs: [A101](https://github.com/maviapi-sdks/a101-unofficial-sdk) · [Amazon Türkiye](https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [Bubilet](https://github.com/maviapi-sdks/bubilet-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Maps](https://github.com/maviapi-sdks/google-maps-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Hepsiburada](https://github.com/maviapi-sdks/hepsiburada-unofficial-sdk) · [Instagram](https://github.com/maviapi-sdks/instagram-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
