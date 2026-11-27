import { Lead } from '../models/Lead.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getLeads = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);

    const query = {};
    // Hierarchical isolation
    if (req.user?.level === 1 && req.user.templeId) {
      query.templeId = req.user.templeId;
    } else if (req.user?.level === 2 && req.user.categoryId) {
      query.categoryId = req.user.categoryId;
    } else if (req.user?.level === 3 && req.user.centerId) {
      query.centerId = req.user.centerId;
    } else if (req.user?.level === 4) {
      if (req.user.devoteeId) {
        query.devoteeId = req.user.devoteeId;
      }
    } else {
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    }
    if (req.query.type && req.query.type !== 'All') {
      query.type = req.query.type;
    } else {
      query.type = { $ne: 'Book Buyer' };
    }
    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;

    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { contactName: regex },
        { phone: regex },
        { cityArea: regex },
        { notes: regex },
        { occupation: regex }
      ];
    }

    const total = await Lead.countDocuments(query);
    let leadQuery = Lead.find(query).populate('devoteeId', 'materialName spiritualName phone').sort({ createdAt: -1 });

    if (limit > 0) {
      leadQuery = leadQuery.skip((page - 1) * limit).limit(limit);
    }

    const leads = await leadQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Leads fetched successfully', {
      leads,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (req, res, next) => {
  try {
    let { devoteeId, centerId, categoryId, templeId } = req.body;
    if (!devoteeId && req.user?.devoteeId) {
      devoteeId = req.user.devoteeId;
    }
    if (!centerId && req.user?.centerId) {
      centerId = req.user.centerId;
    }
    if (!categoryId && req.user?.categoryId) {
      categoryId = req.user.categoryId;
    }
    if (!templeId && req.user?.templeId) {
      templeId = req.user.templeId;
    }

    const lead = await Lead.create({
      ...req.body,
      devoteeId,
      centerId,
      categoryId,
      templeId
    });
    return successResponse(res, 'Outreach contact / prospective lead recorded successfully', { lead }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!lead) {
      return errorResponse(res, 'Lead not found', 404);
    }
    return successResponse(res, 'Lead updated successfully', { lead });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return errorResponse(res, 'Lead not found', 404);
    }
    return successResponse(res, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};
