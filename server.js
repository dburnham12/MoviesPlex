/*
Author: Dylan Burnham
Project 2: MoviesPLEX
Date: 2025-04-04
*/

// Initializations
const express = require("express");
const server = express();
const mongoose = require("mongoose");
const Movie = require("./models/movie");
const Ticket = require("./models/ticket");
const methodOverrider = require("method-override");
require("dotenv").config();
const port = 3000;

const { DB_URI } = process.env;

// Middleware
server.use(express.static("public"));
server.set("view engine", "ejs");
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(methodOverrider("_method"));

// Connection
mongoose
    .connect(DB_URI)
    .then(() =>
        server.listen(port, () => {
            console.log(`Connected to database\nServer is listening on port ${port}`);
        })
    )
    .catch((error) => console.log(error));

// ----- Get Routes -----
// Index Route (show all movies)
server.get("/movies", async (request, response) => {
    const { filter } = request.query;
    try {
        // Find all instances of type movie
        const movies = await Movie.find();
        // Check if a filter is applied
        if (filter && filter !== "All") {
            // If so filter the movies by the selected filter and render the page sending the filter with the response
            const filteredMovies = movies.filter((movie) => movie.ageRating === filter);
            response.render("moviesIndexPage", { movies: filteredMovies, filter });
        } else {
            // If no filter or All filter applied send the default list, hardcoded filter in the case that no filter is selected
            // which will occur when the page loads for the first time
            response.render("moviesIndexPage", { movies, filter: "All" });
        }
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send("Movie data not found");
    }
});

// Tickets index page (view all tickets)
server.get("/movies/tickets", async (request, response) => {
    try {
        const tickets = await Ticket.find();
        // Set up the movies for the tickets by looping through the tickets and finding the approriate movie in db based off of id
        const ticketMovies = [];
        for (let i = 0; i < tickets.length; i++) {
            ticketMovies.push(await Movie.findById(tickets[i].movie));
        }
        // Render the page and send the appropriate data based on tickets and the movies for tickets
        response.render("ticketsIndexPage", { tickets, ticketMovies });
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send("Cannot load tickets");
    }
});

// New page route (create a new movie)
server.get("/movies/new", (request, response) => {
    response.render("newMoviePage");
});

// Show route (Show one movie)
server.get("/movies/:id", async (request, response) => {
    const { id } = request.params;
    try {
        // Get specified movie from db based on id
        const movie = await Movie.findById(id);
        // render the page, and send appropriate info
        response.render("movieShowPage", { movie });
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot find movie with id: ${id}`);
    }
});

// Edit page route (edit a movie)
server.get("/movies/:id/edit", async (request, response) => {
    const { id } = request.params;
    try {
        // Get specified movie from db based on id, render the page, and send appropriate info
        const editMovie = await Movie.findById(id);
        response.render("movieEditPage", { editMovie });
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot find movie with id ${id}`);
    }
});

// New ticket route (create a new ticket)
server.get("/movies/tickets/:id", async (request, response) => {
    const { id } = request.params;
    try {
        // Get specified movie from db based on id, render the page, and send appropriate info
        const movie = await Movie.findById(id);
        response.render("bookTicketPage", { movie });
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot load tickets page for movie with id ${id}`);
    }
});

// ----- Post Routes -----
// Create new movie route
server.post("/movies", async (request, response) => {
    // Set up the new movie object based on schema
    const newMovie = new Movie({
        title: request.body.title,
        year: request.body.year,
        rating: request.body.rating,
        poster: request.body.poster,
        director: request.body.director,
        cast: request.body.cast,
        showtimes: request.body.showtimes,
        genre: request.body.genre,
        ageRating: request.body.ageRating,
        description: request.body.description,
    });
    try {
        // Save the new movie to the db
        await newMovie.save();
        // redirect to the movies page to show newly created movie
        response.redirect("/movies");
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send("Cannot create new movie");
    }
});

// Create new ticket route
server.post("/movies/tickets", async (request, response) => {
    // Set up the new ticket object based on schema
    const newTicket = new Ticket({
        movie: request.body.movie,
        showtime: request.body.showtime,
        seatNumber: request.body.seatNumber,
        name: request.body.name,
        email: request.body.email,
    });
    try {
        // Save the new ticket to the db and redirect to the tickets page to show newly booked ticket
        await newTicket.save();
        response.redirect("/movies/tickets");
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send("Cannot create new ticket");
    }
});

// ----- Delete Routes -----
// Delete movie route
server.delete("/movies/:id", async (request, response) => {
    const { id } = request.params;
    try {
        // Delete movie from db based on id
        await Movie.findByIdAndDelete(id);
        // Also delete all tickets if the movie is deleted as this will cause an error in tickets show page if they are not deleted
        // https://www.mongodb.com/docs/mongodb-shell/crud/delete/
        // Information Used: The deleteMany function which allows us to delete multiple records based off a specified field
        // Influence: Adapted from the source to allow me to delete tickets with a specific movie id
        await Ticket.deleteMany({ movie: id });
        // redirect to movies index page to show that the movie has been deleted
        response.redirect("/movies");
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot delete movie with id ${id}`);
    }
});

// Delete ticket route
server.delete("/movies/tickets/:id", async (request, response) => {
    const { id } = request.params;
    try {
        // Delete ticket from db based on id and redirect to tickets index page to show that the ticket has been deleted
        await Ticket.findByIdAndDelete(id);
        response.redirect("/movies/tickets");
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot delete ticket with id ${id}`);
    }
});

// ----- Patch Routes -----
// Update movie route
server.patch("/movies/:id", async (request, response) => {
    const { id } = request.params;
    try {
        // Update the specified movie info based on id
        await Movie.findByIdAndUpdate(id, {
            title: request.body.title,
            year: request.body.year,
            rating: request.body.rating,
            poster: request.body.poster,
            director: request.body.director,
            cast: request.body.cast,
            showtimes: request.body.showtimes,
            genre: request.body.genre,
            ageRating: request.body.ageRating,
            description: request.body.description,
        });
        // Redirect to the movie show route to show that the updates have been processed
        response.redirect(`/movies/${id}`);
    } catch (error) {
        // If there is an error update status and send an appropriate message
        response.status(500).send(`Cannot patch cake with id ${id}`);
    }
});
