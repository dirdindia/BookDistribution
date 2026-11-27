import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Temple } from '../models/Temple.js';
import { User } from '../models/User.js';
import { Center } from '../models/Center.js';
import { Devotee } from '../models/Devotee.js';
import { Target } from '../models/Target.js';
import { Campaign } from '../models/Campaign.js';
import { ROLES } from '../utils/constants.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getCategories = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    // Hierarchical isolation: Temple Admin (Level 1) only sees categories under their temple
    if (req.user?.level === 1 && req.user.templeId) {
      query.templeId = req.user.templeId;
    } else if (req.user?.level === 2 && req.user.categoryId) {
      query._id = req.user.categoryId;
    } else if (req.query.templeId && req.query.templeId !== 'All') {
      query.templeId = req.query.templeId;
    }
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { coordinatorName: { $regex: search, $options: 'i' } },
        { coordinatorEmail: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Category.countDocuments(query);
    let catQuery = Category.find(query)
      .populate('templeId', 'name shortCode address presidentName')
      .populate('adminUserId', 'username email isActive')
      .sort({ createdAt: -1 });

    if (limit > 0) {
      catQuery = catQuery.skip((page - 1) * limit).limit(limit);
    }

    const rawCategories = await catQuery;

    // Attach dynamic live counts for centers and active devotees
    const categories = await Promise.all(
      rawCategories.map(async (cat) => {
        const catObj = cat.toObject();
        try {
          const [liveCenterCount, liveDevoteeCount] = await Promise.all([
            Center.countDocuments({ categoryId: cat._id }),
            Devotee.countDocuments({ categoryId: cat._id })
          ]);
          catObj.centerCount = liveCenterCount;
          catObj.devoteeCount = liveDevoteeCount;
          catObj.activeDevotees = liveDevoteeCount;
        } catch (e) {
          catObj.centerCount = 0;
          catObj.devoteeCount = 0;
          catObj.activeDevotees = 0;
        }

        // Always resolve target from Target collection (using selected campaign or active campaign)
        try {
          const tgtFilter = { categoryId: cat._id, targetLevel: 'CATEGORY' };
          if (req.query.campaignId && req.query.campaignId !== 'All') {
            tgtFilter.campaignId = req.query.campaignId;
          }
          const campTargets = await Target.find(tgtFilter);
          if (campTargets.length > 0) {
            catObj.targetQty = campTargets.reduce((s, t) => s + (t.totalQty || 0), 0);
            catObj.targetLaxmi = campTargets.reduce((s, t) => s + (t.totalLaxmi || 0), 0);
            catObj.achievedQty = campTargets.reduce((s, t) => s + (t.achievedQty || 0), 0);
            catObj.achievedLaxmi = campTargets.reduce((s, t) => s + (t.achievedLaxmi || 0), 0);
          } else {
            catObj.targetQty = 0;
            catObj.targetLaxmi = 0;
            catObj.achievedQty = 0;
            catObj.achievedLaxmi = 0;
          }
        } catch (e) {
          catObj.targetQty = 0;
          catObj.targetLaxmi = 0;
          catObj.achievedQty = 0;
          catObj.achievedLaxmi = 0;
        }

        // Format credentials fallback if adminUserId populated
        if (cat.adminUserId) {
          catObj.adminCredentials = {
            username: cat.adminUserId.username,
            email: cat.adminUserId.email
          };
        } else if (cat.adminUsername) {
          catObj.adminCredentials = {
            username: cat.adminUsername,
            email: cat.coordinatorEmail
          };
        }
        return catObj;
      })
    );

    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Categories fetched successfully', {
      categories,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, 'Category not found', 404);
    }
    const category = await Category.findById(req.params.id)
      .populate('templeId', 'name shortCode address presidentName')
      .populate('adminUserId', 'username email');
    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }
    return successResponse(res, 'Category fetched successfully', { category });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    let {
      templeId,
      name,
      code,
      coordinatorName,
      coordinatorSpiritualName,
      coordinatorPhone,
      coordinatorEmail,
      adminUsername,
      adminPassword,
      targetQty,
      targetLaxmi,
      centerCount,
      activeDevotees,
      bookTargets,
      status
    } = req.body;

    // Hierarchy Check: Level 1 Temple Admin is locked to their own templeId
    if (req.user?.level === 1) {
      if (req.user.templeId) {
        templeId = req.user.templeId;
      } else {
        const t = await Temple.findOne({
          $or: [
            { adminUserId: req.user.id },
            { presidentEmail: req.user.email },
            { adminUsername: req.user.username }
          ]
        });
        if (t) templeId = t._id;
      }
    } else if (!templeId && req.body.templeId) {
      templeId = req.body.templeId;
    }

    if (!templeId) {
      const defaultTemple = await Temple.findOne();
      if (defaultTemple) {
        templeId = defaultTemple._id;
      }
    }

    if (!templeId) {
      return errorResponse(res, 'Temple ID is required to onboard a preaching wing.', 400);
    }

    const finalCode = (code || name.slice(0, 4)).toUpperCase();
    const cleanUser = (adminUsername || `cat.${finalCode.toLowerCase()}`)
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    const cleanEmail = coordinatorEmail.toLowerCase().trim();
    const finalPassword = adminPassword || 'category@108';

    // Check if user already exists
    let adminUser = await User.findOne({
      $or: [{ username: cleanUser }, { email: cleanEmail }]
    });

    if (!adminUser) {
      adminUser = await User.create({
        username: cleanUser,
        email: cleanEmail,
        password: finalPassword,
        materialName: coordinatorName,
        spiritualName: coordinatorSpiritualName || coordinatorName,
        phone: coordinatorPhone,
        role: ROLES.CATEGORY_ADMIN,
        level: 2,
        templeId: templeId,
        isActive: true
      });
    }

    const category = await Category.create({
      templeId,
      name,
      code: finalCode,
      coordinatorName,
      coordinatorSpiritualName: coordinatorSpiritualName || '',
      coordinatorPhone,
      coordinatorEmail: cleanEmail,
      adminUserId: adminUser._id,
      adminUsername: cleanUser,
      centerCount: Number(centerCount) || 0,
      activeDevotees: Number(activeDevotees) || 0,
      status: status || 'Active'
    });

    // Link category to adminUser
    adminUser.categoryId = category._id;
    await adminUser.save();

    const populatedCategory = await Category.findById(category._id)
      .populate('templeId', 'name shortCode address')
      .populate('adminUserId', 'username email');

    return successResponse(
      res,
      'Preaching Category wing created successfully',
      {
        category: populatedCategory || category,
        adminCredentials: {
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

export const updateCategory = async (req, res, next) => {
  try {
    const { adminPassword, ...updateData } = req.body;

    const category = await Category.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    })
      .populate('templeId', 'name shortCode address')
      .populate('adminUserId', 'username email');

    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }

    // Sync associated adminUser details if updated
    if (category.adminUserId) {
      const uId = category.adminUserId._id || category.adminUserId;
      const user = await User.findById(uId);
      if (user) {
        if (updateData.coordinatorName) user.materialName = updateData.coordinatorName;
        if (updateData.coordinatorSpiritualName || updateData.coordinatorName) {
          user.spiritualName = updateData.coordinatorSpiritualName || updateData.coordinatorName;
        }
        if (updateData.coordinatorEmail) user.email = updateData.coordinatorEmail.toLowerCase().trim();
        if (updateData.coordinatorPhone) user.phone = updateData.coordinatorPhone;
        if (adminPassword && adminPassword.trim()) {
          user.password = adminPassword.trim();
        }
        await user.save();
      }
    }

    return successResponse(res, 'Category updated successfully', { category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }

    // Clean up associated admin user if exists
    if (category.adminUserId) {
      await User.findByIdAndDelete(category.adminUserId);
    }

    // Delete category
    await Category.findByIdAndDelete(req.params.id);

    return successResponse(res, `Category wing "${category.name}" deleted successfully`, {
      deletedId: req.params.id
    });
  } catch (error) {
    next(error);
  }
};
