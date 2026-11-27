import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Temple } from '../models/Temple.js';
import { Center } from '../models/Center.js';
import { Devotee } from '../models/Devotee.js';
import { ENV } from '../config/env.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ROLE_LEVELS, ROLES } from '../utils/constants.js';

// Pre-configured Demo Accounts for Instant Multi-Tier Access
const DEMO_ACCOUNTS = {
  superadmin: {
    id: 'DEMO-SA-01',
    username: 'superadmin',
    email: 'superadmin@iskcon.org',
    password: 'admin@108',
    materialName: 'Sundar Gopal Das',
    spiritualName: 'HG Sundar Gopal Das',
    spiritualGuide: 'HH Gopal Krishna Goswami Maharaja',
    phone: '+91 98100 10808',
    role: ROLES.SUPER_ADMIN,
    level: 0,
    roleTitle: 'Level 0: Super Admin (Apex Directorate)',
    temple: 'Central Sankirtan Ministry',
    location: 'National / Global HQ'
  },
  'temple.delhi': {
    id: 'DEMO-TA-01',
    username: 'temple.delhi',
    email: 'mohanrupa.delhi@iskcon.org',
    password: 'temple@108',
    materialName: 'Mukesh Sharma',
    spiritualName: 'HG Mohan Rupa Das',
    spiritualGuide: 'HH Gopal Krishna Goswami Maharaja',
    phone: '+91 98101 22334',
    role: ROLES.TEMPLE_ADMIN,
    level: 1,
    roleTitle: 'Level 1: Temple Super Master Admin',
    temple: 'ISKCON Delhi (Glory of India)',
    location: 'Delhi NCR'
  },
  'bace.delhi': {
    id: 'DEMO-CA-01',
    username: 'bace.delhi',
    email: 'bace.delhi@iskcon.org',
    password: 'category@108',
    materialName: 'Sanjay Rawat',
    spiritualName: 'HG Sundar Gopal Das',
    spiritualGuide: 'HH Radhanath Swami Maharaja',
    phone: '+91 98102 33445',
    role: ROLES.CATEGORY_ADMIN,
    level: 2,
    roleTitle: 'Level 2: Category Master Admin (BACE)',
    temple: 'ISKCON Delhi (Glory of India)',
    location: 'Delhi NCR'
  },
  'center.bace1': {
    id: 'DEMO-CI-01',
    username: 'center.bace1',
    email: 'bace.center1@iskcon.org',
    password: 'center@108',
    materialName: 'Gaurav Joshi',
    spiritualName: 'Govinda Das',
    spiritualGuide: 'HG Sundar Gopal Das',
    phone: '+91 98103 44556',
    role: ROLES.CENTER_INCHARGE,
    level: 3,
    roleTitle: 'Level 3: Center Incharge (BACE Center #1)',
    temple: 'ISKCON Delhi (Glory of India)',
    location: 'Delhi NCR'
  },
  'devotee.radhavallabh': {
    id: 'DEMO-DEV-01',
    username: 'devotee.radhavallabh',
    email: 'radhavallabh.bace@gmail.com',
    password: 'devotee@108',
    materialName: 'Rahul Sharma',
    spiritualName: 'Radhavallabh Das',
    spiritualGuide: 'HH Gopal Krishna Goswami Maharaja',
    phone: '+91 98104 55667',
    role: ROLES.DEVOTEE,
    level: 4,
    roleTitle: 'Level 4: Devotee (Sankirtan Warrior)',
    temple: 'ISKCON Delhi (Glory of India)',
    location: 'Delhi NCR'
  }
};

/**
 * Dynamic Database-Driven Login (Level 0 Super Admin down to Devotees)
 */
