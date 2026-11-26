# Airbnb Unofficial SDK

Unofficial **Airbnb API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Search Airbnb short-term rental listings by location and dates, and fetch listing details — clean JSON from Airbnb's server-rendered search and listing pages.

- **3 endpoints**, each returning JSON, with one method per endpoint in every language.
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
| [`GET /explore`](#get-explore) | One-call stay discovery: search a location and optionally enrich the top results with full listing details. | 1 |
| [`GET /listing/{id}`](#get-listingid) | Fetch a single Airbnb listing by id: name, description, images, coordinates, address, rating and occupancy. | 10 |
| [`GET /search`](#get-search) | Search Airbnb stays by location and dates; returns listings with name, price, rating, room facts, coordinates and images. | 10 |

Try each one in the browser on the [Airbnb API page](https://maviapi.com/apis/airbnb?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used. |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/airbnb`. API version 2026-11-26. The same contract is in [`openapi.json`](openapi.json).

### `GET /explore`

One-call stay discovery: search a location and optionally enrich the top results with full listing details. Chains search -> listing server-side.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `location` (string, required): Destination to search (city, neighborhood, address). Alias: q. Example: `Rome`.
- `checkin` (string, optional): Check-in date YYYY-MM-DD. Example: `2026-12-26`.
- `checkout` (string, optional): Check-out date YYYY-MM-DD. Example: `2026-12-30`.
- `adults` (integer, optional): Number of adults. Example: `2`.
- `price_min` (integer, optional): Minimum nightly price filter. Example: `50`.
- `price_max` (integer, optional): Maximum nightly price filter. Example: `300`.
- `room_type` (string, optional): Room type filter. One of: `entire_home`, `private_room`, `shared_room`, `hotel_room`. Example: `entire_home`.
- `details` (boolean, optional): Enrich the top results with full listing details (description, images, occupancy). Example: `true`.
- `top` (integer, optional): How many top results to enrich when details=true. One of: `1`, `2`, `3`, `4`, `5`. Example: `3`.
- `page` (integer, optional): Source result page (18 per page). Example: `1`.
- `limit` (integer, optional): Max listings returned from the fetched page. Example: `50`.
- `offset` (integer, optional): Offset within the fetched page. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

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
        "id": "1703490465372485847",
        "url": "https://www.airbnb.com/rooms/1703490465372485847",
        "name": "Beautiful 4-person apartment - 6th arrondissement/Jardin du Luxembourg",
        "title": "Apartment in 6th Arrondissement",
        "subtitle": "Architect-renovated with two balconies",
        "rating": {
          "value": 4.88,
          "count": 8
        },
        "price": {
          "amount": 1601,
          "currency": "$",
          "display": "$1,601",
          "original": "$1,780",
          "qualifier": "for 4 nights",
          "label": "$1,601 for 4 nights",
          "secondary": null
        },
        "room_info": [
          null
        ],
        "coordinate": {
          "latitude": 48.8421,
          "longitude": 2.3353
        },
        "images": [
          null
        ],
        "details": {
          "description": "Experience ancient Rome from an unbeatable location.",
          "images": [
            null
          ],
          "occupancy": 2
        }
      }
    ]
  },
  "cached": false,
  "source": "airbnb:combo",
  "pagination": {
    "total": 18,
    "limit": 50,
    "offset": 0,
    "count": 18,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /listing/{id}`

Fetch a single Airbnb listing by id: name, description, images, coordinates, address, rating and occupancy.

Each successful request uses 10 credits.

Methods: `listing_by_id` (Python, Ruby) · `listingById` (JavaScript/TypeScript, PHP, Java) · `ListingById` (Go) · `ListingByIdAsync` (C#)

Parameters:

- `id` (string, required, in the path): Airbnb listing (room) id. Example: `36874457`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "id": "1703490465372485847",
    "url": "https://www.airbnb.com/rooms/1703490465372485847",
    "name": "Beautiful 4-person apartment - 6th arrondissement",
    "description": "Welcome to this superb 45 m2 2-room apartment refurbished by an architect.",
    "images": [
      null
    ],
    "coordinate": {
      "latitude": 48.8421,
      "longitude": 2.3353
    },
    "address": {
      "locality": "Paris",
      "region": null,
      "country": null
    },
    "rating": {
      "value": 4.88,
      "count": 8
    },
    "occupancy": 2
  },
  "cached": false,
  "source": "https://www.airbnb.com/rooms/1703490465372485847",
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /search`

Search Airbnb stays by location and dates; returns listings with name, price, rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).

Each successful request uses 10 credits.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `location` (string, required): Destination to search (city, neighborhood, address). Alias: q. Example: `Paris`.
- `checkin` (string, optional): Check-in date YYYY-MM-DD. Example: `2026-12-26`.
- `checkout` (string, optional): Check-out date YYYY-MM-DD. Example: `2026-12-30`.
- `adults` (integer, optional): Number of adults. Example: `2`.
- `children` (integer, optional): Number of children. Example: `0`.
- `infants` (integer, optional): Number of infants. Example: `0`.
- `pets` (integer, optional): Number of pets. Example: `0`.
- `price_min` (integer, optional): Minimum nightly price filter. Example: `50`.
- `price_max` (integer, optional): Maximum nightly price filter. Example: `300`.
- `room_type` (string, optional): Room type filter. One of: `entire_home`, `private_room`, `shared_room`, `hotel_room`. Example: `entire_home`.
- `min_bedrooms` (integer, optional): Minimum bedrooms. Example: `1`.
- `min_beds` (integer, optional): Minimum beds. Example: `1`.
- `min_bathrooms` (integer, optional): Minimum bathrooms. Example: `1`.
- `page` (integer, optional): Source result page (18 listings per page). Example: `1`.
- `limit` (integer, optional): Max listings returned from the fetched page. Example: `50`.
- `offset` (integer, optional): Offset within the fetched page. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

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
        "id": "1703490465372485847",
        "url": "https://www.airbnb.com/rooms/1703490465372485847",
        "name": "Beautiful 4-person apartment - 6th arrondissement/Jardin du Luxembourg",
        "title": "Apartment in 6th Arrondissement",
        "subtitle": "Architect-renovated with two balconies",
        "rating": {
          "value": 4.88,
          "count": 8
        },
        "price": {
          "amount": 1601,
          "currency": "$",
          "display": "$1,601",
          "original": "$1,780",
          "qualifier": "for 4 nights",
          "label": "$1,601 for 4 nights",
          "secondary": null
        },
        "room_info": [
          null
        ],
        "coordinate": {
          "latitude": 48.8421,
          "longitude": 2.3353
        },
        "images": [
          null
        ]
      }
    ]
  },
  "cached": false,
  "source": "https://www.airbnb.com/s/Paris/homes?adults=2",
  "pagination": {
    "total": 18,
    "limit": 50,
    "offset": 0,
    "count": 18,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

## More

- [Airbnb API page](https://maviapi.com/apis/airbnb?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/airbnb/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/airbnb/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-airbnb) and get an API for it.

Other unofficial SDKs: [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
