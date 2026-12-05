# frozen_string_literal: true

# Unofficial Airbnb API client for Ruby.
# Not affiliated with Airbnb. Endpoint reference: https://maviapi.com/apis/airbnb

require "json"
require "net/http"
require "uri"

module AirbnbSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/airbnb"
      @timeout = timeout
    end

    # Airbnb stays for a destination, one page (18 listings), with the top listings
    # optionally carrying full details.
    #
    # Same results as /search. With details=true the first top listings carry details
    # (full description, all photos, guest occupancy) and the other rows carry details:
    # null.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   location (string): destination to search (city, neighborhood, address), e.g.
    #     "Rome"
    #   checkin (string): check-in date YYYY-MM-DD
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (string): number of adults
    #   price_min (string): minimum nightly price
    #   price_max (string): maximum nightly price
    #   room_type (string): entire_home, private_room, shared_room or hotel_room
    #   details (boolean): true to add full listing details to the top results
    #   top (integer): how many top results to enrich when details=true, 1 to 5. One of:
    #     1, 2, 3, 4, 5
    #   page (integer): result page, 1-based (18 listings per page)
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def explore(**params)
      get("/explore", params, %w[])
    end

    # One Airbnb listing (room) by id: name, description, photo URLs, coordinates,
    # address, rating and guest occupancy.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   id (string, required): Airbnb listing (room) id, the number in
    #     https://www.airbnb.com/rooms/<id>
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def listing_by_id(**params)
      get("/listing/{id}", params, %w[id])
    end

    # Airbnb stays for a destination, one result page (18 listings) at a time, in Airbnb's
    # own order.
    #
    # Price is as shown (total for the stay when dates are given). Returns page_count and
    # has_more for walking the pages.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   location (string): destination to search (city, neighborhood, address), e.g.
    #     "Paris"
    #   checkin (string): check-in date YYYY-MM-DD
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (string): number of adults
    #   children (string): number of children
    #   infants (string): number of infants
    #   pets (string): number of pets
    #   price_min (string): minimum nightly price
    #   price_max (string): maximum nightly price
    #   room_type (string): entire_home, private_room, shared_room or hotel_room
    #   min_bedrooms (string): minimum bedrooms
    #   min_beds (string): minimum beds
    #   min_bathrooms (string): minimum bathrooms
    #   page (integer): result page, 1-based (18 listings per page)
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search(**params)
      get("/search", params, %w[])
    end

    # Airbnb stays inside a map box, as "search as I move the map" shows them, one page of
    # up to 18 listings in Airbnb's order.
    #
    # Without checkin/checkout Airbnb prices each listing for its own suggested short
    # stay, given in `stay`. price_total is the whole stay as Airbnb shows it and
    # price_nightly is the rate before fees and taxes. location_is_approximate is true
    # when the pin is not the exact address. Also returns page, page_count and has_more.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   ne_lat (number): latitude of the north-east corner of the box (decimal degrees)
    #   ne_lng (number): longitude of the north-east corner of the box
    #   sw_lat (number): latitude of the south-west corner of the box
    #   sw_lng (number): longitude of the south-west corner of the box
    #   checkin (string): check-in date YYYY-MM-DD
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (string): number of adults
    #   children (string): number of children
    #   infants (string): number of infants
    #   pets (string): number of pets
    #   price_min (string): minimum nightly price, in `currency`
    #   price_max (string): maximum nightly price, in `currency`
    #   room_type (string): entire_home, private_room, shared_room or hotel_room
    #   min_bedrooms (string): minimum bedrooms
    #   min_beds (string): minimum beds
    #   min_bathrooms (string): minimum bathrooms
    #   currency (string): ISO currency code for prices, e.g. USD, EUR, GBP
    #   page (integer): result page, 1-based (18 listings per page)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search_map(**params)
      get("/search-map", params, %w[])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "airbnb-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
