const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');
const bookModel = require('../models/bookModel');

const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),
  rentalRate: Joi.number().min(2.5).required()
});

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required()
});

async function getCopy(req, res) {
  try {
    const copy = await bookCopyModel.getCopy(req.params.isbn, req.params.copyNo);
    if (copy === null) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function updateRate(req, res) {
  try {
    const updated = await bookCopyModel.updateRate(
      req.params.isbn,
      req.params.copyNo,
      req.body.rentalRate
    );
    if (updated === null) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function deleteCopy(req, res) {
  try {
    const deleted = await bookCopyModel.deleteCopy(req.params.isbn, req.params.copyNo);
    if (!deleted) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function rentCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const isbn = value.isbn;
  const copyNo = value.copyNo;
  try {
    const available = await bookCopyModel.checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === false) return res.status(409).json({ error: 'Copy is already rented' });
    await bookCopyModel.markRented(isbn, copyNo);
    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: 'M' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function returnCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === true) return res.status(409).json({ error: 'Copy is not rented' });
    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'D' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// Fix-it:
// 1. Predict: 500 (Database error).
// 2. Explain: bookCopyModel.addCopy runs INSERT INTO BookCopy, which fails on the foreign key constraint referencing Book(ISBN) because book 0000000099 does not exist, throwing a SQL error caught by catch (err) -> 500.
// 3. Fix: Add "const book = await bookModel.getBookByIsbn(value.isbn);" and "if (book === null) return res.status(404).json({ error: 'Not found' });" inside try right before getCopy.
async function createCopy(req, res) {
  const body = req.body || {};
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,
    copyNo: body.copyNo,
    rentalRate: body.rentalRate
  });
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });

    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (existing !== null) return res.status(409).json({ error: 'Copy already exists' });

    const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
    res.status(201).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

module.exports = {
  getCopy,
  updateRate,
  deleteCopy,
  rentCopy,
  returnCopy,
  createCopy
};