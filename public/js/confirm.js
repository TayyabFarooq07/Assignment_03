// Cancel the form submission if the user declines the delete confirmation.
document.addEventListener('submit', event => {
  if (event.target.matches('form[data-confirm-delete]') && !window.confirm('Delete this assignment permanently?')) event.preventDefault();
});
