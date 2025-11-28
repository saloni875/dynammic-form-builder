import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    airtableUserId: {
        type: String,
        index: true
    },
    token: {
        type: String,
        required: true
    },
    profile: {
        type: Object
    },
    tokenSavedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.models.User || mongoose.model("User", UserSchema);

