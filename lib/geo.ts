export interface Coordinates {
  lat: number;
  lng: number;
}

/** County-seat coordinates used for Settings radius matching. */
export const COUNTY_SEATS: Record<string, Coordinates> = {
  Alamance: { lat: 36.0693, lng: -79.3945 },
  Alexander: { lat: 35.9218, lng: -81.1765 },
  Alleghany: { lat: 36.5054, lng: -81.1209 },
  Anson: { lat: 34.9682, lng: -80.0767 },
  Ashe: { lat: 36.4204, lng: -81.4734 },
  Avery: { lat: 36.0873, lng: -81.9273 },
  Beaufort: { lat: 35.5466, lng: -77.0522 },
  Bertie: { lat: 35.9985, lng: -76.9461 },
  Bladen: { lat: 34.6293, lng: -78.6053 },
  Brunswick: { lat: 34.0688, lng: -78.1475 },
  Buncombe: { lat: 35.5951, lng: -82.5515 },
  Burke: { lat: 35.7454, lng: -81.6848 },
  Cabarrus: { lat: 35.4088, lng: -80.5795 },
  Caldwell: { lat: 35.914, lng: -81.5389 },
  Camden: { lat: 36.3299, lng: -76.1719 },
  Carteret: { lat: 34.7182, lng: -76.6638 },
  Caswell: { lat: 36.404, lng: -79.3361 },
  Catawba: { lat: 35.6699, lng: -81.2215 },
  Chatham: { lat: 35.7202, lng: -79.1772 },
  Cherokee: { lat: 35.0876, lng: -84.0346 },
  Chowan: { lat: 36.0582, lng: -76.6077 },
  Clay: { lat: 35.0462, lng: -83.8179 },
  Cleveland: { lat: 35.2924, lng: -81.5356 },
  Columbus: { lat: 34.33, lng: -78.7031 },
  Craven: { lat: 35.1085, lng: -77.0441 },
  Cumberland: { lat: 35.0527, lng: -78.8784 },
  Currituck: { lat: 36.4496, lng: -76.0155 },
  Dare: { lat: 35.9082, lng: -75.6757 },
  Davidson: { lat: 35.824, lng: -80.2534 },
  Davie: { lat: 35.894, lng: -80.5617 },
  Duplin: { lat: 34.9624, lng: -77.965 },
  Durham: { lat: 35.994, lng: -78.8986 },
  Edgecombe: { lat: 35.8968, lng: -77.5358 },
  Forsyth: { lat: 36.0999, lng: -80.2442 },
  Franklin: { lat: 36.099, lng: -78.3011 },
  Gaston: { lat: 35.2621, lng: -81.1873 },
  Gates: { lat: 36.4035, lng: -76.753 },
  Graham: { lat: 35.3229, lng: -83.8074 },
  Granville: { lat: 36.3107, lng: -78.5908 },
  Greene: { lat: 35.4516, lng: -77.6811 },
  Guilford: { lat: 36.0726, lng: -79.792 },
  Halifax: { lat: 36.3285, lng: -77.5894 },
  Harnett: { lat: 35.3993, lng: -78.8156 },
  Haywood: { lat: 35.4887, lng: -82.9887 },
  Henderson: { lat: 35.3187, lng: -82.461 },
  Hertford: { lat: 36.3957, lng: -76.9319 },
  Hoke: { lat: 34.981, lng: -79.2242 },
  Hyde: { lat: 35.406, lng: -76.3307 },
  Iredell: { lat: 35.7826, lng: -80.8873 },
  Jackson: { lat: 35.3737, lng: -83.2259 },
  Johnston: { lat: 35.5085, lng: -78.3394 },
  Jones: { lat: 35.0635, lng: -77.3555 },
  Lee: { lat: 35.4799, lng: -79.1803 },
  Lenoir: { lat: 35.2627, lng: -77.5816 },
  Lincoln: { lat: 35.4737, lng: -81.2545 },
  McDowell: { lat: 35.684, lng: -82.0093 },
  Macon: { lat: 35.1823, lng: -83.3815 },
  Madison: { lat: 35.7973, lng: -82.684 },
  Martin: { lat: 35.8546, lng: -77.0555 },
  Mecklenburg: { lat: 35.2271, lng: -80.8431 },
  Mitchell: { lat: 36.0157, lng: -82.1587 },
  Montgomery: { lat: 35.3585, lng: -79.8945 },
  Moore: { lat: 35.346, lng: -79.417 },
  Nash: { lat: 35.9749, lng: -77.9655 },
  "New Hanover": { lat: 34.2257, lng: -77.9447 },
  Northampton: { lat: 36.3899, lng: -77.4214 },
  Onslow: { lat: 34.7541, lng: -77.4302 },
  Orange: { lat: 36.0754, lng: -79.0997 },
  Pamlico: { lat: 35.1427, lng: -76.7702 },
  Pasquotank: { lat: 36.2946, lng: -76.2511 },
  Pender: { lat: 34.5521, lng: -77.9261 },
  Perquimans: { lat: 36.1902, lng: -76.466 },
  Person: { lat: 36.3935, lng: -78.9828 },
  Pitt: { lat: 35.6127, lng: -77.3663 },
  Polk: { lat: 35.2532, lng: -82.1971 },
  Randolph: { lat: 35.7079, lng: -79.8136 },
  Richmond: { lat: 34.9393, lng: -79.775 },
  Robeson: { lat: 34.6182, lng: -79.0086 },
  Rockingham: { lat: 36.4001, lng: -79.7745 },
  Rowan: { lat: 35.671, lng: -80.4742 },
  Rutherford: { lat: 35.3696, lng: -81.9568 },
  Sampson: { lat: 34.9979, lng: -78.3233 },
  Scotland: { lat: 34.774, lng: -79.4628 },
  Stanly: { lat: 35.3501, lng: -80.1948 },
  Stokes: { lat: 36.4093, lng: -80.2059 },
  Surry: { lat: 36.3957, lng: -80.7226 },
  Swain: { lat: 35.4284, lng: -83.4474 },
  Transylvania: { lat: 35.2334, lng: -82.7343 },
  Tyrrell: { lat: 35.9177, lng: -76.2522 },
  Union: { lat: 34.9854, lng: -80.5495 },
  Vance: { lat: 36.3296, lng: -78.3992 },
  Wake: { lat: 35.7796, lng: -78.6382 },
  Warren: { lat: 36.3985, lng: -78.1553 },
  Washington: { lat: 35.8668, lng: -76.7483 },
  Watauga: { lat: 36.2168, lng: -81.6746 },
  Wayne: { lat: 35.3849, lng: -77.9928 },
  Wilkes: { lat: 36.1459, lng: -81.1606 },
  Wilson: { lat: 35.7213, lng: -77.9155 },
  Yadkin: { lat: 36.1346, lng: -80.6595 },
  Yancey: { lat: 35.9176, lng: -82.301 },
};

function toRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function haversineMiles(a: Coordinates, b: Coordinates): number {
  const earthMiles = 3958.8;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * earthMiles * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function milesFromCountySeat(
  county: string,
  point: Coordinates
): number | null {
  const seat = COUNTY_SEATS[county];
  if (!seat) return null;
  return haversineMiles(seat, point);
}
