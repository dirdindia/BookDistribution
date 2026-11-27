import { Book } from '../models/Book.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getBooks = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    if (req.query.type && req.query.type !== 'All') {
      query.type = req.query.type;
    }
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }
    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { language: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Book.countDocuments(query);
    let bookQuery = Book.find(query).sort({ createdAt: -1 });

    if (limit > 0) {
      bookQuery = bookQuery.skip((page - 1) * limit).limit(limit);
    }

    const books = await bookQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Books fetched successfully', {
      books,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createBook = async (req, res, next) => {
  try {
    const { code } = req.body;
    const existing = await Book.findOne({ code: code.toUpperCase() });
    if (existing) {
      return errorResponse(res, `A book with code '${code.toUpperCase()}' already exists in catalog`, 409);
    }

    const book = await Book.create({
      ...req.body,
      code: code.toUpperCase()
    });

    return successResponse(res, 'Book added to catalog successfully', { book }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.body.code) {
      const existing = await Book.findOne({
        code: req.body.code.toUpperCase(),
        _id: { $ne: id }
      });
      if (existing) {
        return errorResponse(res, `A book with code '${req.body.code.toUpperCase()}' already exists`, 409);
      }
      req.body.code = req.body.code.toUpperCase();
    }

    const book = await Book.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!book) {
      return errorResponse(res, 'Book not found', 404);
    }

    return successResponse(res, 'Book catalog updated successfully', { book });
  } catch (error) {
    next(error);
  }
};

export const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return errorResponse(res, 'Book not found', 404);
    }

    return successResponse(res, `Book '${book.title}' (${book.code}) deleted successfully`, {
      deletedBookId: id
    });
  } catch (error) {
    next(error);
  }
};
