require('dotenv').config();
const express = require('express');
const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();
app.use(express.json());

// Author routes
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

// Book routes
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// BookCopy routes
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);
app.post('/books/:isbn/copies', bookCopyController.createCopy);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});