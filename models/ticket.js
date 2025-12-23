// Initalizations
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Setting up the ticket schema
const ticketSchema = new Schema({
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Movie",
        required: true,
    },
    showtime: {
        type: String,
        required: true,
    },
    seatNumber: {
        type: Number,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
});

const Ticket = mongoose.model("Ticket", ticketSchema, "tickets");
module.exports = Ticket;
