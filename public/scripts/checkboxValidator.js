// Simple script to preform checkbox validation for showtimes
const checkboxes = document.getElementsByName("showtimes");
const submitButton = document.getElementById("submit-button");

// Event handler to check if one checkbox has been selected
submitButton.addEventListener("click", (event) => {
    let checkboxSelected = false;
    // Iterate through list of checkboxes to check if one was selected
    // https://www.w3schools.com/jsref/prop_checkbox_checked.asp
    // Information Used: Info to allow me to check if a checkbox has been checked
    // Influence: Adapted from source to iterate through showtime checkboxes and determine if one has been pressed or not
    checkboxes.forEach((checkbox) => {
        if (checkbox.checked) checkboxSelected = true;
    });

    // If we havent found a checkbox that has been checked dont send info to server display an alert instead
    if (!checkboxSelected) {
        // https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
        // Information Used: Info to allow me to prevent the form from being submitted
        // Influence: Adapted from source to stop form from submitting so we can display alert instead
        event.preventDefault();
        // https://www.w3schools.com/jsref/met_win_alert.asp
        // Information Used: Info to allow me to show a simple alert if necessary
        // Influence: Adapted from source to show an alert message if a checkbox hasnt been selected for showtimes
        alert("At least one showtime must be selected");
    }
});
