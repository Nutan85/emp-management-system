import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const Attendance = () => {
  const [activeTab, setActiveTab] = useState("punch"); // 'punch' or 'history'
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [punchedInTime, setPunchedInTime] = useState("—");
  const [punchedOutTime, setPunchedOutTime] = useState("—");
  const [statusText, setStatusText] = useState("Not Punched");

  const videoRef = useRef(null);

  // Live Clock Update
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Turn On Webcam
  const startCamera = () => {
    setIsCameraOn(true);
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch((err) => {
        console.error("Camera access error:", err);
        alert("Could not access webcam. Please check permissions.");
        setIsCameraOn(false);
      });
  };

  // Turn Off / Stop Webcam
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach((track) => track.stop());
    }
    setIsCameraOn(false);
  };

  // Punch In Action
  const handlePunchIn = () => {
    if (!isCameraOn) {
      alert("Please turn on the camera first before punching in!");
      return;
    }
    const timeStr = currentTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setPunchedInTime(timeStr);
    setStatusText("Punched in");
    alert("Successfully Punched In with GPS & Camera Verification!");
  };

  // Punch Out Action
  const handlePunchOut = () => {
    if (!isCameraOn) {
      alert("Please turn on the camera first before punching out!");
      return;
    }
    const timeStr = currentTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setPunchedOutTime(timeStr);
    setStatusText("Punched out");
    alert("Successfully Punched Out with Webcam & GPS Verification!");
  };

  // Use Demo Snapshot
  const handleDemoSnapshot = () => {
    setIsCameraOn(true);
    const timeStr = currentTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (punchedInTime === "—") {
      setPunchedInTime(timeStr);
      setStatusText("Punched in");
      alert("Demo snapshot captured for Punch In!");
    } else {
      setPunchedOutTime(timeStr);
      setStatusText("Punched out");
      alert("Demo snapshot captured for Punch Out!");
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">Attendance</h1>

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-200 mb-6 space-x-8">
        <button
          onClick={() => setActiveTab("punch")}
          className={`pb-3 font-medium text-sm transition border-b-2 ${
            activeTab === "punch"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Punch in / out
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`pb-3 font-medium text-sm transition border-b-2 ${
            activeTab === "history"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          My attendance punches
        </button>
      </div>

      {activeTab === "punch" ? (
        <div>
          {/* Main Grid Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Left Box: Live Clock & Webcam View */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                {/* Live Clock Display */}
                <div className="text-4xl font-bold text-gray-900 tracking-tight">
                  {currentTime.toLocaleTimeString()}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {currentTime.toLocaleDateString("en-US", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              {/* Camera Frame Box */}
              <div className="relative my-6 bg-gray-900 rounded-xl overflow-hidden h-72 flex flex-col items-center justify-center text-white">
                {isCameraOn ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  ></video>
                ) : (
                  <div className="text-center">
                    <svg
                      className="w-12 h-12 mx-auto text-gray-500 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      ></path>
                    </svg>
                    <p className="text-sm text-gray-400 font-medium">
                      Camera is off
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Camera Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex space-x-3">
                  {!isCameraOn ? (
                    <button
                      onClick={startCamera}
                      className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-blue-700 transition shadow-sm flex items-center space-x-2"
                    >
                      <span>Turn on camera</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopCamera}
                      className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-rose-700 transition shadow-sm"
                    >
                      Turn off camera
                    </button>
                  )}
                  <button
                    onClick={handleDemoSnapshot}
                    className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-50 transition"
                  >
                    Demo snapshot
                  </button>
                </div>

                {/* Quick Punch In & Punch Out Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={handlePunchIn}
                    className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-emerald-700 transition shadow-sm"
                  >
                    Confirm Punch In
                  </button>
                  <button
                    onClick={handlePunchOut}
                    className="bg-slate-800 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-900 transition shadow-sm"
                  >
                    Confirm Punch Out
                  </button>
                </div>
              </div>
            </div>

            {/* Right Box: Auto-captured metadata */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <h3 className="text-md font-bold text-gray-900 mb-4">
                  Auto-captured metadata
                </h3>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between border-b border-gray-50 pb-3">
                    <span className="text-gray-500 font-medium">Timestamp</span>
                    <span className="text-gray-900 font-semibold">
                      {statusText === "Punched in"
                        ? `Punched in · ${punchedInTime}`
                        : statusText === "Punched out"
                          ? `Punched out · ${punchedOutTime}`
                          : "Not Punched"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-3">
                    <span className="text-gray-500 font-medium">Location</span>
                    <span className="text-gray-900 font-semibold text-right">
                      Sector 18 Hub, Pune · GPS Verified
                    </span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-gray-500 font-medium">
                      Device status
                    </span>
                    <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      Company device · Compliant
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl mt-6 border border-blue-100">
                <p className="text-xs text-blue-800 font-medium">
                  ℹ️ Late arrival after 09:30 AM is automatically marked as Late
                  Commers per company policy.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Present this month
                </p>
                <h4 className="text-2xl font-bold text-gray-900 mt-1">
                  19 days
                </h4>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                📅
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg. working hours
                </p>
                <h4 className="text-2xl font-bold text-gray-900 mt-1">
                  8h 52m
                </h4>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">⏰</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  On-time arrivals
                </p>
                <h4 className="text-2xl font-bold text-gray-900 mt-1">94%</h4>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                ⚡
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* History / My Attendance Punches Tab */
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider border-b border-gray-100">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Punch In</th>
                <th className="py-4 px-6">Punch Out</th>
                <th className="py-4 px-6">Total Hours</th>
                <th className="py-4 px-6">Location</th>
                <th className="py-4 px-6">Photo</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              <tr>
                <td className="py-4 px-6 font-medium">
                  {currentTime.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="py-4 px-6">{punchedInTime}</td>
                <td className="py-4 px-6">{punchedOutTime}</td>
                <td className="py-4 px-6">—</td>
                <td className="py-4 px-6 text-gray-500">
                  Sector 18 Hub, Pune · GPS Verified
                </td>
                <td className="py-4 px-6 text-gray-400">📷 Captured</td>
                <td className="py-4 px-6">
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                    Present
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium">17 Nov 2026</td>
                <td className="py-4 px-6">08:58 AM</td>
                <td className="py-4 px-6">06:07 PM</td>
                <td className="py-4 px-6">9h 09m</td>
                <td className="py-4 px-6 text-gray-500">
                  Sector 18 Hub, Pune · GPS Verified
                </td>
                <td className="py-4 px-6 text-gray-400">None</td>
                <td className="py-4 px-6">
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                    Present
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium">16 Nov 2026</td>
                <td className="py-4 px-6">09:14 AM</td>
                <td className="py-4 px-6">06:02 PM</td>
                <td className="py-4 px-6">8h 48m</td>
                <td className="py-4 px-6 text-gray-500">
                  Baner Route, Pune · GPS Verified
                </td>
                <td className="py-4 px-6 text-gray-400">None</td>
                <td className="py-4 px-6">
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                    Present
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Attendance;
