import React, { useState, useEffect } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMap, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet.heat";
import MarkerClusterGroup from "react-leaflet-markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import {
  FaLayerGroup,
  FaSlidersH,
  FaStar,
  FaTimes,
} from "react-icons/fa";

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const INTEREST_OPTIONS = [
  "Culture",
  "History",
  "Entertainment",
  "Nature",
  "Food",
  "Architecture",
  "Adventure",
];

const MAP_LAYERS = [
  {
    name: "Standard",
    preview: "🗺️",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  },
  {
    name: "CyclOSM",
    preview: "🚴",
    url: "https://a.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
  },
  {
    name: "Cycle Map",
    preview: "🚵",
    url: "https://tile.thunderforest.com/cycle/{z}/{x}/{y}.png",
  },
  {
    name: "Transport Map",
    preview: "🚌",
    url: "https://tile.thunderforest.com/transport/{z}/{x}/{y}.png",
  },
  {
    name: "Tracestrack Topo",
    preview: "⛰️",
    url: "https://tile.tracestrack.com/topo__/{z}/{x}/{y}.png",
  },
  {
    name: "Humanitarian",
    preview: "🏥",
    url: "https://tile-a.openstreetmap.fr/hot/{z}/{x}/{y}.png",
  },
];

const OVERLAYS = [
  { name: "Map Notes", enabled: false },
  { name: "Map Data", enabled: false },
  { name: "Public GPS Traces", enabled: false },
];

// --- Popularity Slider Settings ---
const POPULARITY_TICKS = [0, 200, 800, 5000];
const POPULARITY_LABELS = [
  "Hidden Gems",      // 0–199
  "Lesser-Known",     // 200–799
  "Well-Known",       // 800–4999
  "Iconic Landmarks", // 5000+
];
const POPULARITY_RANGES = [
  [0, 199],        // Hidden Gems
  [200, 799],      // Lesser-Known
  [800, 4999],     // Well-Known
  [5000, Infinity],// Iconic Landmarks
];

// --- Beautiful Homepage ---
const GROUP_MEMBERS = [
  "Valecha Bharat",
  "Ajaz Laiba",
  "Kim Byeolha",
  "Sota Yatsugi",
  "Islam Md Refadul",
];

function HomePage() {
  return (
    <div style={homePageStyles.container}>
      {/* Hero Section */}
      <section style={homePageStyles.heroSection}>
        <div style={homePageStyles.heroContent}>
          <h1 style={homePageStyles.projectTitle}>Interactive Tourism Map</h1>
          <h2 style={homePageStyles.courseInfo}>PBL 3: Creative Design </h2>
          <div style={homePageStyles.groupLabel}>Group F</div>
          <p style={homePageStyles.tagline}>
            Discover Japan’s destinations from hidden gems to iconic landmarks on an interactive map tailored to your interests.
          </p>
        </div>
      </section>

      {/* About the Project */}
      <section style={homePageStyles.section}>
        <h3 style={homePageStyles.sectionTitle}>About the Project</h3>
        <p style={homePageStyles.sectionText}>
          <b>Interactive Tourism Map</b> is a web-based platform designed to help travelers discover both popular and lesser-known destinations with ease. Using interactive mapping and real-time data, users can explore points of interest, filter places by their interests, and view overall ratings to plan unique journeys.
        </p>
      </section>

      {/* Features */}
      <section style={homePageStyles.section}>
        <h3 style={homePageStyles.sectionTitle}>Features</h3>
        <ul style={homePageStyles.featureList}>
          <li>
            <b>Dynamic Map Interface:</b> Explore destinations on an interactive map.
          </li>
          <li>
            <b>Personalized Discovery:</b> Filter places by interests such as culture, history, food, nature, and more.
          </li>
          <li>
            <b>Popularity Insights:</b> View destinations by popularity, from hidden gems to iconic landmarks.
          </li>
          <li>
            <b>Data-Driven Details:</b> Access ratings, reviews, and key information for each location.
          </li>
          <li>
            <b>Responsive Design:</b> Enjoy a seamless experience on desktop and mobile devices.
          </li>
        </ul>
      </section>

      {/* Group Members */}
      <section style={homePageStyles.section}>
        <h3 style={homePageStyles.sectionTitle}>Group Members</h3>
        <ul style={homePageStyles.membersList}>
          {GROUP_MEMBERS.map((member) => (
            <li key={member} style={homePageStyles.memberItem}>
              {member}
            </li>
          ))}
        </ul>
      </section>

      {/* Footer */}
      <footer style={homePageStyles.footer}>
        PBL 3: Creative Design  &nbsp; | &nbsp; Group F &nbsp; | &nbsp; © 2025
      </footer>
    </div>
  );
}

