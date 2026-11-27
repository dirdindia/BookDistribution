import mongoose from 'mongoose';
import { Center } from '../models/Center.js';
import { Temple } from '../models/Temple.js';
import { Category } from '../models/Category.js';
import { User } from '../models/User.js';
import { Devotee } from '../models/Devotee.js';
import { Target } from '../models/Target.js';
import { Campaign } from '../models/Campaign.js';
import { ROLES } from '../utils/constants.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getCenterById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, 'Center not found', 404);
    }
    const center = await Center.findById(req.params.id)
      .populate('categoryId', 'name code')
      .populate('templeId', 'name shortCode');
    if (!center) {
      return errorResponse(res, 'Center not found', 404);
    }
    return successResponse(res, 'Center fetched successfully', { center });
  } catch (error) {
    next(error);
  }
};

export const getCenters = async (req, res, next) => {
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
    } else if (req.user?.level === 2 && req.user.categoryId) {
      query.categoryId = req.user.categoryId;
    } else if (req.user?.level === 3 && req.user.centerId) {
      query._id = req.user.centerId;
    } else {
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.templeId && req.query.templeId !== 'All') query.templeId = req.query.templeId;
    }
    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
        { inchargeName: { $regex: search, $options: 'i' } },
        { inchargeEmail: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Center.countDocuments(query);
    let centerQuery = Center.find(query)
      .populate('categoryId', 'name code')
      .populate('templeId', 'name shortCode')
      .sort({ createdAt: -1 });

    if (limit > 0) {
      centerQuery = centerQuery.skip((page - 1) * limit).limit(limit);
    }

    const rawCenters = await centerQuery;

    const centers = await Promise.all(
      rawCenters.map(async (ctr) => {
        const centerObj = ctr.toObject();
        try {
          const liveDevoteeCount = await Devotee.countDocuments({ centerId: ctr._id });
          centerObj.devoteeCount = liveDevoteeCount;
        } catch (e) {}

        // Always resolve target from Target collection (using selected campaign or active campaign)
        try {
          const tgtFilter = { centerId: ctr._id, targetLevel: 'CENTER' };
          if (req.query.campaignId && req.query.campaignId !== 'All') {
            tgtFilter.campaignId = req.query.campaignId;
          }
          const campTargets = await Target.find(tgtFilter);
          if (campTargets.length > 0) {
            centerObj.targetQty = campTargets.reduce((s, t) => s + (t.totalQty || 0), 0);
            centerObj.targetLaxmi = campTargets.reduce((s, t) => s + (t.totalLaxmi || 0), 0);
            centerObj.achievedQty = campTargets.reduce((s, t) => s + (t.achievedQty || 0), 0);
            centerObj.achievedLaxmi = campTargets.reduce((s, t) => s + (t.achievedLaxmi || 0), 0);
          } else {
            centerObj.targetQty = 0;
            centerObj.targetLaxmi = 0;
            centerObj.achievedQty = 0;
            centerObj.achievedLaxmi = 0;
          }
        } catch (e) {
          centerObj.targetQty = 0;
          centerObj.targetLaxmi = 0;
          centerObj.achievedQty = 0;
          centerObj.achievedLaxmi = 0;
        }
        return centerObj;
      })
    );
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Centers fetched successfully', {
      centers,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const createCenter = async (req, res, next) => {
  try {
    let {
      categoryId,
      templeId,
      name,
      shortCode,
      address,
      inchargeName,
      inchargeSpiritualName,
      inchargePhone,
      inchargeEmail,
      mentorName,
      adminUsername,
      adminPassword,
      targetQty,
      targetLaxmi,
      bookTargets,
      status
    } = req.body;

    // Hierarchical assignment
    if (req.user?.level === 2) {
      if (req.user.categoryId) categoryId = req.user.categoryId;
      else {
        const cat = await Category.findOne({
          $or: [
            { adminUserId: req.user.id },
            { coordinatorEmail: req.user.email },
            { adminUsername: req.user.username }
          ]
        });
        if (cat) categoryId = cat._id;
      }
      if (req.user.templeId) templeId = req.user.templeId;
    } else if (req.user?.level === 1 && req.user.templeId) {
      templeId = req.user.templeId;
    }

    if (!templeId && categoryId) {
      const cat = await Category.findById(categoryId);
      if (cat?.templeId) templeId = cat.templeId;
    }

    if (!templeId) {
      const defaultTemple = await Temple.findOne();
      if (defaultTemple) templeId = defaultTemple._id;
    }

    if (!categoryId) {
      return errorResponse(res, 'Category / Preaching Wing is required to create a center.', 400);
    }

    const cleanEmail = inchargeEmail.toLowerCase().trim();
    const cleanUser = (adminUsername || `center.${shortCode.toLowerCase().replace(/[^a-z0-9]/g, '')}`).toLowerCase();
    const finalPassword = adminPassword || 'center@108';

    // 1. Create or link Center Incharge User (Level 3)
    let centerUser = await User.findOne({
      $or: [{ username: cleanUser }, { email: cleanEmail }]
    });

    if (!centerUser) {
      centerUser = await User.create({
        username: cleanUser,
        email: cleanEmail,
        password: finalPassword,
        spiritualName: inchargeSpiritualName || inchargeName,
        materialName: inchargeName,
        spiritualGuide: mentorName || 'HH Gopal Krishna Goswami',
        phone: inchargePhone,
        role: ROLES.CENTER_INCHARGE,
        level: 3,
        templeId,
        categoryId,
        isActive: true
      });
    }

    // 2. Create Center
    const center = await Center.create({
      categoryId,
      templeId,
      name,
      shortCode,
      address,
      inchargeName,
      inchargeSpiritualName: inchargeSpiritualName || '',
      inchargePhone,
      inchargeEmail: cleanEmail,
      mentorName: mentorName || 'HG Sundar Gopal Das',
      adminUserId: centerUser._id,
      adminUsername: cleanUser,
      status: status || 'Active'
    });

    // Update user's hierarchy references
    centerUser.centerId = center._id;
    centerUser.categoryId = categoryId;
    centerUser.templeId = templeId;
    await centerUser.save();

    // Increment centerCount in Category
    if (categoryId) {
      await Category.findByIdAndUpdate(categoryId, { $inc: { centerCount: 1 } });
    }

    const populated = await Center.findById(center._id)
      .populate('categoryId', 'name code')
      .populate('templeId', 'name shortCode');

    return successResponse(
      res,
      'Distribution center created successfully',
      {
        center: populated || center,
        credentials: {
          username: cleanUser,
          email: cleanEmail,
          password: finalPassword,
          roleTitle: 'Center Incharge (Level 3)',
          centerName: name,
          loginUrl: '/login'
        }
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const updateCenter = async (req, res, next) => {
  try {
    const { adminPassword, ...updateData } = req.body;
    const center = await Center.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
      .populate('categoryId', 'name code')
      .populate('templeId', 'name shortCode');
    if (!center) {
      return errorResponse(res, 'Center not found', 404);
    }

    // Sync admin User details if modified
    if (center.adminUserId) {
      const user = await User.findById(center.adminUserId);
      if (user) {
        if (updateData.inchargeName) user.materialName = updateData.inchargeName;
        if (updateData.inchargeSpiritualName || updateData.inchargeName) {
          user.spiritualName = updateData.inchargeSpiritualName || updateData.inchargeName;
        }
        if (updateData.inchargeEmail) user.email = updateData.inchargeEmail.toLowerCase().trim();
        if (updateData.inchargePhone) user.phone = updateData.inchargePhone;
        if (adminPassword && adminPassword.trim()) {
          user.password = adminPassword.trim();
        }
        await user.save();
      }
    }

    return successResponse(res, 'Center updated successfully', { center });
  } catch (error) {
    next(error);
  }
};

export const deleteCenter = async (req, res, next) => {
  try {
    const center = await Center.findById(req.params.id);
    if (!center) {
      return errorResponse(res, 'Center not found', 404);
    }

    // Decrement centerCount in Category
    if (center.categoryId) {
      await Category.findByIdAndUpdate(center.categoryId, { $inc: { centerCount: -1 } });
    }

    // Delete incharge user if linked
    if (center.adminUserId) {
      await User.findByIdAndDelete(center.adminUserId);
    }

    await Center.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Center deleted successfully', { deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
};
