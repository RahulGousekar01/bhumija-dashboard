/*
 * Sample reference data for the Route Application preview.
 * Replace with the Bhumija dropdown APIs (ROUTELOCTYPE, SOURCELOCMASTER,
 * DESTLOCMASTER, ROUTEAVAILABLE) when this is wired to the backend.
 */

export const LOCATION_TYPES = ["Jetty", "Lease Area", "Plot", "Stock yard", "Dump yard", "Processing Plant", "Port", "Railway Siding"];

export const LOCATIONS = {
  Jetty: ["Alcon Jetty", "Adrem Jetty", "CALVI JETTY", "Sarmanas Jetty", "Xelvona Jetty", "SFI CAPXEM JETTY"],
  "Lease Area": ["Bicholim Mineral Block - I", "Advalpale Thivim Mineral Block - V", "Sonshi Mineral Block - II"],
  Plot: ["RUMBREM PLOT", "Sanvordem Plot - A"],
  "Stock yard": ["Bicholim Stock Yard", "Sanquelim Stock Yard"],
  "Dump yard": ["Quepem Dump", "Pissurlem Dump"],
  "Processing Plant": ["Codli Beneficiation Plant"],
  Port: ["Mormugao Port"],
  "Railway Siding": ["Sanvordem Railway Siding"],
};

/** Registered routes between a pair, keyed "source|destination". */
export const REGISTERED_ROUTES = {
  "Alcon Jetty|CALVI JETTY": [{ id: "826", name: "Alcon Jetty - Pilgao Junction - CALVI JETTY", km: 28.7, minutes: 52 }],
  "Bicholim Mineral Block - I|Sarmanas Jetty": [
    { id: "791", name: "Bicholim Mineral Block - I - NSP-1 Top - Pilgao Junction - Sarmanas Jetty", km: 11.2, minutes: 27 },
  ],
};

export const TRANSPORT_MODES = ["Truck", "Barge", "Rake", "Conveyor"];

export const CHECK_POSTS = ["Pilgao Check Post", "Sarmanas Check Post", "Usgao Check Post", "Codli Check Post", "Sanvordem Check Post"];

export const DOCUMENTS = [
  { key: "NOC", label: "No Objection Certificate (Panchayat)", required: true },
  { key: "ROUTE_SKETCH", label: "Route sketch signed by the applicant", required: true },
  { key: "LAND_CONSENT", label: "Land owner consent (private roads)", required: false },
  { key: "OTHER", label: "Any other supporting document", required: false },
];

export const STEPS = [
  { key: "application", label: "Application", hint: "Source and destination" },
  { key: "route", label: "Route Details", hint: "Stops, distance and mode" },
  { key: "documents", label: "Documents", hint: "Supporting papers" },
  { key: "review", label: "Review & Submit", hint: "Check and declare" },
];

export const EMPTY_FORM = {
  sourceType: "",
  source: "",
  destinationType: "",
  destination: "",
  routeChoice: "",
  via: [],
  distance: "",
  duration: "",
  mode: "Truck",
  checkPosts: [],
  remarks: "",
  documents: {},
  declared: false,
};