const homePageStyles = {
  container: {
    fontFamily: "Segoe UI, Arial, sans-serif",
    background: "linear-gradient(135deg, #f8fafc 0%, #e6f0fa 100%)",
    minHeight: "100vh",
    color: "#222",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    paddingBottom: 40,
  },
  heroSection: {
    width: "100%",
    background: "linear-gradient(120deg, #007bff 0%, #00c6ff 100%)",
    color: "#fff",
    padding: "60px 0 40px 0",
    textAlign: "center",
    marginBottom: 32,
    boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
  },
  heroContent: {
    maxWidth: 700,
    margin: "0 auto",
    padding: "0 20px",
  },
  projectTitle: {
    fontSize: 44,
    fontWeight: 700,
    marginBottom: 12,
    letterSpacing: "1px",
    textShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  courseInfo: {
    fontSize: 22,
    fontWeight: 400,
    marginBottom: 4,
    textShadow: "0 1px 4px rgba(0,0,0,0.10)",
  },
  groupLabel: {
    display: "inline-block",
    background: "#fff",
    color: "#007bff",
    fontWeight: 600,
    borderRadius: 8,
    padding: "3px 18px",
    fontSize: 16,
    marginBottom: 18,
    marginTop: 6,
    letterSpacing: "0.5px",
    boxShadow: "0 1px 4px rgba(0,123,255,0.10)",
  },
  tagline: {
    fontSize: 20,
    fontWeight: 400,
    margin: "18px 0 0 0",
    lineHeight: 1.5,
    textShadow: "0 2px 8px rgba(0,0,0,0.10)",
  },
  section: {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    maxWidth: 700,
    width: "90%",
    margin: "20px 0",
    padding: "32px 28px",
    textAlign: "left",
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: 600,
    marginBottom: 12,
    color: "#007bff",
    letterSpacing: "0.5px",
  },
  sectionText: {
    fontSize: 17,
    lineHeight: 1.7,
    color: "#333",
    marginBottom: 0,
  },
  featureList: {
    fontSize: 17,
    color: "#333",
    margin: 0,
    paddingLeft: 24,
    lineHeight: 1.8,
  },
  membersList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px 32px",
    listStyle: "none",
    padding: 0,
    margin: 0,
    fontSize: 18,
    fontWeight: 500,
  },
  memberItem: {
    background: "#f0f6ff",
    borderRadius: 7,
    padding: "6px 20px",
    color: "#007bff",
    letterSpacing: "0.5px",
    boxShadow: "0 1px 4px rgba(0,123,255,0.06)",
  },
  footer: {
    marginTop: 48,
    color: "#555",
    fontSize: 15,
    textAlign: "center",
    padding: "18px 0 0 0",
    width: "100%",
    letterSpacing: "0.5px",
  },
};

// --- Heatmap Layer ---
function HeatmapLayer({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points && points.length > 0) {
      const heatLayer = L.heatLayer(points, { radius: 25, blur: 15 });
      heatLayer.addTo(map);
      return () => {
        map.removeLayer(heatLayer);
      };
    }
  }, [map, points]);
  return null;
}

