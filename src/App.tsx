import { useEffect, useState } from "react";
import "./App.css";

type LocationData = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

type LoadingState = "idle" | "loading" | "success" | "error";

function App() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [status, setStatus] = useState<LoadingState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<PermissionState | "unknown">(
    "unknown"
  );

  useEffect(() => {
    if (!("permissions" in navigator) || !navigator.permissions?.query) {
      return;
    }

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        setPermission(result.state);
        result.addEventListener("change", () => {
          setPermission(result.state);
        });
      })
      .catch(() => {
        setPermission("unknown");
      });
  }, []);

  const explainError = (code: GeolocationPositionError["code"]) => {
    switch (code) {
      case 1:
        return "Konum izni reddedildi. Tarayıcı ayarlarından izni açmayı deneyin.";
      case 2:
        return "Konum bilgisine ulaşılamadı. Lütfen daha sonra tekrar deneyin.";
      case 3:
        return "Konum isteği zaman aşımına uğradı. Tekrar deneyin.";
      default:
        return "Beklenmedik bir hata oluştu.";
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("Bu tarayıcı konum desteği sunmuyor.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
        setStatus("success");
      },
      (geoError) => {
        setError(explainError(geoError.code));
        setStatus("error");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const formatTimestamp = (value: number) =>
    new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "short",
      timeStyle: "medium",
    }).format(value);

  const permissionText: Record<PermissionState | "unknown", string> = {
    granted: "İzin verildi",
    denied: "Engellendi",
    prompt: "Kullanıcıdan izin bekleniyor",
    unknown: "Desteklenmiyor veya bilinmiyor",
  };

  return (
    <main className="geo-page">
      <section className="geo-card">
        <header>
          <p className="geo-pretitle">Koordinat Test</p>
          <h1>Tarayıcı Konum Bilgisi</h1>
          <p className="geo-description">
            Tarayıcınızdan gelen en güncel koordinatları görebilmek için
            aşağıdaki butona tıklayın. Paylaşmadan önce konum izni vermek
            gerektiğini unutmayın.
          </p>
        </header>

        <div className="geo-permission">
          <span>İzin durumu:</span>
          <strong>{permissionText[permission]}</strong>
        </div>

        <div className="geo-actions">
          <button
            type="button"
            onClick={handleGetLocation}
            disabled={status === "loading"}
          >
            {status === "loading" ? "Konum alınıyor..." : "Konumumu Al"}
          </button>
          <span className={`geo-status geo-status-${status}`}>
            {status === "idle" && "Hazır"}
            {status === "loading" && "Konum alınıyor"}
            {status === "success" && "Son konum güncel"}
            {status === "error" && "Hata oluştu"}
          </span>
        </div>

        {error && <p className="geo-error">{error}</p>}

        {location && (
          <div className="geo-info">
            <div>
              <span>Enlem</span>
              <strong>{location.latitude.toFixed(6)}</strong>
            </div>
            <div>
              <span>Boylam</span>
              <strong>{location.longitude.toFixed(6)}</strong>
            </div>
            <div>
              <span>Hassasiyet</span>
              <strong>± {Math.round(location.accuracy)} m</strong>
            </div>
            <div>
              <span>Güncelleme</span>
              <strong>{formatTimestamp(location.timestamp)}</strong>
            </div>
          </div>
        )}

        {!location && status !== "loading" && (
          <p className="geo-placeholder">
            Henüz bir konum verisi yok. Konumumu Al butonuna tıklayarak
            başlayabilirsiniz.
          </p>
        )}
      </section>
    </main>
  );
}

export default App;
