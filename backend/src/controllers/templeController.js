import mongoose from 'mongoose';
import { Temple } from '../models/Temple.js';
import { User } from '../models/User.js';
import { Location } from '../models/Location.js';
import { Target } from '../models/Target.js';
import { Center } from '../models/Center.js';
import { Category } from '../models/Category.js';
import { Devotee } from '../models/Devotee.js';
import { Campaign } from '../models/Campaign.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ROLES } from '../utils/constants.js';

export const getTemples = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    if (req.query.locationId && req.query.locationId !== 'All') {
      query.locationId = req.query.locationId;
    } else if (req.query.zone && req.query.zone !== 'All') {
      const matchingLocations = await Location.find({ zone: req.query.zone }).distinct('_id');
      query.locationId = { $in: matchingLocations };
    }
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
        { presidentName: { $regex: search, $options: 'i' } },
        { locationName: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Temple.countDocuments(query);
    let templeQuery = Temple.find(query).populate('locationId', 'name zone state').sort({ createdAt: -1 });

    if (limit > 0) {
      templeQuery = templeQuery.skip((page - 1) * limit).limit(limit);
    }

    const rawTemples = await templeQuery;

    const temples = await Promise.all(
      rawTemples.map(async (tmpl) => {
        const tmplObj = tmpl.toObject();
        tmplObj.id = tmplObj._id;
        tmplObj.locationName = tmpl.locationId?.name || tmplObj.locationName || '';
        tmplObj.locName = tmpl.locationId?.name || tmplObj.locationName || 'Territory';
        tmplObj.locZone = tmpl.locationId?.zone || tmplObj.zone || 'North India';
        try {
          const [catCount, ctrCount, devCount] = await Promise.all([
            Category.countDocuments({ templeId: tmpl._id }),
            Center.countDocuments({ templeId: tmpl._id }),
            Devotee.countDocuments({ templeId: tmpl._id })
          ]);
          tmplObj.categoriesCount = catCount;
          tmplObj.centersCount = ctrCount;
          tmplObj.devoteesCount = devCount;
        } catch (e) {
          tmplObj.categoriesCount = 0;
          tmplObj.centersCount = 0;
          tmplObj.devoteesCount = 0;
        }

        // Always resolve target from Target collection (using selected campaign or active campaign)
        try {
          const tgtFilter = { templeId: tmpl._id, targetLevel: 'TEMPLE' };
          if (req.query.campaignId && req.query.campaignId !== 'All') {
            tgtFilter.campaignId = req.query.campaignId;
          }
          const campTargets = await Target.find(tgtFilter);
          if (campTargets.length > 0) {
            tmplObj.targetQty = campTargets.reduce((s, t) => s + (t.totalQty || 0), 0);
            tmplObj.targetLaxmi = campTargets.reduce((s, t) => s + (t.totalLaxmi || 0), 0);
            tmplObj.achievedQty = campTargets.reduce((s, t) => s + (t.achievedQty || 0), 0);
            tmplObj.achievedLaxmi = campTargets.reduce((s, t) => s + (t.achievedLaxmi || 0), 0);
          } else {
            tmplObj.targetQty = 0;
            tmplObj.targetLaxmi = 0;
            tmplObj.achievedQty = 0;
            tmplObj.achievedLaxmi = 0;
          }
        } catch (e) {
          tmplObj.targetQty = 0;
          tmplObj.targetLaxmi = 0;
          tmplObj.achievedQty = 0;
          tmplObj.achievedLaxmi = 0;
        }
        return tmplObj;
      })
    );
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;

    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Temples fetched successfully', {
      temples,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

export const getTempleById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, 'Temple not found', 404);
    }
    const temple = await Temple.findById(req.params.id)
      .populate('locationId', 'name zone state')
      .populate('adminUserId', 'username email');
    if (!temple) {
      return errorResponse(res, 'Temple not found', 404);
    }
    return successResponse(res, 'Temple details fetched successfully', { temple });
  } catch (error) {
    next(error);
  }
};

