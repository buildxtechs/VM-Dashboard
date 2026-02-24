import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Vulnerability from './models/Vulnerability.js';
import MailTracker from './models/MailTracker.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increase limit for potentially large JSON payloads from Excel

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://EMS:abc@cluster0.aitcfh8.mongodb.net/IVM_Dashboard';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB Atlas'))
    .catch(err => console.error('MongoDB connection error:', err));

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

        // Strategy: Clear existing, insert new. 
        // For a production app, you might want an "upsert" by unique ID instead.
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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Node backend running on port ${PORT}`);
});
