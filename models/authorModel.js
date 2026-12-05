const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request().query('SELECT * FROM Author');
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

async function getAuthorById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM Author WHERE AuthorID = @id');
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

async function createAuthor({ authorId, name }) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('authorId', sql.Int, authorId)
      .input('name', sql.VarChar(100), name)
      .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@authorId, @name)');
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Author WHERE AuthorID = @id');
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  deleteAuthor
};