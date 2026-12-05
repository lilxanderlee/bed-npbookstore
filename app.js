require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const dbConfig = require('./dbConfig');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();
app.use(express.json());

// ==========================================
// AUTHOR ROUTES (Sessions 2 & 3)
// ==========================================

// 1. GET all authors
app.get('/authors', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request().query('SELECT * FROM Author');
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    if (connection) await connection.close();
  }
});

// 2. GET one author by ID
app.get('/authors/:id', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.Int, parseInt(req.params.id))
      .query('SELECT * FROM Author WHERE AuthorID = @id');
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    if (connection) await connection.close();
  }
});

// 3. POST create an author
app.post('/authors', async (req, res) => {
  const { authorId, name } = req.body;
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('authorId', sql.Int, authorId)
      .input('name', sql.VarChar(100), name)
      .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@authorId, @name)');
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    if (connection) await connection.close();
  }
});

// 4. DELETE an author
app.delete('/authors/:id', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.Int, parseInt(req.params.id))
      .query('DELETE FROM Author WHERE AuthorID = @id');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    if (connection) await connection.close();
  }
});

// ==========================================
// BOOK ROUTES (Checkpoint 2 - Split)
// ==========================================
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// ==========================================
// BOOKCOPY ROUTES (Checkpoint 1 - Split)
// ==========================================
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});