export const createTemple = async (req, res, next) => {
  try {
    const {
      name,
      shortCode,
      locationId,
      address,
      presidentName,
      spiritualName,
      presidentEmail,
      presidentPhone,
      adminUsername,
      adminPassword,
      targetQty,
      targetLaxmi
    } = req.body;

    // Check duplicate code or name
    const existingTemple = await Temple.findOne({
      $or: [{ shortCode: shortCode.toUpperCase() }, { name }]
    });

    if (existingTemple) {
      return errorResponse(res, `Temple with name "${name}" or code "${shortCode}" already exists.`, 400);
    }

    // Resolve locationId to a valid Location document ObjectId
    let targetLocationId = locationId;
    if (mongoose.Types.ObjectId.isValid(locationId)) {
      const locExists = await Location.findById(locationId);
      if (locExists) {
        targetLocationId = locExists._id;
      } else {
        const fallbackLoc = await Location.findOne();
        targetLocationId = fallbackLoc?._id;
      }
    } else {
      const locByName = await Location.findOne({ name: locationId });
      if (locByName) {
        targetLocationId = locByName._id;
      } else {
        const fallbackLoc = await Location.findOne();
        targetLocationId = fallbackLoc?._id;
      }
    }

    // 1. Create or link Temple Super Master Admin account (Level 1)
    const uName = (adminUsername || `temple.${shortCode.toLowerCase()}`).trim().toLowerCase();
    const emailNorm = presidentEmail.trim().toLowerCase();
    const finalPassword = adminPassword || 'temple@108';

    let adminUser = await User.findOne({
      $or: [{ email: emailNorm }, { username: uName }]
    });

    if (adminUser) {
      return errorResponse(res, `An account with email "${emailNorm}" or username "${uName}" already exists.`, 400);
    }

    adminUser = await User.create({
      username: uName,
      email: emailNorm,
      password: finalPassword,
      materialName: presidentName,
      spiritualName: spiritualName || presidentName,
      spiritualGuide: 'HH Gopal Krishna Goswami Maharaja',
      phone: presidentPhone,
      role: ROLES.TEMPLE_ADMIN,
      level: 1,
      locationId: targetLocationId
    });

    // 2. Create Temple
    const temple = await Temple.create({
      name,
      shortCode: shortCode.toUpperCase(),
      locationId: targetLocationId,
      address,
      presidentName,
      spiritualName: spiritualName || '',
      presidentEmail: emailNorm,
      presidentPhone,
      adminUserId: adminUser._id
    });

    // 3. Link Temple to Admin User
    await User.findByIdAndUpdate(adminUser._id, { templeId: temple._id });

    const populatedTemple = await Temple.findById(temple._id).populate('locationId', 'name zone state');

    return successResponse(
      res,
      'Temple created & Temple Master Admin account registered successfully!',
      {
        temple: populatedTemple || temple,
        adminCredentials: {
          username: uName,
          email: emailNorm,
          password: finalPassword,
          role: 'TEMPLE_ADMIN',
          level: 1,
          loginUrl: '/login'
        }
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const updateTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('locationId', 'name zone state');

    if (!temple) {
      return errorResponse(res, 'Temple not found', 404);
    }

    // Sync admin User if details like name, email, phone, or password are modified
    if (temple.adminUserId) {
      const userUpdates = {};
      if (req.body.presidentName) userUpdates.materialName = req.body.presidentName;
      if (req.body.spiritualName || req.body.presidentName) userUpdates.spiritualName = req.body.spiritualName || req.body.presidentName;
      if (req.body.presidentEmail) userUpdates.email = req.body.presidentEmail.trim().toLowerCase();
      if (req.body.presidentPhone) userUpdates.phone = req.body.presidentPhone;

      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(temple.adminUserId, userUpdates);
      }

      if (req.body.adminPassword && req.body.adminPassword.trim()) {
        const adminUser = await User.findById(temple.adminUserId);
        if (adminUser) {
          adminUser.password = req.body.adminPassword.trim();
          await adminUser.save();
        }
      }
    }

    return successResponse(res, 'Temple updated successfully', { temple });
  } catch (error) {
    next(error);
  }
};

export const deleteTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findByIdAndDelete(req.params.id);
    if (!temple) {
      return errorResponse(res, 'Temple not found', 404);
    }
    // Also remove associated Temple Master Admin user if present
    if (temple.adminUserId) {
      await User.findByIdAndDelete(temple.adminUserId);
    }
    return successResponse(res, 'Temple and associated master admin account removed successfully');
  } catch (error) {
    next(error);
  }
};
