// Initializations
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Setting up movie schema
const movieSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    year: {
        type: Number,
        required: true,
    },
    poster: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        required: true,
    },
    director: {
        type: String,
        required: true,
    },
    cast: {
        type: [String],
        required: true,
    },
    showtimes: {
        type: [String],
        required: true,
    },
    genre: {
        type: String,
        required: true,
    },
    ageRating: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
});

// Exporting
const Movie = mongoose.model("Movie", movieSchema);
module.exports = Movie;
