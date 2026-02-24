import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

// --- Mongoose Models (inline to avoid import path issues in serverless) ---
const vulnerabilitySchema = new mongoose.Schema({
    'Application Name': { type: String, index: true },
    'APM ID': { type: String, index: true },
    'Risk Rating': { type: String, index: true },
    'Vulnerability Age': { type: String },
    'First Found date': { type: String },
    'Past due': { type: String, index: true },
    'isZeroDay': { type: Boolean, index: true },
    rawData: { type: mongoose.Schema.Types.Mixed }
}, {
    timestamps: true,
    strict: false
});

const mailTrackerSchema = new mongoose.Schema({
    'APMID': { type: String, index: true },
    'App Owners': { type: String },
    'App Name': { type: String, index: true },
    'Status of Mail': { type: String },
    'Folders Link': { type: String },
    'Initial Mail Date': { type: String },
    'Response For Initial': { type: String },
    'Follow-up 1': { type: String },
    'mailSent': { type: Boolean, default: false },
    rawData: { type: mongoose.Schema.Types.Mixed }
}, {
    timestamps: true,
    strict: false
});

// Prevent model re-compilation in serverless (hot module issues)
const Vulnerability = mongoose.models.Vulnerability || mongoose.model('Vulnerability', vulnerabilitySchema);
const MailTracker = mongoose.models.MailTracker || mongoose.model('MailTracker', mailTrackerSchema);

// --- MongoDB Connection Caching for Serverless ---
let cachedDb = null;

async function connectToDatabase() {
    if (cachedDb && mongoose.connection.readyState === 1) {
        return cachedDb;
    }

    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://EMS:abc@cluster0.aitcfh8.mongodb.net/IVM_Dashboard';

    await mongoose.connect(MONGODB_URI, {
        bufferCommands: false,
    });

    cachedDb = mongoose.connection;
    return cachedDb;
}

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Middleware: connect to DB before every request
app.use(async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (err) {
        console.error('DB connection error:', err);
        res.status(500).json({ message: 'Database connection failed' });
    }
});

// --- API Routes ---

// Get all Vulnerabilities
app.get('/api/vulnerabilities', async (req, res) => {
    try {
        const vulns = await Vulnerability.find().lean();
        res.json(vulns);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Replace Vulnerabilities (Upload new sheet)
app.post('/api/vulnerabilities', async (req, res) => {
    try {
        const data = req.body;
        if (!Array.isArray(data)) {
            return res.status(400).json({ message: 'Payload must be an array of records.' });
        }

        await Vulnerability.deleteMany({});
        await Vulnerability.insertMany(data);

        res.status(201).json({ message: 'Vulnerabilities synchronized successfully.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all Mail Trackers
app.get('/api/mail-trackers', async (req, res) => {
    try {
        const trackers = await MailTracker.find().lean();
        res.json(trackers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Replace Mail Trackers
app.post('/api/mail-trackers', async (req, res) => {
    try {
        const data = req.body;
        if (!Array.isArray(data)) {
            return res.status(400).json({ message: 'Payload must be an array of records.' });
        }

        await MailTracker.deleteMany({});
        await MailTracker.insertMany(data);

        res.status(201).json({ message: 'Mail trackers synchronized successfully.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update a single Mail Tracker record (inline editing)
app.patch('/api/mail-trackers/:id', async (req, res) => {
    try {
        const updated = await MailTracker.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, lean: true }
        );
        if (!updated) return res.status(404).json({ message: 'Record not found.' });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Clear All Data
app.delete('/api/clean', async (req, res) => {
    try {
        await Vulnerability.deleteMany({});
        await MailTracker.deleteMany({});
        res.status(200).json({ message: 'All data successfully cleared.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Export the Express app as a Vercel serverless function
export default app;
