import { Campaign } from '../models/Campaign.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getCampaigns = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { theme: { $regex: search, $options: 'i' } },
        { year: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Campaign.countDocuments(query);
    let campQuery = Campaign.find(query).sort({ createdAt: -1 });

    if (limit > 0) {
      campQuery = campQuery.skip((page - 1) * limit).limit(limit);
    }

    const campaigns = await campQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Campaigns fetched successfully', {
      campaigns,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.create(req.body);
    return successResponse(res, 'Campaign launched successfully', { campaign }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;
    const campaign = await Campaign.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!campaign) {
      return errorResponse(res, 'Campaign not found', 404);
    }

    return successResponse(res, 'Campaign updated successfully', { campaign });
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;
    const campaign = await Campaign.findByIdAndDelete(id);

    if (!campaign) {
      return errorResponse(res, 'Campaign not found', 404);
    }

    return successResponse(res, `Campaign '${campaign.title}' deleted successfully`, {
      deletedCampaignId: id
    });
  } catch (error) {
    next(error);
  }
};
