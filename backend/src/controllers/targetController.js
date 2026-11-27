import mongoose from 'mongoose';
import { Target } from '../models/Target.js';
import { Temple } from '../models/Temple.js';
import { Category } from '../models/Category.js';
import { Center } from '../models/Center.js';
import { Devotee } from '../models/Devotee.js';
import { Campaign } from '../models/Campaign.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getTargets = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    // Hierarchical isolation
    if (req.user?.level === 1 && req.user.templeId) {
      query.templeId = req.user.templeId;
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (req.user?.level === 2 && req.user.categoryId) {
      query.categoryId = req.user.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (req.user?.level === 3 && req.user.centerId) {
      query.centerId = req.user.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (req.user?.level === 4 && req.user.devoteeId) {
      query.devoteeId = req.user.devoteeId;
    } else {
      if (req.query.templeId && req.query.templeId !== 'All') query.templeId = req.query.templeId;
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    }
    if (req.query.campaignId && req.query.campaignId !== 'All') query.campaignId = req.query.campaignId;
    if (req.query.targetLevel && req.query.targetLevel !== 'All') query.targetLevel = req.query.targetLevel;
    if (req.query.locationId && req.query.locationId !== 'All') query.locationId = req.query.locationId;
    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;

    if (search) {
      query.$or = [
        { templeName: { $regex: search, $options: 'i' } },
        { categoryName: { $regex: search, $options: 'i' } },
        { centerName: { $regex: search, $options: 'i' } },
        { devoteeName: { $regex: search, $options: 'i' } },
        { locationName: { $regex: search, $options: 'i' } },
        { campaignTitle: { $regex: search, $options: 'i' } },
        { remarks: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Target.countDocuments(query);
    let targetQuery = Target.find(query)
      .populate('campaignId', 'title theme startDate endDate status targetTotalQty targetTotalLaxmi achievedQty achievedLaxmi')
      .populate('templeId', 'name shortCode address presidentName locationName targetQty achievedQty')
      .populate('categoryId', 'name code targetQty achievedQty')
      .populate('centerId', 'name shortCode address targetQty achievedQty')
      .populate('devoteeId', 'spiritualName materialName targetQty achievedQty')
      .populate('locationId', 'name zone state')
      .sort({ createdAt: -1 });

    if (limit > 0) {
      targetQuery = targetQuery.skip((page - 1) * limit).limit(limit);
    }

    const targets = await targetQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Target allocations fetched successfully', {
      targets,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createTarget = async (req, res, next) => {
  try {
    let { templeId, categoryId, centerId, devoteeId, campaignId, targetLevel, totalQty, totalLaxmi } = req.body;

    // Sanitize any invalid or 'All' ObjectIds
    ['locationId', 'templeId', 'categoryId', 'centerId', 'devoteeId', 'campaignId'].forEach(field => {
      if (req.body[field] && (!mongoose.Types.ObjectId.isValid(req.body[field]) || req.body[field] === 'All')) {
        delete req.body[field];
      }
    });

    if (!campaignId || !mongoose.Types.ObjectId.isValid(campaignId)) {
      const activeCamp = (await Campaign.findOne({ status: 'Active' })) || (await Campaign.findOne());
      if (activeCamp) campaignId = activeCamp._id;
    }

    if (req.user?.level === 1 && req.user.templeId) {
      templeId = req.user.templeId;
    } else if (req.user?.level === 2) {
      if (req.user.categoryId) categoryId = req.user.categoryId;
      if (req.user.templeId) templeId = req.user.templeId;
    } else if (req.user?.level === 3) {
      if (req.user.centerId) centerId = req.user.centerId;
      if (req.user.categoryId) categoryId = req.user.categoryId;
      if (req.user.templeId) templeId = req.user.templeId;
    }

    if (!targetLevel) {
      if (devoteeId) targetLevel = 'DEVOTEE';
      else if (centerId) targetLevel = 'CENTER';
      else if (categoryId) targetLevel = 'CATEGORY';
      else if (templeId) targetLevel = 'TEMPLE';
      else targetLevel = 'TEMPLE';
    }

    // Check if target for this entity & campaign already exists to avoid duplicates
    const filter = { targetLevel };
    if (campaignId && mongoose.Types.ObjectId.isValid(campaignId)) filter.campaignId = campaignId;
    if (targetLevel === 'TEMPLE' && templeId && mongoose.Types.ObjectId.isValid(templeId)) filter.templeId = templeId;
    if (targetLevel === 'CATEGORY' && categoryId && mongoose.Types.ObjectId.isValid(categoryId)) filter.categoryId = categoryId;
    if (targetLevel === 'CENTER' && centerId && mongoose.Types.ObjectId.isValid(centerId)) filter.centerId = centerId;
    if (targetLevel === 'DEVOTEE' && devoteeId && mongoose.Types.ObjectId.isValid(devoteeId)) filter.devoteeId = devoteeId;

    let target = await Target.findOne(filter);
    if (target) {
      target.totalQty = totalQty !== undefined ? totalQty : target.totalQty;
      target.totalLaxmi = totalLaxmi !== undefined ? totalLaxmi : target.totalLaxmi;
      if (req.body.totalPoints !== undefined) target.totalPoints = req.body.totalPoints;
      if (req.body.templeName) target.templeName = req.body.templeName;
      if (req.body.locationName) target.locationName = req.body.locationName;
      if (req.body.categoryName) target.categoryName = req.body.categoryName;
      if (req.body.centerName) target.centerName = req.body.centerName;
      if (req.body.devoteeName) target.devoteeName = req.body.devoteeName;
      if (req.body.campaignTitle) target.campaignTitle = req.body.campaignTitle;
      if (req.body.remarks !== undefined) target.remarks = req.body.remarks;
      if (req.body.books) {
        target.books = req.body.books;
        target.markModified('books');
      }
      await target.save();
    } else {
      target = await Target.create({
        ...req.body,
        campaignId,
        targetLevel,
        templeId,
        categoryId,
        centerId,
        devoteeId,
        assignedBy: req.user?.id
      });
    }

    // Sync targets on the associated entity
    if (targetLevel === 'TEMPLE' && templeId) {
      await Temple.findByIdAndUpdate(templeId, {
        targetQty: totalQty || 0,
        targetLaxmi: totalLaxmi || 0
      });
    } else if (targetLevel === 'CATEGORY' && categoryId) {
      await Category.findByIdAndUpdate(categoryId, {
        targetQty: totalQty || 0,
        targetLaxmi: totalLaxmi || 0
      });
    } else if (targetLevel === 'CENTER' && centerId) {
      await Center.findByIdAndUpdate(centerId, {
        targetQty: totalQty || 0,
        targetLaxmi: totalLaxmi || 0
      });
    } else if (targetLevel === 'DEVOTEE' && devoteeId) {
      await Devotee.findByIdAndUpdate(devoteeId, {
        targetQty: totalQty || 0,
        targetLaxmi: totalLaxmi || 0
      });
    }

    const populatedTarget = await Target.findById(target._id)
      .populate('campaignId', 'title theme startDate endDate status')
      .populate('templeId', 'name shortCode address presidentName locationName')
      .populate('categoryId', 'name code')
      .populate('centerId', 'name shortCode address')
      .populate('devoteeId', 'spiritualName materialName')
      .populate('locationId', 'name zone state');

    return successResponse(res, 'Target allocated successfully', { target: populatedTarget || target }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateTarget = async (req, res, next) => {
  try {
    const { id } = req.params;

    let target = await Target.findById(id);
    if (!target) {
      return errorResponse(res, 'Target allocation not found', 404);
    }

    // Sanitize any invalid ObjectIds
    ['locationId', 'templeId', 'categoryId', 'centerId', 'devoteeId', 'campaignId'].forEach(field => {
      if (req.body[field] !== undefined) {
        if (req.body[field] && mongoose.Types.ObjectId.isValid(req.body[field]) && req.body[field] !== 'All') {
          target[field] = req.body[field];
        } else if (!req.body[field] || req.body[field] === 'All') {
          target[field] = undefined;
        }
      }
    });

    if (req.body.templeName !== undefined) target.templeName = req.body.templeName;
    if (req.body.locationName !== undefined) target.locationName = req.body.locationName;
    if (req.body.categoryName !== undefined) target.categoryName = req.body.categoryName;
    if (req.body.centerName !== undefined) target.centerName = req.body.centerName;
    if (req.body.devoteeName !== undefined) target.devoteeName = req.body.devoteeName;
    if (req.body.campaignTitle !== undefined) target.campaignTitle = req.body.campaignTitle;
    if (req.body.totalQty !== undefined) target.totalQty = req.body.totalQty;
    if (req.body.totalLaxmi !== undefined) target.totalLaxmi = req.body.totalLaxmi;
    if (req.body.totalPoints !== undefined) target.totalPoints = req.body.totalPoints;
    if (req.body.remarks !== undefined) target.remarks = req.body.remarks;
    if (req.body.status !== undefined) target.status = req.body.status;

    if (req.body.books) {
      target.books = req.body.books;
      target.markModified('books');
    }

    await target.save();

    const populatedTarget = await Target.findById(target._id)
      .populate('campaignId', 'title theme startDate endDate status')
      .populate('templeId', 'name shortCode address presidentName locationName')
      .populate('categoryId', 'name code')
      .populate('centerId', 'name shortCode address')
      .populate('devoteeId', 'spiritualName materialName')
      .populate('locationId', 'name zone state');

    // Sync updated target totals on the associated entity
    if (target.targetLevel === 'TEMPLE' && target.templeId) {
      const tId = target.templeId._id || target.templeId;
      await Temple.findByIdAndUpdate(tId, {
        targetQty: target.totalQty || 0,
        targetLaxmi: target.totalLaxmi || 0
      });
    } else if (target.targetLevel === 'CATEGORY' && target.categoryId) {
      const catId = target.categoryId._id || target.categoryId;
      await Category.findByIdAndUpdate(catId, {
        targetQty: target.totalQty || 0,
        targetLaxmi: target.totalLaxmi || 0
      });
    } else if (target.targetLevel === 'CENTER' && target.centerId) {
      const ctrId = target.centerId._id || target.centerId;
      await Center.findByIdAndUpdate(ctrId, {
        targetQty: target.totalQty || 0,
        targetLaxmi: target.totalLaxmi || 0
      });
    } else if (target.targetLevel === 'DEVOTEE' && target.devoteeId) {
      const devId = target.devoteeId._id || target.devoteeId;
      await Devotee.findByIdAndUpdate(devId, {
        targetQty: target.totalQty || 0,
        targetLaxmi: target.totalLaxmi || 0
      });
    }

    return successResponse(res, 'Target allocation updated successfully', { target: populatedTarget || target });
  } catch (error) {
    next(error);
  }
};

export const deleteTarget = async (req, res, next) => {
  try {
    const { id } = req.params;
    const target = await Target.findByIdAndDelete(id);

    if (!target) {
      return errorResponse(res, 'Target allocation not found', 404);
    }

    // Reset target on the associated entity to 0 without deleting the entity!
    if (target.targetLevel === 'TEMPLE' && target.templeId) {
      const tId = target.templeId._id || target.templeId;
      await Temple.findByIdAndUpdate(tId, { targetQty: 0, targetLaxmi: 0 });
    } else if (target.targetLevel === 'CATEGORY' && target.categoryId) {
      const catId = target.categoryId._id || target.categoryId;
      await Category.findByIdAndUpdate(catId, {
        targetQty: 0,
        targetLaxmi: 0,
        bookTargets: { bgHindi: 0, bgEnglish: 0, krishnaBook: 0, others: 0 }
      });
    } else if (target.targetLevel === 'CENTER' && target.centerId) {
      const ctrId = target.centerId._id || target.centerId;
      await Center.findByIdAndUpdate(ctrId, { targetQty: 0, targetLaxmi: 0 });
    } else if (target.targetLevel === 'DEVOTEE' && target.devoteeId) {
      const devId = target.devoteeId._id || target.devoteeId;
      await Devotee.findByIdAndUpdate(devId, { targetQty: 0, targetLaxmi: 0 });
    }

    return successResponse(res, 'Target allocation deleted and entity target quota reset to 0.', {
      deletedTargetId: id
    });
  } catch (error) {
    next(error);
  }
};
