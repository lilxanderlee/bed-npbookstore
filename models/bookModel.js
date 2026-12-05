const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllBooks(title) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';
    if (title) {
      query += " WHERE Title LIKE '%' + @title + '%'";
      request.input('title', sql.VarChar(200), title);
    }
    const result = await request.query(query);
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

async function getBookByIsbn(isbn) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .query('SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn');
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

async function createBook({ isbn, title, yearPublish, publisherId, bookCat, authorId }) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();
    try {
      const bookReq = new sql.Request(transaction);
      const bookResult = await bookReq
        .input('isbn', sql.Char(10), isbn)
        .input('title', sql.VarChar(200), title)
        .input('yearPublish', sql.Char(4), yearPublish)
        .input('publisherId', sql.Int, publisherId)
        .input('bookCat', sql.VarChar(50), bookCat || null)
        .query(
          'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) ' +
          'OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
        );

      const authorReq = new sql.Request(transaction);
      await authorReq
        .input('isbn', sql.Char(10), isbn)
        .input('authorId', sql.Int, authorId)
        .query('INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)');

      await transaction.commit();
      return bookResult.recordset[0];
    } catch (txErr) {
      await transaction.rollback();
      throw txErr;
    }
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllBooks,
  getBookByIsbn,
  createBook
};