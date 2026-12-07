import { useEffect, useRef, useState } from 'react';
import { Camera, MapPin } from 'lucide-react';
import { Alert, btnGhost, btnPrimary } from './ui';

function formatCoords(coords) {
  const lat = `${Math.abs(coords.latitude).toFixed(4)}° ${coords.latitude >= 0 ? 'N' : 'S'}`;
  const lng = `${Math.abs(coords.longitude).toFixed(4)}° ${coords.longitude >= 0 ? 'E' : 'W'}`;
  return `${lat}, ${lng}`;
}

function formatStamp(date) {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function CameraCapture({ title, onClose, onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const locationRef = useRef('Location unavailable');
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const [location, setLocation] = useState('Locating…');

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      locationRef.current = 'Location unavailable';
      setLocation('Location unavailable');
      return undefined;
    }
    const watch = navigator.geolocation.watchPosition(
      (position) => {
        const label = formatCoords(position.coords);
        locationRef.current = label;
        setLocation(label);
      },
      () => {
        locationRef.current = 'Location unavailable';
        setLocation('Location unavailable — allow location to stamp this punch');
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  useEffect(() => {
    let active = true;
    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('This browser cannot access a camera.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setReady(true);
      } catch {
        setError('Camera permission is required for verified attendance. Allow the camera and try again.');
      }
    }
    start();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const capturedAt = new Date();
    const place = locationRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const band = Math.max(88, Math.round(canvas.height * 0.18));
    ctx.fillStyle = 'rgba(10, 14, 26, 0.72)';
    ctx.fillRect(0, canvas.height - band, canvas.width, band);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${Math.max(18, Math.round(canvas.width * 0.028))}px sans-serif`;
    ctx.fillText(formatStamp(capturedAt), 24, canvas.height - band + Math.round(band * 0.42));
    ctx.font = `500 ${Math.max(14, Math.round(canvas.width * 0.022))}px sans-serif`;
    ctx.fillStyle = '#99f6e4';
    ctx.fillText(place, 24, canvas.height - band + Math.round(band * 0.78));
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob) return;
    setBusy(true);
    try {
      await onCapture(blob, { location: place, capturedAt: capturedAt.toISOString() });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Camera verification</p>
            <h2 className="text-lg font-semibold">{title}</h2>
          </div>
          <Camera className="text-teal-700" size={20} />
        </div>
        <div className="space-y-4 p-5">
          <Alert>{error}</Alert>
          <div className="relative overflow-hidden rounded-2xl bg-slate-900">
            <video ref={videoRef} playsInline muted autoPlay className="aspect-video w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-4 py-3 text-white">
              <p className="text-sm font-semibold">{formatStamp(clock)}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-teal-100">
                <MapPin size={12} />
                {location}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
            <button type="button" className={btnPrimary} disabled={!ready || busy} onClick={capture}>
              {busy ? 'Saving snapshot…' : 'Capture & continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
