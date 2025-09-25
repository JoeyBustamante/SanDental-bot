const { google } = require('googleapis');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { name, date, startTime, endTime } = req.body;

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
      },
      scopes: ['https://www.googleapis.com/auth/calendar']
    });

    const calendar = google.calendar({ version: 'v3', auth });

    const start = new Date(`${date}T${startTime}:00-05:00`).toISOString();
    const end   = new Date(`${date}T${endTime}:00-05:00`).toISOString();

    await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: `Cita con ${name}`,
        description: 'Reservado desde Retell AI',
        start: { dateTime: start, timeZone: 'America/Guayaquil' },
        end: { dateTime: end, timeZone: 'America/Guayaquil' }
      }
    });

    return res.status(200).json({ success: true, message: 'Cita creada en Google Calendar ✅' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}