// --- Place Details Panel (left side) ---
function PlaceDetailsPanel({ place, onClose }) {
  if (!place) return null;
  return (
    <div style={placeDetailsPanelStyle}>
      <button onClick={onClose} style={placeDetailsCloseBtnStyle}>
        &times;
      </button>
      {place.image && (
        <img
          src={place.image}
          alt={place.name}
          style={{
            width: "100%",
            height: 180,
            objectFit: "cover",
            borderRadius: 8,
            marginBottom: 18,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        />
      )}
      <h2 style={{ margin: "0 0 10px 0", fontSize: 22 }}>{place.name}</h2>
      <p style={{ color: "#444", marginBottom: 18 }}>{place.description}</p>
      <div style={{ marginBottom: 14 }}>
        <span style={{ fontWeight: 500, color: "#555" }}>Tags:</span>{" "}
        {place.tags.join(", ")}
      </div>
      <div style={{ fontSize: 16, marginBottom: 18 }}>
        <span style={{ fontWeight: 500 }}>Rating:</span>{" "}
        {place.rating !== undefined ? place.rating.toFixed(1) : "N/A"} / 5
        <br />
        <span style={{ fontWeight: 500 }}>Reviews:</span>{" "}
        {place.review_count?.toLocaleString()}
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        <div>
          <div style={{ fontWeight: 500 }}>Cleanliness</div>
          <div>{place.cleanliness_score} / 5</div>
        </div>
        <div>
          <div style={{ fontWeight: 500 }}>Accessibility</div>
          <div>{place.accessibility_score} / 5</div>
        </div>
        <div>
          <div style={{ fontWeight: 500 }}>Overall</div>
          <div>{place.overall_score} / 5</div>
        </div>
      </div>
    </div>
  );
}

// --- Reusable Side Panel (right side) ---
function SidePanel({ icon, title, children, onClose }) {
  return (
    <div style={sidePanelStyle}>
      <div style={sidePanelHeaderStyle}>
        <span style={{ fontSize: 22, marginRight: 8 }}>{icon}</span>
        <span style={{ fontWeight: "bold", fontSize: 18 }}>{title}</span>
        <button onClick={onClose} style={sidePanelCloseBtnStyle}>
          <FaTimes />
        </button>
      </div>
      <div style={sidePanelContentStyle}>{children}</div>
    </div>
  );
}

// --- Icon Bar (right side, vertical) ---
const getIconBarStyle = (panelOpen) => ({
  position: "fixed",
  top: "50%",
  right: panelOpen ? 350 : 0,
  transform: "translateY(-50%)",
  display: "flex",
  flexDirection: "column",
  gap: 12,
  background: "rgba(255,255,255,0.98)",
  boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
  borderRadius: "8px 0 0 8px",
  zIndex: 2002,
  padding: "8px 4px",
  transition: "right 0.3s",
});

function IconBar({ activePanel, setActivePanel, isLoggedIn, panelOpen }) {
  const icons = [
    {
      key: "layers",
      icon: <FaLayerGroup />,
      label: "Map Layers",
    },
    {
      key: "controls",
      icon: <FaSlidersH />,
      label: "Map Controls",
    },
    {
      key: "interests",
      icon: <FaStar />,
      label: "Interests",
      disabled: !isLoggedIn,
    },
  ];
  return (
    <div style={getIconBarStyle(panelOpen)}>
      {icons.map((item) => (
        <div
          key={item.key}
          className="icon-container"
          style={{ position: "relative", display: "flex", alignItems: "center" }}
        >
          <button
            title={item.label}
            style={{
              ...iconBtnStyle,
              background:
                activePanel === item.key
                  ? "#e8f4f8"
                  : item.disabled
                  ? "#eee"
                  : "white",
              color: item.disabled ? "#bbb" : "#007bff",
              cursor: item.disabled ? "not-allowed" : "pointer",
            }}
            onClick={() =>
              !item.disabled
                ? setActivePanel(activePanel === item.key ? null : item.key)
                : null
            }
            disabled={item.disabled}
          >
            {item.icon}
          </button>
        </div>
      ))}
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [page, setPage] = useState("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const [interests, setInterests] = useState([]);
  const [places, setPlaces] = useState([]);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showInterestPopup, setShowInterestPopup] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [selectedLayer, setSelectedLayer] = useState(MAP_LAYERS[0]);
  const [overlays, setOverlays] = useState(OVERLAYS);
  const [activePanel, setActivePanel] = useState(null);

  // NEW: Popularity slider state
  const [selectedPopularityTick, setSelectedPopularityTick] = useState(0);

  // --- Authentication ---
  const login = async () => {
    try {
      const res = await axios.post(
        "http://localhost:8000/token",
        new URLSearchParams({ username: email, password }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      setToken(res.data.access_token);
      setPage("map");
      setShowLogin(false);
      setShowInterestPopup(true);
    } catch {
      alert("Login failed");
    }
  };

  const register = async () => {
    try {
      await axios.post(
        "http://localhost:8000/register",
        new URLSearchParams({ email, password }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      alert("Registered successfully, please login");
    } catch {
      alert("Registration failed");
    }
  };

  const handleLogout = () => {
    setToken(null);
    setPage("home");
    setActivePanel(null);
  };

  // --- Interests ---
  const submitInterests = async () => {
    try {
      await axios.post(
        "http://localhost:8000/set_interests",
        interests,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchPlaces();
      setShowInterestPopup(false);
      setActivePanel(null);
    } catch {
      alert("Failed to set interests");
    }
  };

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  // --- Overlays ---
  const toggleOverlay = (index) => {
    setOverlays((prev) =>
      prev.map((overlay, i) =>
        i === index ? { ...overlay, enabled: !overlay.enabled } : overlay
      )
    );
  };

  // --- Map Data Fetching ---
  const fetchPlaces = async () => {
    try {
      const res = await axios.get("http://localhost:8000/places", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlaces(res.data);
    } catch {
      alert("Failed to fetch places.");
    }
  };

  // --- Filtering ---
  const popularityIdx = POPULARITY_TICKS.indexOf(selectedPopularityTick);
  const [minReviews, maxReviews] = POPULARITY_RANGES[popularityIdx] || [0, Infinity];

  const filteredPlaces = places.filter((p) => {
    const reviews = p.review_count ?? 0;
    return reviews >= minReviews && reviews <= maxReviews;
  });

  const heatPoints = filteredPlaces.map((p) => [
    p.latitude,
    p.longitude,
    Math.max(0.1, p.overall_score / 5),
  ]);

  // --- UI ---
  const panelOpen = !!activePanel;

  return (
    <>
      {/* Header */}
      <header style={headerStyle}>
        <div style={{ fontSize: 24, fontWeight: "bold", color: "#2c3e50", cursor: "pointer" }} onClick={() => setPage("home")}>
          🗺️ ExploreEase
        </div>
        <div>
          {!token ? (
            <button onClick={() => setShowLogin(true)} style={loginBtnStyle}>
              Login / Sign Up
            </button>
          ) : (
            <button onClick={handleLogout} style={loginBtnStyle}>
              Logout
            </button>
          )}
        </div>
      </header>

      {/* Home Page */}
      {page === "home" && <HomePage />}

      {/* Map Page */}
      {page === "map" && (
        <>
          <PlaceDetailsPanel
            place={selectedPlace}
            onClose={() => setSelectedPlace(null)}
          />
          <div
            style={{
              height: "100vh",
              width: selectedPlace ? "calc(100vw - 370px)" : "100vw",
              marginLeft: selectedPlace ? 370 : 0,
              transition: "width 0.3s, margin-left 0.3s",
              position: "relative",
            }}
          >
            {/* Map */}
            <MapContainer
              center={[34.6937, 135.5023]}
              zoom={12}
              style={{ height: "100%", width: "100%", position: "relative" }}
              zoomControl={false}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url={selectedLayer.url}
              />
              {!showHeatmap && (
                <MarkerClusterGroup>
                  {filteredPlaces.map((place) => (
                    <Marker
                      key={place.id}
                      position={[place.latitude, place.longitude]}
                      title={place.name}
                      eventHandlers={{
                        click: () => setSelectedPlace(place),
                      }}
                    />
                  ))}
                </MarkerClusterGroup>
              )}
              {showHeatmap && <HeatmapLayer points={heatPoints} />}
              <ZoomControl position="bottomright" />
            </MapContainer>

            {/* Right-side Icon Bar */}
            <IconBar
              activePanel={activePanel}
              setActivePanel={setActivePanel}
              isLoggedIn={!!token}
              panelOpen={panelOpen}
            />

            {/* Expandable Panels */}
            {activePanel === "layers" && (
              <SidePanel
                icon={<FaLayerGroup />}
                title="Map Layers"
                onClose={() => setActivePanel(null)}
              >
                {MAP_LAYERS.map((layer) => (
                  <div
                    key={layer.name}
                    onClick={() => setSelectedLayer(layer)}
                    style={{
                      ...layerItemStyle,
                      backgroundColor:
                        selectedLayer.name === layer.name
                          ? "#e8f4f8"
                          : "white",
                    }}
                  >
                    <div style={layerPreviewStyle}>
                      <span style={{ fontSize: 20 }}>{layer.preview}</span>
                    </div>
                    <span
                      style={{
                        fontWeight:
                          selectedLayer.name === layer.name
                            ? "bold"
                            : "normal",
                      }}
                    >
                      {layer.name}
                    </span>
                  </div>
                ))}
              </SidePanel>
            )}

            {activePanel === "controls" && (
              <SidePanel
                icon={<FaSlidersH />}
                title="Map Controls"
                onClose={() => setActivePanel(null)}
              >
                <div style={controlGroupStyle}>
                  <label style={controlLabelStyle}>🌡️ Heatmap View</label>
                  <input
                    type="checkbox"
                    checked={showHeatmap}
                    onChange={(e) => setShowHeatmap(e.target.checked)}
                  />
                </div>
                <div style={{ ...controlGroupStyle, flexDirection: "column", alignItems: "flex-start", marginTop: 10 }}>
                  <label style={controlLabelStyle}>⭐ Popularity</label>
                  <div style={{ width: "100%", padding: "24px 0 8px 0", position: "relative" }}>
                    {/* Discrete Popularity Slider */}
                    <input
                      type="range"
                      min={0}
                      max={POPULARITY_TICKS.length - 1}
                      step={1}
                      value={POPULARITY_TICKS.indexOf(selectedPopularityTick)}
                      onChange={e => setSelectedPopularityTick(POPULARITY_TICKS[parseInt(e.target.value)])}
                      style={{ width: "100%" }}
                    />
                    {/* Ticks and Labels */}
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 8,
                      fontSize: 13,
                      width: "100%",
                      fontWeight: 500
                    }}>
                      {POPULARITY_LABELS.map((label, idx) => (
                        <div key={label} style={{
                          textAlign: "center",
                          width: 1,
                          flex: 1,
                          color: POPULARITY_TICKS.indexOf(selectedPopularityTick) === idx ? "#007bff" : "#666"
                        }}>
                          <div style={{
                            height: 8,
                            width: 2,
                            background: "#007bff",
                            margin: "0 auto 2px auto",
                            opacity: POPULARITY_TICKS.indexOf(selectedPopularityTick) === idx ? 1 : 0.4
                          }} />
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </SidePanel>
            )}

            {activePanel === "interests" && (
              <SidePanel
                icon={<FaStar />}
                title="Your Interests"
                onClose={() => setActivePanel(null)}
              >
                {INTEREST_OPTIONS.map((interest) => (
                  <label key={interest} style={overlayItemStyle}>
                    <input
                      type="checkbox"
                      checked={interests.includes(interest)}
                      onChange={() => toggleInterest(interest)}
                      style={{ marginRight: 8 }}
                    />
                    {interest}
                  </label>
                ))}
                <button
                  onClick={submitInterests}
                  style={{
                    ...btnStyle,
                    marginTop: 10,
                    opacity: interests.length === 0 ? 0.5 : 1,
                  }}
                  disabled={interests.length === 0}
                >
                  Apply Interests
                </button>
              </SidePanel>
            )}
          </div>
        </>
      )}

      {/* Login Modal */}
      {showLogin && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>Login / Signup</h2>
            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
            <button onClick={login} style={btnStyle}>
              Login
            </button>
            <button
              onClick={register}
              style={{ ...btnStyle, backgroundColor: "#7f8c8d" }}
            >
              Register
            </button>
            <button
              onClick={() => setShowLogin(false)}
              style={{ ...btnStyle, backgroundColor: "#95a5a6" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Interests Modal (on first login) */}
      {showInterestPopup && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>Select Your Interests</h2>
            {INTEREST_OPTIONS.map((interest) => (
              <label key={interest} style={{ display: "block", margin: "10px 0" }}>
                <input
                  type="checkbox"
                  checked={interests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                />
                {" "}
                {interest}
              </label>
            ))}
            <button
              onClick={submitInterests}
              style={{ ...btnStyle, marginTop: 20 }}
              disabled={interests.length === 0}
            >
              Submit Interests
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// --- Styles for Map/Modals etc. remain unchanged ---
const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "10px 20px",
  backgroundColor: "#f8f9fa",
  borderBottom: "1px solid #ddd",
  position: "fixed",
  width: "100%",
  top: 0,
  zIndex: 1000,
  height: 60,
  boxSizing: "border-box",
};

const loginBtnStyle = {
  background: "#007bff",
  border: "none",
  padding: "8px 16px",
  color: "white",
  borderRadius: 4,
  cursor: "pointer",
  fontSize: 14,
};

const iconBtnStyle = {
  border: "none",
  background: "white",
  borderRadius: 6,
  width: 42,
  height: 42,
  margin: 0,
  fontSize: 22,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "background 0.2s, color 0.2s",
};

const sidePanelStyle = {
  position: "fixed",
  top: 60,
  right: 0,
  width: 350,
  height: "calc(100vh - 60px)",
  backgroundColor: "white",
  borderLeft: "1px solid #ddd",
  zIndex: 2001,
  boxShadow: "-2px 0 8px rgba(0,0,0,0.10)",
  display: "flex",
  flexDirection: "column",
  animation: "slideInRight 0.2s",
  padding: 0,
  margin: 0,
};

const sidePanelHeaderStyle = {
  padding: "15px 20px",
  borderBottom: "1px solid #eee",
  display: "flex",
  alignItems: "center",
  backgroundColor: "#f8f9fa",
  gap: 10,
};

const sidePanelCloseBtnStyle = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: 20,
  marginLeft: "auto",
  color: "#666",
};

const sidePanelContentStyle = {
  flex: 1,
  overflowY: "auto",
  padding: "20px",
};

const layerItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "8px 12px",
  border: "1px solid #ddd",
  borderRadius: 6,
  cursor: "pointer",
  marginBottom: 5,
  transition: "background-color 0.2s",
};

const layerPreviewStyle = {
  width: 50,
  height: 35,
  backgroundColor: "#f5f5f5",
  border: "1px solid #ddd",
  borderRadius: 4,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const overlayItemStyle = {
  display: "flex",
  alignItems: "center",
  padding: "8px 0",
  cursor: "pointer",
  fontSize: 14,
};

const controlGroupStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "8px 0",
  borderBottom: "1px solid #eee",
};

const controlLabelStyle = {
  display: "flex",
  alignItems: "center",
  fontSize: 14,
  color: "#666",
  gap: 5,
};

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 3000,
};

const modalStyle = {
  backgroundColor: "white",
  padding: 30,
  borderRadius: 8,
  maxWidth: 400,
  width: "90%",
  boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
};

const inputStyle = {
  width: "100%",
  padding: 10,
  marginBottom: 10,
  fontSize: 16,
  border: "1px solid #ddd",
  borderRadius: 4,
  boxSizing: "border-box",
};

const btnStyle = {
  backgroundColor: "#007bff",
  color: "white",
  padding: "10px 20px",
  border: "none",
  borderRadius: 4,
  cursor: "pointer",
  width: "100%",
  marginBottom: 10,
  fontSize: 14,
};

const placeDetailsPanelStyle = {
  position: "fixed",
  top: 80,
  left: 0,
  width: 322,
  height: "calc(100vh - 80px)",
  background: "white",
  zIndex: 1100,
  overflowY: "auto",
  padding: 24,
  borderRadius: "0 8px 8px 0",
};

const placeDetailsCloseBtnStyle = {
  position: "absolute",
  top: 0,
  right: 16,
  background: "none",
  border: "none",
  fontSize: 24,
  cursor: "pointer",
  color: "#666",
};