export const login = async (req, res, next) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) {
      return errorResponse(res, 'Username/Email and Password are required', 400);
    }

    const identifier = usernameOrEmail.toLowerCase().trim();

    // 1. Query Database User (checks username or email)
    let user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }]
    })
      .select('+password')
      .populate('templeId', 'name shortCode')
      .populate('categoryId', 'name code')
      .populate('locationId', 'name');

    // 2. Dynamic Auto-Sync: Check Category by coordinatorEmail, adminUsername or code
    if (!user) {
      const category = await Category.findOne({
        $or: [
          { coordinatorEmail: identifier },
          { adminUsername: identifier },
          { code: identifier.toUpperCase() }
        ]
      }).populate('templeId', 'name shortCode');

      if (category) {
        const cleanUser = category.adminUsername || `cat.${category.code.toLowerCase()}`;
        user = await User.findOne({
          $or: [{ email: category.coordinatorEmail }, { username: cleanUser }]
        })
          .select('+password')
          .populate('templeId', 'name shortCode')
          .populate('categoryId', 'name code');

        if (!user) {
          user = await User.create({
            username: cleanUser,
            email: category.coordinatorEmail,
            password: 'category@108',
            materialName: category.coordinatorName,
            spiritualName: category.coordinatorName,
            phone: category.coordinatorPhone || '+91 98000 00000',
            role: ROLES.CATEGORY_ADMIN,
            level: 2,
            templeId: category.templeId?._id || category.templeId,
            categoryId: category._id,
            isActive: true
          });
          category.adminUserId = user._id;
          category.adminUsername = cleanUser;
          await category.save();

          user = await User.findById(user._id)
            .select('+password')
            .populate('templeId', 'name shortCode')
            .populate('categoryId', 'name code');
        }
      }
    }

    // 3. Dynamic Auto-Sync: Check Temple by presidentEmail, adminUsername or code
    if (!user) {
      const temple = await Temple.findOne({
        $or: [
          { presidentEmail: identifier },
          { adminUsername: identifier },
          { shortCode: identifier.toUpperCase() }
        ]
      }).populate('locationId', 'name');

      if (temple) {
        const cleanUser = temple.adminUsername || `temple.${temple.shortCode.toLowerCase()}`;
        user = await User.findOne({
          $or: [{ email: temple.presidentEmail }, { username: cleanUser }]
        })
          .select('+password')
          .populate('templeId', 'name shortCode')
          .populate('locationId', 'name');

        if (!user) {
          user = await User.create({
            username: cleanUser,
            email: temple.presidentEmail,
            password: 'temple@108',
            materialName: temple.presidentName,
            spiritualName: temple.spiritualName || temple.presidentName,
            phone: temple.presidentPhone || '+91 98000 00000',
            role: ROLES.TEMPLE_ADMIN,
            level: 1,
            templeId: temple._id,
            locationId: temple.locationId?._id || temple.locationId,
            isActive: true
          });
          temple.adminUserId = user._id;
          temple.adminUsername = cleanUser;
          await temple.save();

          user = await User.findById(user._id)
            .select('+password')
            .populate('templeId', 'name shortCode')
            .populate('locationId', 'name');
        }
      }
    }

    // 4. Dynamic Auto-Sync: Check Center by inchargeEmail, adminUsername or shortCode
    if (!user) {
      const center = await Center.findOne({
        $or: [
          { inchargeEmail: identifier },
          { adminUsername: identifier },
          { shortCode: identifier.toUpperCase() }
        ]
      })
        .populate('templeId', 'name shortCode')
        .populate('categoryId', 'name code');

      if (center) {
        const cleanUser = center.adminUsername || `center.${center.shortCode.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        user = await User.findOne({
          $or: [{ email: center.inchargeEmail }, { username: cleanUser }]
        })
          .select('+password')
          .populate('templeId', 'name shortCode')
          .populate('categoryId', 'name code')
          .populate('centerId', 'name shortCode');

        if (!user) {
          user = await User.create({
            username: cleanUser,
            email: center.inchargeEmail,
            password: 'center@108',
            materialName: center.inchargeName,
            spiritualName: center.inchargeName,
            phone: center.inchargePhone || '+91 98000 00000',
            role: ROLES.CENTER_INCHARGE,
            level: 3,
            templeId: center.templeId?._id || center.templeId,
            categoryId: center.categoryId?._id || center.categoryId,
            centerId: center._id,
            isActive: true
          });
          center.adminUserId = user._id;
          center.adminUsername = cleanUser;
          await center.save();

          user = await User.findById(user._id)
            .select('+password')
            .populate('templeId', 'name shortCode')
            .populate('categoryId', 'name code')
            .populate('centerId', 'name shortCode');
        }
      }
    }

    // 5. Fallback to Demo Accounts dictionary if not yet in DB
    let demoAccount = null;
    if (!user) {
      demoAccount = Object.values(DEMO_ACCOUNTS).find(
        (u) =>
          u.email.toLowerCase() === identifier ||
          u.username.toLowerCase() === identifier ||
          (identifier === 'admin' && u.username === 'admin') ||
          (identifier === 'superadmin' && u.username === 'superadmin')
      );
    }

    if (!user && !demoAccount) {
      return errorResponse(res, 'User not found. Please check your email or username.', 401);
    }

    // Verify Password: each account must strictly match its own specific password (no cross-role bypass)
    if (user) {
      if (!user.isActive) {
        return errorResponse(res, 'Your account has been deactivated. Please contact Super Admin.', 403);
      }
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return errorResponse(res, 'Invalid password. Please enter the correct password for this account.', 401);
      }
    } else if (demoAccount) {
      const expectedPassword = demoAccount.password || (
        demoAccount.level === 0 ? 'admin@108' :
        demoAccount.level === 1 ? 'temple@108' :
        demoAccount.level === 2 ? 'category@108' :
        demoAccount.level === 3 ? 'center@108' :
        'devotee@108'
      );
      if (password !== expectedPassword) {
        return errorResponse(res, 'Invalid password. Please enter the correct password for this account.', 401);
      }
    }

    // Normalize user object & generate JWT token
    const userId = user ? user._id : (demoAccount._id || demoAccount.id);
    const username = user ? user.username : demoAccount.username;
    const email = user ? user.email : demoAccount.email;
    const role = user ? user.role : demoAccount.role;
    const level = user ? user.level : demoAccount.level;
    const spiritualName = user ? (user.spiritualName || user.materialName) : (demoAccount.spiritualName || demoAccount.materialName);
    
    let templeId = user ? (user.templeId?._id || user.templeId) : (demoAccount.templeId || null);
    let templeName = user ? (user.templeId?.name || '') : (demoAccount.temple || '');
    let categoryId = user ? (user.categoryId?._id || user.categoryId) : (demoAccount.categoryId || null);
    let categoryName = user?.categoryId?.name || '';
    let centerId = user ? (user.centerId?._id || user.centerId) : (demoAccount.centerId || null);
    let centerName = user?.centerId?.name || '';
    let devoteeId = user?.devoteeId || null;

    // Full Hierarchical Resolution: ensure all upper-level ObjectIds and names are resolved
    let locationId = user?.locationId?._id || user?.locationId || null;
    let locationName = user?.locationId?.name || (level === 0 ? 'National ISKCON Directorate' : '');
    let zoneName = user?.locationId?.zone || locationName || (level === 0 ? 'All India' : '');

    try {
      if (level === 4) {
        const dev = await Devotee.findOne({
          $or: [
            { userId },
            { email },
            { username },
            ...(user?.devoteeId ? [{ _id: user.devoteeId }] : []),
            ...(devoteeId ? [{ _id: devoteeId }] : [])
          ]
        })
          .populate('centerId', 'name shortCode categoryId templeId')
          .populate({
            path: 'templeId',
            select: 'name shortCode locationId locationName',
            populate: { path: 'locationId', select: 'name zone state' }
          });
        if (dev) {
          devoteeId = dev._id;
          centerId = dev.centerId?._id || dev.centerId || centerId;
          centerName = dev.centerId?.name || centerName;
          categoryId = dev.categoryId || dev.centerId?.categoryId || categoryId;
          templeId = dev.templeId?._id || dev.templeId || dev.centerId?.templeId || templeId;
          templeName = dev.templeId?.name || templeName;
          const loc = dev.templeId?.locationId;
          if (loc) {
            locationId = loc._id;
            locationName = loc.name;
            zoneName = loc.zone || loc.name;
          }
          if (user && (!user.devoteeId || !user.centerId || !user.categoryId || !user.templeId)) {
            user.devoteeId = dev._id;
            user.centerId = centerId;
            user.categoryId = categoryId;
            user.templeId = templeId;
            if (locationId) user.locationId = locationId;
            await user.save();
          }
        }
      } else if (level === 3) {
        const ctr = await Center.findOne({
          $or: [
            { adminUserId: userId },
            { inchargeEmail: email },
            { adminUsername: username },
            ...(user?.centerId ? [{ _id: user.centerId }] : []),
            ...(centerId ? [{ _id: centerId }] : [])
          ]
        })
          .populate('categoryId', 'name code templeId')
          .populate({
            path: 'templeId',
            select: 'name shortCode locationId locationName',
            populate: { path: 'locationId', select: 'name zone state' }
          });
        if (ctr) {
          centerId = ctr._id;
          centerName = ctr.name;
          categoryId = ctr.categoryId?._id || ctr.categoryId || categoryId;
          categoryName = ctr.categoryId?.name || categoryName;
          templeId = ctr.templeId?._id || ctr.templeId || ctr.categoryId?.templeId || templeId;
          templeName = ctr.templeId?.name || templeName;
          const loc = ctr.templeId?.locationId;
          if (loc) {
            locationId = loc._id;
            locationName = loc.name;
            zoneName = loc.zone || loc.name;
          }
          if (user && (!user.centerId || !user.categoryId || !user.templeId)) {
            user.centerId = ctr._id;
            user.categoryId = categoryId;
            user.templeId = templeId;
            if (locationId) user.locationId = locationId;
            await user.save();
          }
        }
      } else if (level === 2) {
        const cat = await Category.findOne({
          $or: [
            { adminUserId: userId },
            { coordinatorEmail: email },
            { adminUsername: username },
            ...(user?.categoryId ? [{ _id: user.categoryId }] : []),
            ...(categoryId ? [{ _id: categoryId }] : [])
          ]
        }).populate({
          path: 'templeId',
          select: 'name shortCode locationId locationName',
          populate: { path: 'locationId', select: 'name zone state' }
        });
        if (cat) {
          categoryId = cat._id;
          categoryName = cat.name;
          templeId = cat.templeId?._id || cat.templeId || templeId;
          templeName = cat.templeId?.name || templeName;
          const loc = cat.templeId?.locationId;
          if (loc) {
            locationId = loc._id;
            locationName = loc.name;
            zoneName = loc.zone || loc.name;
          }
          if (user && (!user.categoryId || !user.templeId)) {
            user.categoryId = cat._id;
            user.templeId = templeId;
            if (locationId) user.locationId = locationId;
            await user.save();
          }
        }
      } else if (level === 1) {
        const tmp = await Temple.findOne({
          $or: [
            { adminUserId: userId },
            { presidentEmail: email },
            { adminUsername: username },
            ...(user?.templeId ? [{ _id: user.templeId?._id || user.templeId }] : []),
            ...(templeId ? [{ _id: templeId }] : [])
          ]
        }).populate('locationId', 'name zone state');
        if (tmp) {
          templeId = tmp._id;
          templeName = tmp.name;
          const loc = tmp.locationId;
          if (loc) {
            locationId = loc._id;
            locationName = loc.name;
            zoneName = loc.zone || loc.name;
          }
          if (user && (!user.templeId || String(user.templeId) !== String(tmp._id))) {
            user.templeId = tmp._id;
            if (locationId) user.locationId = locationId;
            await user.save();
          }
        }
      }
    } catch (e) {
      console.warn('Hierarchy resolution warning:', e.message);
    }

    if (level === 0) {
      templeName = 'Pan-India Headquarters';
      locationName = 'National ISKCON Directorate';
      zoneName = 'All India';
    }

    // Create JWT Token with complete hierarchy payload
    const token = jwt.sign(
      {
        id: userId,
        username,
        email,
        role,
        level,
        spiritualName,
        templeId,
        templeName,
        locationId,
        locationName,
        zoneName,
        categoryId,
        categoryName,
        centerId,
        centerName,
        devoteeId
      },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    const userObj = user ? user.toObject() : { ...demoAccount };
    delete userObj.password;

    userObj.id = userId;
    userObj.templeId = templeId;
    userObj.templeName = templeName;
    userObj.temple = templeName || (level === 0 ? 'Pan-India Headquarters' : (userObj.temple || ''));
    userObj.locationId = locationId;
    userObj.locationName = locationName || (level === 0 ? 'National ISKCON Directorate' : (userObj.location || ''));
    userObj.zoneName = zoneName || (level === 0 ? 'All India' : userObj.locationName);
    userObj.location = userObj.locationName;
    userObj.categoryId = categoryId;
    userObj.categoryName = categoryName;
    userObj.centerId = centerId;
    userObj.centerName = centerName;
    userObj.devoteeId = devoteeId;
    if (level === 0) {
      userObj.roleTitle = 'Level 0: Super Admin (National Directorate)';
    } else if (level === 1) {
      userObj.roleTitle = 'Level 1: Temple Super Master Admin';
    } else if (level === 2) {
      userObj.roleTitle = `Level 2: Category Master Admin (${categoryName || 'Preaching Wing'})`;
    } else if (level === 3) {
      userObj.roleTitle = `Level 3: Center Incharge (${centerName || 'Distribution Center'})`;
    } else if (level === 4) {
      userObj.roleTitle = 'Level 4: Devotee (Sankirtan Warrior)';
    }

    return successResponse(res, 'Login successful. All Glories to Srila Prabhupada!', {
      user: userObj,
      token
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register New User
 */
export const register = async (req, res, next) => {
  try {
    const existing = await User.findOne({
      $or: [{ email: req.body.email }, { phone: req.body.phone }, { username: req.body.username }]
    });

    if (existing) {
      return errorResponse(res, 'User already exists with this email, phone, or username.', 400);
    }

    const user = await User.create(req.body);
    const userObj = user.toObject();
    delete userObj.password;

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        level: user.level
      },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    return successResponse(res, 'User registered successfully', { user: userObj, token }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Authenticated User Profile
 */
export const getProfile = async (req, res, next) => {
  try {
    if (req.user.id.startsWith('DEMO-')) {
      const demoUser = Object.values(DEMO_ACCOUNTS).find((u) => u.id === req.user.id);
      return successResponse(res, 'Demo profile fetched', { user: demoUser });
    }

    const user = await User.findById(req.user.id)
      .select('-password')
      .populate({
        path: 'templeId',
        select: 'name shortCode address presidentName locationId locationName',
        populate: { path: 'locationId', select: 'name zone state' }
      })
      .populate('categoryId', 'name code coordinatorName')
      .populate('centerId', 'name shortCode inchargeName')
      .populate('locationId', 'name zone state');
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    const userObj = user.toObject();
    userObj.id = user._id;
    if (user.templeId) {
      userObj.temple = user.templeId.name;
      userObj.templeName = user.templeId.name;
      const loc = user.templeId.locationId;
      if (loc) {
        userObj.locationId = loc._id;
        userObj.locationName = loc.name;
        userObj.zoneName = loc.zone || loc.name;
        userObj.location = loc.name;
      }
    }
    if (user.categoryId) {
      userObj.categoryName = user.categoryId.name;
    }
    if (user.centerId) {
      userObj.centerName = user.centerId.name;
    }
    if (user.locationId && !userObj.zoneName) {
      userObj.location = user.locationId.name;
      userObj.locationName = user.locationId.name;
      userObj.zoneName = user.locationId.zone || user.locationId.name;
    }
    if (user.level === 0) {
      userObj.temple = 'Pan-India Headquarters';
      userObj.templeName = 'Pan-India Headquarters';
      userObj.zoneName = 'All India';
      userObj.location = 'National ISKCON Directorate';
      userObj.locationName = 'National ISKCON Directorate';
    }

    return successResponse(res, 'Profile fetched', { user: userObj });
  } catch (error) {
    next(error);
  }
};

/**
 * Change / Update Password
 */
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Current password and new password are required', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 'New password must be at least 6 characters long', 400);
    }

    const userId = req.user?.id;
    if (!userId) {
      return errorResponse(res, 'Authentication required', 401);
    }

    // If Demo Account fallback
    if (String(userId).startsWith('DEMO-')) {
      return successResponse(res, 'Password updated successfully for demo profile.', {
        success: true
      });
    }

    // Find database user with password
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    // Verify current password strictly
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return errorResponse(res, 'Current password does not match.', 401);
    }

    // Update password (pre-save hook will hash it with bcrypt)
    user.password = newPassword;
    await user.save();

    return successResponse(res, 'Password changed successfully. Please remember your new password for future logins.', {
      success: true
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return errorResponse(res, 'Authentication required', 401);
    }

    const { materialName, spiritualName, spiritualGuide, phone } = req.body;

    if (String(userId).startsWith('DEMO-')) {
      return successResponse(res, 'Profile updated successfully for demo user.', {
        user: {
          ...req.user,
          materialName: materialName || req.user.materialName,
          spiritualName: spiritualName || req.user.spiritualName,
          spiritualGuide: spiritualGuide || req.user.spiritualGuide,
          phone: phone || req.user.phone
        }
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (materialName) user.materialName = materialName.trim();
    if (spiritualName !== undefined) user.spiritualName = spiritualName.trim();
    if (spiritualGuide !== undefined) user.spiritualGuide = spiritualGuide.trim();
    if (phone) user.phone = phone.trim();

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    return successResponse(res, 'Profile details updated successfully.', {
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};
