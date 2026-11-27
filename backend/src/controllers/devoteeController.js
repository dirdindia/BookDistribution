import mongoose from 'mongoose';
import { Devotee } from '../models/Devotee.js';
import { Center } from '../models/Center.js';
import { Temple } from '../models/Temple.js';
import { User } from '../models/User.js';
import { Target } from '../models/Target.js';
import { Campaign } from '../models/Campaign.js';
import { ROLES } from '../utils/constants.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getDevoteeById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, 'Devotee not found', 404);
    }
    const devotee = await Devotee.findById(req.params.id)
      .populate('centerId', 'name shortCode address')
      .populate('categoryId', 'name code')
      .populate('templeId', 'name shortCode');
    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }
    return successResponse(res, 'Devotee fetched successfully', { devotee });
  } catch (error) {
    next(error);
  }
};

export const getDevotees = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    // Hierarchical isolation
    if (req.user?.level === 1 && req.user.templeId) {
      query.templeId = req.user.templeId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
    } else if (req.user?.level === 2 && req.user.categoryId) {
      query.categoryId = req.user.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
    } else if (req.user?.level === 3 && req.user.centerId) {
      query.centerId = req.user.centerId;
    } else if (req.user?.level === 4) {
      query.$or = [{ userId: req.user.id }, { email: req.user.email }];
      if (req.user.devoteeId) query.$or.push({ _id: req.user.devoteeId });
    } else {
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.templeId && req.query.templeId !== 'All') query.templeId = req.query.templeId;
    }
    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;

    if (search) {
      query.$or = [
        { materialName: { $regex: search, $options: 'i' } },
        { spiritualName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { guideName: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Devotee.countDocuments(query);
    let devQuery = Devotee.find(query)
      .populate('centerId', 'name shortCode address')
      .populate('templeId', 'name shortCode')
      .populate('userId', 'username email isActive')
      .sort({ createdAt: -1 });

    if (limit > 0) {
      devQuery = devQuery.skip((page - 1) * limit).limit(limit);
    }

    const rawDevotees = await devQuery;

    const devotees = await Promise.all(
      rawDevotees.map(async (dev) => {
        const devObj = dev.toObject();

        // Always resolve target from Target collection (using selected campaign or active campaign)
        try {
          const tgtFilter = { devoteeId: dev._id, targetLevel: 'DEVOTEE' };
          if (req.query.campaignId && req.query.campaignId !== 'All') {
            tgtFilter.campaignId = req.query.campaignId;
          }
          const campTargets = await Target.find(tgtFilter);
          if (campTargets.length > 0) {
            devObj.targetQty = campTargets.reduce((s, t) => s + (t.totalQty || 0), 0);
            devObj.targetLaxmi = campTargets.reduce((s, t) => s + (t.totalLaxmi || 0), 0);
            devObj.achievedQty = campTargets.reduce((s, t) => s + (t.achievedQty || 0), 0);
            devObj.achievedLaxmi = campTargets.reduce((s, t) => s + (t.achievedLaxmi || 0), 0);
            devObj.books = campTargets[0].books || {};
          } else {
            devObj.targetQty = 0;
            devObj.targetLaxmi = 0;
            devObj.achievedQty = 0;
            devObj.achievedLaxmi = 0;
            devObj.books = {};
          }
        } catch (e) {
          devObj.targetQty = 0;
          devObj.targetLaxmi = 0;
          devObj.achievedQty = 0;
          devObj.achievedLaxmi = 0;
          devObj.books = {};
        }
        return devObj;
      })
    );
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Devotees fetched successfully', {
      devotees,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createDevotee = async (req, res, next) => {
  try {
    let {
      materialName,
      spiritualName,
      guideName,
      phone,
      email,
      centerId,
      templeId,
      targetQty,
      targetLaxmi,
      badge,
      status,
      adminUsername,
      adminPassword
    } = req.body;

    let categoryId = req.body.categoryId || req.user?.categoryId;

    // Hierarchical isolation
    if (req.user?.level === 3) {
      if (req.user.centerId) {
        centerId = req.user.centerId;
      } else {
        const c = await Center.findOne({
          $or: [
            { adminUserId: req.user.id },
            { inchargeEmail: req.user.email },
            { adminUsername: req.user.username }
          ]
        });
        if (c) centerId = c._id;
      }
      if (req.user.categoryId) categoryId = req.user.categoryId;
      if (req.user.templeId) templeId = req.user.templeId;
    }

    if (centerId) {
      const parentCtr = await Center.findById(centerId);
      if (parentCtr) {
        if (!categoryId) categoryId = parentCtr.categoryId;
        if (!templeId) templeId = parentCtr.templeId;
      }
    }
    if (req.user?.level === 2 && req.user.categoryId) {
      categoryId = req.user.categoryId;
    }
    if (req.user?.level === 1 && req.user.templeId) {
      templeId = req.user.templeId;
    }
    if (!templeId) {
      const defaultTemple = await Temple.findOne();
      if (defaultTemple) templeId = defaultTemple._id;
    }

    if (!centerId) {
      return errorResponse(res, 'Distribution Center is required to register a devotee.', 400);
    }

    const cleanEmail = (email || `${(spiritualName || materialName).toLowerCase().replace(/[^a-z0-9]/g, '')}@gmail.com`).toLowerCase().trim();
    const cleanUser = (adminUsername || `devotee.${(spiritualName || materialName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10)}`).toLowerCase();
    const finalPassword = adminPassword || 'devotee@108';

    // Check if user already exists
    let devUser = await User.findOne({
      $or: [{ username: cleanUser }, { email: cleanEmail }]
    });

    if (!devUser) {
      devUser = await User.create({
        username: cleanUser,
        email: cleanEmail,
        password: finalPassword,
        materialName: materialName,
        spiritualName: spiritualName || materialName,
        spiritualGuide: guideName,
        phone: phone,
        role: ROLES.DEVOTEE,
        level: 4,
        templeId: templeId,
        categoryId: categoryId,
        centerId: centerId,
        isActive: true
      });
    }

    const devotee = await Devotee.create({
      userId: devUser._id,
      centerId,
      categoryId,
      templeId,
      materialName,
      spiritualName: spiritualName || materialName,
      guideName,
      phone,
      email: cleanEmail,
      badge: badge || 'Sankirtan Soldier',
      status: status || 'Active'
    });

    // Link devoteeId & hierarchy references on user
    devUser.devoteeId = devotee._id;
    devUser.centerId = centerId;
    devUser.categoryId = categoryId;
    devUser.templeId = templeId;
    await devUser.save();

    // Increment devoteeCount in center
    if (centerId) {
      await Center.findByIdAndUpdate(centerId, { $inc: { devoteeCount: 1 } });
    }

    const populated = await Devotee.findById(devotee._id)
      .populate('centerId', 'name shortCode')
      .populate('templeId', 'name shortCode')
      .populate('userId', 'username email');

    return successResponse(
      res,
      'Devotee registered successfully',
      {
        devotee: populated || devotee,
        credentials: {
          username: cleanUser,
          password: finalPassword,
          email: cleanEmail
        }
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const updateDevotee = async (req, res, next) => {
  try {
    const { adminPassword, ...updateData } = req.body;
    const devotee = await Devotee.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
      .populate('centerId', 'name shortCode')
      .populate('templeId', 'name shortCode')
      .populate('userId', 'username email');

    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }

    if (devotee.userId) {
      const uId = devotee.userId._id || devotee.userId;
      const user = await User.findById(uId);
      if (user) {
        if (updateData.materialName) user.materialName = updateData.materialName;
        if (updateData.spiritualName || updateData.materialName) {
          user.spiritualName = updateData.spiritualName || updateData.materialName;
        }
        if (updateData.email) user.email = updateData.email.toLowerCase().trim();
        if (updateData.phone) user.phone = updateData.phone;
        if (adminPassword && adminPassword.trim()) {
          user.password = adminPassword.trim();
        }
        await user.save();
      }
    }

    return successResponse(res, 'Devotee profile updated successfully', { devotee });
  } catch (error) {
    next(error);
  }
};

export const deleteDevotee = async (req, res, next) => {
  try {
    const devotee = await Devotee.findById(req.params.id);
    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }

    if (devotee.userId) {
      await User.findByIdAndDelete(devotee.userId);
    }

    if (devotee.centerId) {
      await Center.findByIdAndUpdate(devotee.centerId, { $inc: { devoteeCount: -1 } });
    }

    await Devotee.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Devotee removed successfully', { deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
};
