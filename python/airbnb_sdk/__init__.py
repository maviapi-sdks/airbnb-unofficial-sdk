"""Unofficial Airbnb API client for Python.

Search Airbnb short-term rental listings by location and dates, and fetch listing details — clean JSON from Airbnb's server-rendered search and listing pages.

Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["AirbnbClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class AirbnbClient:
    """Airbnb API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/airbnb"
        self.timeout = timeout

    def explore(self, *, location: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, price_min: Optional[int] = None, price_max: Optional[int] = None, room_type: Optional[str] = None, details: Optional[bool] = None, top: Optional[int] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One-call stay discovery: search a location and optionally enrich the top results
        with full listing details. Chains search -> listing server-side.

        Parameters:
          location (string, required): Destination to search (city, neighborhood,
            address). Alias: q
          checkin (string): Check-in date YYYY-MM-DD
          checkout (string): Check-out date YYYY-MM-DD
          adults (integer): Number of adults
          price_min (integer): Minimum nightly price filter
          price_max (integer): Maximum nightly price filter
          room_type (string): Room type filter. One of: entire_home, private_room,
            shared_room, hotel_room
          details (boolean): Enrich the top results with full listing details
            (description, images, occupancy)
          top (integer): How many top results to enrich when details=true. One of: 1, 2,
            3, 4, 5
          page (integer): Source result page (18 per page)
          limit (integer): Max listings returned from the fetched page
          offset (integer): Offset within the fetched page
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "price_min": price_min, "price_max": price_max, "room_type": room_type, "details": details, "top": top, "page": page, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def listing_by_id(self, *, id: str, refresh: Optional[bool] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Fetch a single Airbnb listing by id: name, description, images, coordinates,
        address, rating and occupancy.

        Each successful request uses 10 credits.

        Parameters:
          id (string, required): Airbnb listing (room) id
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
        """
        return self._get("/listing/{id}", {"id": id, "refresh": refresh, undefined: undefined})

    def search(self, *, location: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, infants: Optional[int] = None, pets: Optional[int] = None, price_min: Optional[int] = None, price_max: Optional[int] = None, room_type: Optional[str] = None, min_bedrooms: Optional[int] = None, min_beds: Optional[int] = None, min_bathrooms: Optional[int] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Search Airbnb stays by location and dates; returns listings with name, price,
        rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).

        Each successful request uses 10 credits.

        Parameters:
          location (string, required): Destination to search (city, neighborhood,
            address). Alias: q
          checkin (string): Check-in date YYYY-MM-DD
          checkout (string): Check-out date YYYY-MM-DD
          adults (integer): Number of adults
          children (integer): Number of children
          infants (integer): Number of infants
          pets (integer): Number of pets
          price_min (integer): Minimum nightly price filter
          price_max (integer): Maximum nightly price filter
          room_type (string): Room type filter. One of: entire_home, private_room,
            shared_room, hotel_room
          min_bedrooms (integer): Minimum bedrooms
          min_beds (integer): Minimum beds
          min_bathrooms (integer): Minimum bathrooms
          page (integer): Source result page (18 listings per page)
          limit (integer): Max listings returned from the fetched page
          offset (integer): Offset within the fetched page
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "infants": infants, "pets": pets, "price_min": price_min, "price_max": price_max, "room_type": room_type, "min_bedrooms": min_bedrooms, "min_beds": min_beds, "min_bathrooms": min_bathrooms, "page": page, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "airbnb-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
