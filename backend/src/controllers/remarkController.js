import { Remark } from '../models/Remark.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getRemarks = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const andConditions = [];

    // Hierarchical isolation: users see national broadcasts plus circulars pertinent to their level
    if (req.user?.level === 1) {
      // Temple Super Master Admin
      const templeConds = [{ level: 'NATIONAL_BROADCAST' }];
      if (req.user.id) templeConds.push({ senderId: req.user.id });
      if (req.user.templeId) templeConds.push({ templeId: req.user.templeId });
      andConditions.push({ $or: templeConds });
    } else if (req.user?.level === 2) {
      // Category Master Admin
      const catConds = [{ level: 'NATIONAL_BROADCAST' }];
      if (req.user.id) catConds.push({ senderId: req.user.id });
      if (req.user.templeId) catConds.push({ templeId: req.user.templeId });
      if (req.user.categoryId) catConds.push({ categoryId: req.user.categoryId });
      andConditions.push({ $or: catConds });
    } else if (req.user?.level === 3) {
      // Center Incharge
      const centerConds = [{ level: 'NATIONAL_BROADCAST' }];
      if (req.user.id) centerConds.push({ senderId: req.user.id });
      if (req.user.templeId) centerConds.push({ templeId: req.user.templeId });
      if (req.user.categoryId) centerConds.push({ categoryId: req.user.categoryId });
      if (req.user.centerId) centerConds.push({ centerId: req.user.centerId });
      andConditions.push({ $or: centerConds });
    } else if (req.user?.level === 4) {
      // Frontline Devotee
      const devoteeConds = [
        { level: 'NATIONAL_BROADCAST' },
        { level: 'CENTER_TO_DEVOTEES' }
      ];
      if (req.user.templeId) devoteeConds.push({ templeId: req.user.templeId });
      if (req.user.categoryId) devoteeConds.push({ categoryId: req.user.categoryId });
      if (req.user.centerId) devoteeConds.push({ centerId: req.user.centerId });
      andConditions.push({ $or: devoteeConds });
    } else {
      // Level 0: Super Admin (National Board) - sees all circulars across all levels
      if (req.query.templeId && req.query.templeId !== 'All') {
        andConditions.push({ templeId: req.query.templeId });
      }
      if (req.query.categoryId && req.query.categoryId !== 'All') {
        andConditions.push({ categoryId: req.query.categoryId });
      }
      if (req.query.centerId && req.query.centerId !== 'All') {
        andConditions.push({ centerId: req.query.centerId });
      }
    }

    if (req.query.level && req.query.level !== 'All') {
      andConditions.push({ level: req.query.level });
    }
    if (req.query.priority && req.query.priority !== 'All') {
      andConditions.push({ priority: req.query.priority });
    }

    if (search) {
      andConditions.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { message: { $regex: search, $options: 'i' } },
          { sender: { $regex: search, $options: 'i' } },
          { senderName: { $regex: search, $options: 'i' } },
          { fromRole: { $regex: search, $options: 'i' } },
          { quote: { $regex: search, $options: 'i' } },
          { sutraQuote: { $regex: search, $options: 'i' } },
          { targetAudience: { $regex: search, $options: 'i' } }
        ]
      });
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    const total = await Remark.countDocuments(query);
    let remQuery = Remark.find(query)
      .sort({ createdAt: -1 })
      .populate('templeId', 'name code')
      .populate('categoryId', 'name code')
      .populate('centerId', 'name code')
      .populate('senderId', 'spiritualName materialName');

    if (limit > 0) {
      remQuery = remQuery.skip((page - 1) * limit).limit(limit);
    }

    const remarks = await remQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Remarks fetched successfully', {
      remarks,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createRemark = async (req, res, next) => {
  try {
    let { templeId, categoryId, centerId, level } = req.body;
    if (!templeId && req.user?.templeId) templeId = req.user.templeId;
    if (!categoryId && req.user?.categoryId) categoryId = req.user.categoryId;
    if (!centerId && req.user?.centerId) centerId = req.user.centerId;

    if (!level) {
      if (req.user?.level === 1) level = 'TEMPLE_TO_CATEGORY';
      else if (req.user?.level === 2) level = 'CATEGORY_TO_CENTER';
      else if (req.user?.level === 3) level = 'CENTER_TO_DEVOTEES';
      else level = 'NATIONAL_BROADCAST';
    }

    const remark = await Remark.create({
      ...req.body,
      level,
      templeId,
      categoryId,
      centerId,
      senderId: req.user?.id || req.user?._id
    });
    return successResponse(res, 'Guidance remark / broadcast circular published successfully', { remark }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateRemark = async (req, res, next) => {
  try {
    const { id } = req.params;
    const remark = await Remark.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!remark) {
      return errorResponse(res, 'Remark / circular not found', 404);
    }

    return successResponse(res, 'Remark / circular updated successfully', { remark });
  } catch (error) {
    next(error);
  }
};

export const deleteRemark = async (req, res, next) => {
  try {
    const { id } = req.params;
    const remark = await Remark.findByIdAndDelete(id);

    if (!remark) {
      return errorResponse(res, 'Remark / circular not found', 404);
    }

    return successResponse(res, `Broadcast circular '${remark.title}' deleted successfully`, {
      deletedRemarkId: id
    });
  } catch (error) {
    next(error);
  }
};
