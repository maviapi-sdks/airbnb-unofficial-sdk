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

    def explore(self, *, location: Optional[str] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[str] = None, price_min: Optional[str] = None, price_max: Optional[str] = None, room_type: Optional[str] = None, details: Optional[bool] = None, top: Optional[int] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Airbnb stays for a destination, one result page (18 listings) in Airbnb's own order,
        like /search, and when details=true the first `top` listings also carry `details`
        with their full description, all photos and guest occupancy (the other rows then
        carry details: null).

        Each successful request uses 5 credits.

        Parameters:
          location (string): destination to search (city, neighborhood, address), e.g.
            "Rome"
          checkin (string): check-in date YYYY-MM-DD
          checkout (string): check-out date YYYY-MM-DD
          adults (string): number of adults
          price_min (string): minimum nightly price
          price_max (string): maximum nightly price
          room_type (string): entire_home, private_room, shared_room or hotel_room
          details (boolean): true to add full listing details to the top results
          top (integer): how many top results to enrich when details=true, 1 to 5. One of:
            1, 2, 3, 4, 5
          page (integer): result page, 1-based (18 listings per page)
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "price_min": price_min, "price_max": price_max, "room_type": room_type, "details": details, "top": top, "page": page, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def listing_by_id(self, *, id: str, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
        address, rating and guest occupancy.

        Each successful request uses 5 credits.

        Parameters:
          id (string, required): Airbnb listing (room) id, the number in
            https://www.airbnb.com/rooms/<id>
          undefined (string)
        """
        return self._get("/listing/{id}", {"id": id, undefined: undefined})

    def search(self, *, location: Optional[str] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[str] = None, children: Optional[str] = None, infants: Optional[str] = None, pets: Optional[str] = None, price_min: Optional[str] = None, price_max: Optional[str] = None, room_type: Optional[str] = None, min_bedrooms: Optional[str] = None, min_beds: Optional[str] = None, min_bathrooms: Optional[str] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Airbnb stays for a destination, one result page (18 listings) at a time in Airbnb's
        own order: name, title, subtitle, rating, price as shown (total for the stay when
        dates are given), room facts, coordinates and photos. Also returns page_count and
        has_more for walking the pages.

        Each successful request uses 5 credits.

        Parameters:
          location (string): destination to search (city, neighborhood, address), e.g.
            "Paris"
          checkin (string): check-in date YYYY-MM-DD
          checkout (string): check-out date YYYY-MM-DD
          adults (string): number of adults
          children (string): number of children
          infants (string): number of infants
          pets (string): number of pets
          price_min (string): minimum nightly price
          price_max (string): maximum nightly price
          room_type (string): entire_home, private_room, shared_room or hotel_room
          min_bedrooms (string): minimum bedrooms
          min_beds (string): minimum beds
          min_bathrooms (string): minimum bathrooms
          page (integer): result page, 1-based (18 listings per page)
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "infants": infants, "pets": pets, "price_min": price_min, "price_max": price_max, "room_type": room_type, "min_bedrooms": min_bedrooms, "min_beds": min_beds, "min_bathrooms": min_bathrooms, "page": page, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def search_map(self, *, ne_lat: Optional[float] = None, ne_lng: Optional[float] = None, sw_lat: Optional[float] = None, sw_lng: Optional[float] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[str] = None, children: Optional[str] = None, infants: Optional[str] = None, pets: Optional[str] = None, price_min: Optional[str] = None, price_max: Optional[str] = None, room_type: Optional[str] = None, min_bedrooms: Optional[str] = None, min_beds: Optional[str] = None, min_bathrooms: Optional[str] = None, currency: Optional[str] = None, page: Optional[int] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Airbnb stays whose pins fall inside a map box, as the site's "search as I move the
        map" shows them, one page of up to 18 listings in Airbnb's own order. Each listing
        has id, name, title, subtitle, rating {value, count}, room_info, images, coordinate
        {latitude, longitude}, price_total (whole stay as Airbnb shows it, fees and taxes
        included where the site includes them), price_nightly (nightly rate before fees and
        taxes), currency, property_type (e.g. "Entire rental unit"), location_is_approximate
        (true when the pin is not the exact address), stay {checkin, checkout} the dates the
        price is for, and url (listing link carrying the dates and guests). Without
        checkin/checkout Airbnb prices each listing for its own suggested short stay, given
        in `stay`. Also returns page, page_count and has_more.

        Each successful request uses 5 credits.

        Parameters:
          ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
          ne_lng (number): longitude of the north-east corner of the box
          sw_lat (number): latitude of the south-west corner of the box
          sw_lng (number): longitude of the south-west corner of the box
          checkin (string): check-in date YYYY-MM-DD
          checkout (string): check-out date YYYY-MM-DD
          adults (string): number of adults
          children (string): number of children
          infants (string): number of infants
          pets (string): number of pets
          price_min (string): minimum nightly price, in `currency`
          price_max (string): maximum nightly price, in `currency`
          room_type (string): entire_home, private_room, shared_room or hotel_room
          min_bedrooms (string): minimum bedrooms
          min_beds (string): minimum beds
          min_bathrooms (string): minimum bathrooms
          currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
          page (integer): result page, 1-based (18 listings per page)
          undefined (string)
        """
        return self._get("/search-map", {"ne_lat": ne_lat, "ne_lng": ne_lng, "sw_lat": sw_lat, "sw_lng": sw_lng, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "infants": infants, "pets": pets, "price_min": price_min, "price_max": price_max, "room_type": room_type, "min_bedrooms": min_bedrooms, "min_beds": min_beds, "min_bathrooms": min_bathrooms, "currency": currency, "page": page, undefined: undefined})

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
