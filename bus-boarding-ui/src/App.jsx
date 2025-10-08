import React, { useState } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [boarding, setBoarding] = useState([]);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleSubmit = () => {
    setError(null);

    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const lines = content.split('\n').filter(line => line.trim() !== '');

        // Skip header line if present (e.g., "Booking_ID,Seats")
        const startIndex = lines[0].toLowerCase().includes('booking') ? 1 : 0;

        const bookingsArray = lines.slice(startIndex).map(line => {
          const parts = line.split(',').map(s => s.trim());
          if (parts.length < 2) {
            throw new Error('Each line should have Booking_ID and at least one seat.');
          }
          const Booking_ID = parseInt(parts[0], 10);
          const Seats = parts.slice(1).join(',');

          if (isNaN(Booking_ID)) {
            throw new Error('Booking_ID must be a number.');
          }
          return { Booking_ID, Seats };
        });

        // Send to backend
        fetch("http://localhost:5000/api/boarding-sequence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookings: bookingsArray }),
        })
          .then(res => {
            if (!res.ok) throw new Error('Failed to fetch from backend');
            return res.json();
          })
          .then(data => setBoarding(data))
          .catch(() => {
            setError('Error communicating with backend.');
            setBoarding([]);
          });

      } catch (err) {
        setError(err.message || 'Error parsing file.');
      }
    };

    reader.onerror = () => {
      setError('Error reading file.');
    };

    reader.readAsText(file);
  };

  return (
    <div style={{
      maxWidth: 600,
      margin: "40px auto",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#f9f9f9",
      padding: 30,
      borderRadius: 10,
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
    }}>
      <h2 style={{ textAlign: "center", color: "#004085" }}>Bus Boarding Sequence Generator</h2>

      <div style={{ marginBottom: 20 }}>
        <label style={{ display: "block", marginBottom: 10, fontSize: 16, fontWeight: "bold" }}>
          Upload Booking File (.txt):
        </label>
        <input
          type="file"
          accept=".txt"
          onChange={handleFileChange}
          style={{
            width: "100%",
            padding: 10,
            fontSize: 16,
            borderRadius: 5,
            border: "1px solid #ccc",
            boxSizing: "border-box"
          }}
        />
        {file && <p style={{ marginTop: 10, color: "#28a745", fontWeight: "bold" }}>Selected: {file.name}</p>}
      </div>

      <button
        onClick={handleSubmit}
        style={{
          width: "100%",
          padding: 12,
          fontSize: 18,
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
          fontWeight: "bold",
          transition: "background-color 0.3s ease"
        }}
        onMouseOver={e => e.currentTarget.style.backgroundColor = "#0056b3"}
        onMouseOut={e => e.currentTarget.style.backgroundColor = "#007bff"}
      >
        Generate Boarding Sequence
      </button>

      {error && <div style={{ color: "red", marginTop: 10, fontWeight: "bold" }}>{error}</div>}

      <h3 style={{ textAlign: "center", marginTop: 30, color: "#004085" }}>Boarding Sequence</h3>
      <table style={{
        borderCollapse: "collapse",
        width: "100%",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
      }}>
        <thead style={{ backgroundColor: "#007bff", color: "white" }}>
          <tr>
            <th style={{ border: "1px solid #ddd", padding: 12 }}>Seq</th>
            <th style={{ border: "1px solid #ddd", padding: 12 }}>Booking ID</th>
          </tr>
        </thead>
        <tbody>
          {boarding.length === 0 && (
            <tr>
              <td colSpan={2} style={{ textAlign: "center", padding: 20, color: "#666" }}>
                No data to display. Upload a file to generate sequence.
              </td>
            </tr>
          )}
          {boarding.map((row) => (
            <tr
              key={row.Seq}
              style={{ backgroundColor: row.Seq % 2 === 0 ? "#f1f9ff" : "white" }}
            >
              <td style={{ border: "1px solid #ddd", padding: 12, textAlign: "center" }}>{row.Seq}</td>
              <td style={{ border: "1px solid #ddd", padding: 12, textAlign: "center" }}>{row.Booking_ID}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
