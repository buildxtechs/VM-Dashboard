import mongoose from 'mongoose';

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

export default mongoose.model('MailTracker', mailTrackerSchema);
