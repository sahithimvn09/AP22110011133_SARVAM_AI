const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

/**
 * Generate boarding sequence based on max seat distance and booking ID priority
 * @param {Array} bookings - Array of booking objects { Booking_ID: number, Seats: string }
 * @returns {Array} sequence - Array of objects { Seq: number, Booking_ID: number}
 */
function getBoardingSequence(bookings) {
  const sequence = bookings.map(entry => {
    // Extract max seat number from seats
    const maxDist = Math.max(
      ...entry.Seats.split(',').map(seat => {
        const num = parseInt(seat.match(/\d+/)[0], 10);
        return num;
      })
    );
    return { Booking_ID: entry.Booking_ID, maxDist };
  });

  // Sort descending by maxDist, then ascending by Booking_ID
  sequence.sort((a, b) => {
    if (b.maxDist === a.maxDist) {
      return a.Booking_ID - b.Booking_ID;
    }
    return b.maxDist - a.maxDist;
  });

  // Add sequence numbers
  return sequence.map((item, index) => ({
    Seq: index + 1,
    Booking_ID: item.Booking_ID,
  }));
}

/**
 * POST /api/boarding-sequence
 * Accepts JSON body:
 * {
 *   bookings: [{ Booking_ID: number, Seats: string }],
 *   layout: optional bus layout data (not yet processed)
 * }
 * Returns boarding sequence JSON.
 */
app.post('/api/boarding-sequence', (req, res) => {
  const { bookings } = req.body;

  if (!bookings || !Array.isArray(bookings)) {
    return res.status(400).json({ error: 'Invalid bookings data. Must be an array.' });
  }

  try {
    const sequence = getBoardingSequence(bookings);
    res.json(sequence);
  } catch (err) {
    res.status(500).json({ error: 'Server error processing bookings.' });
  }
});

app.listen(PORT, () => {
  console.log(`Bus boarding backend listening at http://localhost:${PORT}`);
});
