import { Location } from '../models/Location.js';
import { Temple } from '../models/Temple.js';
import { Center } from '../models/Center.js';
import { Category } from '../models/Category.js';
import { Devotee } from '../models/Devotee.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getLocations = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    if (req.query.zone && req.query.zone !== 'All') {
      query.zone = req.query.zone;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
        { zone: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Location.countDocuments(query);
    let locQuery = Location.find(query).sort({ createdAt: -1 }).lean();

    if (limit > 0) {
      locQuery = locQuery.skip((page - 1) * limit).limit(limit);
    }

    const locations = await locQuery;
    const locationsWithCounts = await Promise.all(
      locations.map(async (loc) => {
        const templeIds = await Temple.find({ locationId: loc._id }).distinct('_id');
        const [templeCount, categoryCount, centerCount, devoteeCount] = await Promise.all([
          Temple.countDocuments({ locationId: loc._id }),
          Category.countDocuments({ templeId: { $in: templeIds } }),
          Center.countDocuments({ templeId: { $in: templeIds } }),
          Devotee.countDocuments({ templeId: { $in: templeIds } })
        ]);
        return {
          ...loc,
          id: loc._id,
          templeCount,
          categoryCount,
          centerCount,
          devoteeCount
        };
      })
    );
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Locations fetched successfully', {
      locations: locationsWithCounts,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createLocation = async (req, res, next) => {
  try {
    const existing = await Location.findOne({ name: req.body.name?.trim() });
    if (existing) {
      return errorResponse(res, `Location with name "${req.body.name}" already exists.`, 400);
    }
    const location = await Location.create(req.body);
    return successResponse(res, 'Location created successfully', { location }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateLocation = async (req, res, next) => {
  try {
    const location = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!location) {
      return errorResponse(res, 'Location not found', 404);
    }
    return successResponse(res, 'Location updated successfully', { location });
  } catch (error) {
    next(error);
  }
};

export const deleteLocation = async (req, res, next) => {
  try {
    const templeCount = await Temple.countDocuments({ locationId: req.params.id });
    if (templeCount > 0) {
      return errorResponse(
        res,
        `Cannot delete location. There are ${templeCount} temple(s) registered under this territory. Please delete or reassign them first.`,
        400
      );
    }
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) {
      return errorResponse(res, 'Location not found', 404);
    }
    return successResponse(res, 'Location deleted successfully');
  } catch (error) {
    next(error);
  }
};
