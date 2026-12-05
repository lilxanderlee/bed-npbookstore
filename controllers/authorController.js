const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getAuthorById(req, res) {
  try {
    const author = await authorModel.getAuthorById(parseInt(req.params.id));
    if (author === null) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(author);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function createAuthor(req, res) {
  try {
    const newAuthor = await authorModel.createAuthor(req.body);
    res.status(201).json(newAuthor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function deleteAuthor(req, res) {
  try {
    const deleted = await authorModel.deleteAuthor(parseInt(req.params.id));
    if (!deleted) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  deleteAuthor
};