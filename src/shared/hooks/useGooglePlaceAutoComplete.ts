import { useEffect, useRef, useState } from "react";
import endPoints from "../lib/api/endpoints";

export interface PlaceDetails {
  latitude: number;
  longitude: number;
  address: string;
  state: string | undefined;
  city: string | undefined;
  pincode: string | undefined;
  [key: string]: any;
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

/**
 * Provides autocomplete suggestions and place details using Google Places API.
 * @example
 * const { fetchSuggestions, getPlaceDetails } = useGooglePlaceAutoComplete(onSuggestions);
 * fetchSuggestions("New Delhi");
 * // returns suggestions based on input
 * getPlaceDetails("some_place_id");
 * // returns details of the place associated with the given place ID
 * @param {OnSuggestions} onSuggestions - A callback function to handle the autocomplete suggestion results.
 * @returns {Object} An object containing two functions: fetchSuggestions and getPlaceDetails.
 * @description
 *   - The function dynamically loads the Google Maps script and initializes autocomplete and places services.
 *   - Fetches autocomplete suggestions restricted to India based on user input.
 *   - Retrieves place details by place_id, including latitude, longitude, address, city, state, and pincode.
 *   - Includes error handling for script loading and service initialization.
 */
const useGooglePlacesAutocomplete = (onSuggestions: OnSuggestionsType) => {
  const [loaded, setLoaded] = useState(false);
  const autocompleteService =
    useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);

  // Dynamically load Google Maps script
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!GOOGLE_MAPS_API_KEY) {
      console.error("Google Maps API key not found in environment");
      return;
    }
    const isScriptLoaded = document.querySelector("#google-maps-script");
    if (isScriptLoaded) {
      setLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "google-maps-script";
    script.src = `${endPoints.geoCode}?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => setLoaded(true);
    script.onerror = () => {
      console.error("Failed to load Google Maps script");
      setLoaded(false);
    };

    document.head.appendChild(script);
  }, []);

  // Wait for `window.google.maps.places` to become available, then init services
  useEffect(() => {
    if (!loaded) return;

    const interval = setInterval(() => {
      if (window.google?.maps?.places) {
        if (!autocompleteService.current) {
          autocompleteService.current =
            new window.google.maps.places.AutocompleteService();
        }

        if (!placesService.current) {
          const div = document.createElement("div"); // Off-DOM
          placesService.current = new window.google.maps.places.PlacesService(
            div,
          );
        }
        clearInterval(interval);
      }
    }, 100);

    const timeout = setTimeout(() => clearInterval(interval), 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [loaded]);

  // Fetch autocomplete suggestions
  /**
   * Fetches place predictions based on input string for locations within India.
   * @example
   * fetchPredictions('Taj Mahal');
   * // returns an array of location predictions for places in India matching 'Taj Mahal'
   * @param {string} input - The input string for which place predictions are sought, must be longer than 3 characters.
   * @returns {boolean} Returns true when predictions are successfully retrieved, otherwise false.
   * @description
   *   - Uses Google's autocomplete service to get location predictions.
   *   - Restricts location predictions to places within India.
   *   - Calls `onSuggestions` with the results array when predictions are successful.
   */
  const fetchSuggestions = (input: string) => {
    if (!autocompleteService.current || input.length <= 3) {
      onSuggestions([]);
      return false;
    }

    autocompleteService.current.getPlacePredictions(
      {
        input,
        componentRestrictions: { country: "in" }, // Restrict to India
        types: [],
      },
      (predictions, status) => {
        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          predictions
        ) {
          const results = predictions.map(({ place_id, description }) => ({
            place_id,
            description,
          }));
          onSuggestions(results);
          return true;
        }
        onSuggestions([]);
        return false;
      },
    );
  };

  // Get place details by place_id
  /**
   * Fetches detailed information about a place given its unique ID using Google Maps Places API.
   * @example
   * fetchPlaceDetails('ChIJOwg_06VPwokRYv534QaPC8g')
   * Promise<{ latitude: number, longitude: number, address: string, city: string, state: string, pincode: string } | null>
   * @param {string} placeId - Unique identifier for a place in the Google Places database.
   * @returns {Promise<PlaceDetails | null>} Promise resolving to place details including latitude, longitude, full address, city, state, and postal code, or null if an error occurs.
   * @description
   *   - Utilizes PlacesService to retrieve geometry, formatted address, and address components about the place.
   *   - Checks and requires initialization of PlacesService before making API calls.
   *   - Handles and logs errors in API response status or absence of expected data components.
   */
  const getPlaceDetails = (placeId: string): Promise<PlaceDetails | null> => {
    return new Promise((resolve) => {
      if (!placesService.current) {
        console.error("PlacesService not initialized");
        resolve(null);
        return;
      }

      placesService.current.getDetails(
        {
          placeId,
          fields: ["geometry", "formatted_address", "address_component"],
        },
        (place, status) => {
          if (
            status === window.google.maps.places.PlacesServiceStatus.OK &&
            place &&
            place.geometry?.location &&
            place?.address_components
          ) {
            const getComponent = (types: string[]) =>
              place.address_components?.find((component) =>
                types.every((type) => component.types.includes(type)),
              );

            const cityComponent =
              getComponent(["locality"]) ||
              getComponent(["postal_town"]) ||
              getComponent(["sublocality_level_1"]);

            const postalCodeComponent = getComponent(["postal_code"]);
            const stateComponent = getComponent([
              "administrative_area_level_1",
            ]);
            resolve({
              latitude: place.geometry.location.lat(),
              longitude: place.geometry.location.lng(),
              address: place.formatted_address || "",
              city: cityComponent?.long_name,
              state: stateComponent?.long_name,
              pincode: postalCodeComponent?.long_name,
            });
          } else {
            console.error("Failed to fetch place details", status);
            resolve(null);
          }
        },
      );
    });
  };

  return {
    fetchSuggestions,
    getPlaceDetails,
  };
};

export default useGooglePlacesAutocomplete;
