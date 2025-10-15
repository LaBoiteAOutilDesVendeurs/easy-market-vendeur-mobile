import {
  GooglePlaceDetail,
  PlaceType,
} from "react-native-google-places-autocomplete";

export function getCurrentCityFromAdress(results: GooglePlaceDetail[]) {
  let res = getAddress(results, ["sublocality_level_1"]);
  if (res === false) {
    res = getAddress(results, ["sublocality"]);
  }
  if (res === false) {
    res = getAddress(results, ["locality"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_2"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_1"]);
  }
  return res;
}

export function getCurrentRegionFromAdress(results: GooglePlaceDetail[]) {
  let res = getAddress(results, ["locality"]);
  if (res === false) {
    res = getAddress(results, ["sublocality"]);
  }
  if (res === false) {
    res = getAddress(results, ["locality"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_2"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_1"]);
  }
  return res;
}

export function getCurrentCountryFromAdress(results: GooglePlaceDetail[]) {
  let res = getAddress(results, ["country"]);
  if (res === false) {
    res = getAddress(results, ["sublocality"]);
  }
  if (res === false) {
    res = getAddress(results, ["locality"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_2"]);
  }
  if (res === false) {
    res = getAddress(results, ["administrative_area_level_1"]);
  }
  return res;
}

function getAddress(results: GooglePlaceDetail[], criters: PlaceType[]) {
  for (let { address_components } of results) {
    for (let ad of address_components) {
      let exists = true;
      for (let type of criters) {
        if (!ad.types.includes(type)) exists = false;
      }
      if (exists === true) {
        return ad.long_name;
      }
    }
  }
  return false;
}
export function getAddressFromReults(results: GooglePlaceDetail[]) {
  let res = getAd(results, ["street_address"]);
  if (res === false) {
    res = getAd(results, ["route"]);
  }
  if (res === false) {
    res = getAd(results, ["neighborhood", "political"]);
  }
  if (res === false) {
    res = getAd(results, ["sublocality_level_1"]);
  }
  if (res === false) {
    res = getAd(results, ["country"]);
  }
  return res;
}
function getAd(results: GooglePlaceDetail[], criters: PlaceType[]) {
  for (let result of results) {
    let exists = false;
    for (let type of criters) {
      if (result.types.includes(type)) exists = true;
    }
    if (exists) {
      return {
        adresse: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
      };
    }
  }
  return false;
}
