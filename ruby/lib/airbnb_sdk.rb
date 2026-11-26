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

    # One-call stay discovery: search a location and optionally enrich the top results
    # with full listing details. Chains search -> listing server-side.
    #
    # Parameters:
    #   location (string, required): Destination to search (city, neighborhood,
    #     address). Alias: q
    #   checkin (string): Check-in date YYYY-MM-DD
    #   checkout (string): Check-out date YYYY-MM-DD
    #   adults (integer): Number of adults
    #   price_min (integer): Minimum nightly price filter
    #   price_max (integer): Maximum nightly price filter
    #   room_type (string): Room type filter. One of: entire_home, private_room,
    #     shared_room, hotel_room
    #   details (boolean): Enrich the top results with full listing details
    #     (description, images, occupancy)
    #   top (integer): How many top results to enrich when details=true. One of: 1, 2,
    #     3, 4, 5
    #   page (integer): Source result page (18 per page)
    #   limit (integer): Max listings returned from the fetched page
    #   offset (integer): Offset within the fetched page
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def explore(**params)
      get("/explore", params, %w[location])
    end

    # Fetch a single Airbnb listing by id: name, description, images, coordinates,
    # address, rating and occupancy.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   id (string, required): Airbnb listing (room) id
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    def listing_by_id(**params)
      get("/listing/{id}", params, %w[id])
    end

    # Search Airbnb stays by location and dates; returns listings with name, price,
    # rating, room facts, coordinates and images. Paginated (?page, ?limit/?offset).
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   location (string, required): Destination to search (city, neighborhood,
    #     address). Alias: q
    #   checkin (string): Check-in date YYYY-MM-DD
    #   checkout (string): Check-out date YYYY-MM-DD
    #   adults (integer): Number of adults
    #   children (integer): Number of children
    #   infants (integer): Number of infants
    #   pets (integer): Number of pets
    #   price_min (integer): Minimum nightly price filter
    #   price_max (integer): Maximum nightly price filter
    #   room_type (string): Room type filter. One of: entire_home, private_room,
    #     shared_room, hotel_room
    #   min_bedrooms (integer): Minimum bedrooms
    #   min_beds (integer): Minimum beds
    #   min_bathrooms (integer): Minimum bathrooms
    #   page (integer): Source result page (18 listings per page)
    #   limit (integer): Max listings returned from the fetched page
    #   offset (integer): Offset within the fetched page
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def search(**params)
      get("/search", params, %w[location])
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
