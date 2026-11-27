import { DistributionLog } from '../models/DistributionLog.js';
import { DistributionBatch } from '../models/DistributionBatch.js';
import { Devotee } from '../models/Devotee.js';
import { Center } from '../models/Center.js';
import { Category } from '../models/Category.js';
import { Temple } from '../models/Temple.js';
import { Campaign } from '../models/Campaign.js';
import { Target } from '../models/Target.js';
import { Location } from '../models/Location.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Reusable helper: rolls up (or deducts) achievements across the entire hierarchy
 * ONLY invoked for logs with status === 'Verified'
 */
export const rollupLogStats = async (log, deltaQty, deltaLaxmi) => {
  const incQty = Number(deltaQty || 0);
  const incLaxmi = Number(deltaLaxmi || 0);
  if (!incQty && !incLaxmi) return;

  const { devoteeId, centerId, categoryId, templeId, campaignId, locationId } = log;

  // 1. Bottom-up real-time rollup: Devotee achievements (Campaign Isolated)
  if (devoteeId) {
    await Devotee.findByIdAndUpdate(devoteeId, {
      $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
    });
    if (campaignId) {
      await Target.updateMany({ devoteeId, campaignId, targetLevel: 'DEVOTEE' }, {
        $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
      });
    }
  }

  // 2. Rollup to Center (Campaign Isolated)
  if (centerId) {
    await Center.findByIdAndUpdate(centerId, {
      $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
    });
    if (campaignId) {
      await Target.updateMany({ centerId, campaignId, targetLevel: 'CENTER' }, {
        $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
      });
    }
  }

  // 3. Rollup to Category (Campaign Isolated)
  if (categoryId) {
    await Category.findByIdAndUpdate(categoryId, {
      $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
    });
    if (campaignId) {
      await Target.updateMany({ categoryId, campaignId, targetLevel: 'CATEGORY' }, {
        $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
      });
    }
  }

  // 4. Rollup to Temple (Campaign Isolated)
  if (templeId) {
    await Temple.findByIdAndUpdate(templeId, {
      $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
    });
    if (campaignId) {
      await Target.updateMany({ templeId, campaignId, targetLevel: 'TEMPLE' }, {
        $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
      });
    }
  }

  // 5. Rollup to Master Campaign
  if (campaignId) {
    await Campaign.findByIdAndUpdate(campaignId, {
      $inc: { achievedQty: incQty, achievedLaxmi: incLaxmi }
    });
  }
};

/**
 * Recalculate and synchronize all hierarchy achievements strictly based on 'Verified' logs.
 * Resets any unverified or stale counts to ensure absolute accuracy.
 */
export const syncVerifiedRollups = async () => {
  try {
    // 1. Reset all achieved counters across hierarchy
    await Promise.all([
      Devotee.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0 } }),
      Center.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0 } }),
      Category.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0 } }),
      Temple.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0 } }),
      Campaign.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0 } }),
      Target.updateMany({}, { $set: { achievedQty: 0, achievedLaxmi: 0, achievedPoints: 0 } })
    ]);

    // 2. Query all verified distribution logs & batches
    const verifiedLogs = await DistributionLog.find({ status: 'Verified' });
    for (const log of verifiedLogs) {
      await rollupLogStats(log, log.qty, log.amountCollected);
    }

    const verifiedBatches = await DistributionBatch.find({ status: 'Verified' });
    for (const batch of verifiedBatches) {
      await rollupLogStats(batch, batch.totalQty, batch.totalAmount);
    }

    logger.info(`[Sync] Target achieved rollups successfully recalculated from ${verifiedLogs.length} verified logs and ${verifiedBatches.length} verified batches.`);
  } catch (err) {
    logger.error(`[Sync] Error syncing verified rollups: ${err.message}`);
  }
};

export const getLogs = async (req, res, next) => {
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
    } else if (req.user?.level === 4) {
      if (req.user.devoteeId) {
        query.devoteeId = req.user.devoteeId;
      } else {
        const d = await Devotee.findOne({ $or: [{ userId: req.user.id }, { email: req.user.email }] });
        if (d) query.devoteeId = d._id;
      }
    } else {
      if (req.query.templeId && req.query.templeId !== 'All') query.templeId = req.query.templeId;
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    }
    if (req.query.campaignId && req.query.campaignId !== 'All') query.campaignId = req.query.campaignId;
    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;
    if (req.query.bookType && req.query.bookType !== 'All') query.bookType = req.query.bookType;

    if (search) {
      query.$or = [
        { buyerName: { $regex: search, $options: 'i' } },
        { buyerPhone: { $regex: search, $options: 'i' } },
        { remarks: { $regex: search, $options: 'i' } },
        { distributionSpot: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await DistributionLog.countDocuments(query);
    let logQuery = DistributionLog.find(query)
      .populate('devoteeId', 'materialName spiritualName guideName phone email')
      .populate('centerId', 'name shortCode address')
      .populate('campaignId', 'title theme startDate endDate status')
      .sort({ date: -1, createdAt: -1 });

    if (limit > 0) {
      logQuery = logQuery.skip((page - 1) * limit).limit(limit);
    }

    const logs = await logQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Distribution logs fetched successfully', {
      logs,
      pagination
    }, 200, { pagination });
  } catch (error) {
    next(error);
  }
};

/**
 * Log book distribution with automatic bottom-up rollup & lead capture
 */
export const createLog = async (req, res, next) => {
  try {
    let { devoteeId, centerId, categoryId, templeId, campaignId, qty, amountCollected, buyerName, buyerPhone } = req.body;

    if (!devoteeId && req.user) {
      if (req.user.devoteeId) {
        devoteeId = req.user.devoteeId;
      } else {
        const d = await Devotee.findOne({ $or: [{ userId: req.user.id }, { email: req.user.email }] });
        if (d) devoteeId = d._id;
      }
    }

    if (devoteeId && (!centerId || !categoryId || !templeId)) {
      const dev = await Devotee.findById(devoteeId);
      if (dev) {
        if (!centerId) centerId = dev.centerId;
        if (!categoryId) categoryId = dev.categoryId;
        if (!templeId) templeId = dev.templeId;
      }
    }

    if (centerId && (!categoryId || !templeId)) {
      const ctr = await Center.findById(centerId);
      if (ctr) {
        if (!categoryId) categoryId = ctr.categoryId;
        if (!templeId) templeId = ctr.templeId;
      }
    }

    // Auto-resolve campaign if not explicitly passed
    if (!campaignId) {
      const activeCamp = (await Campaign.findOne({ status: 'Active' })) || (await Campaign.findOne());
      if (activeCamp) campaignId = activeCamp._id;
    }

    let locationId = req.body.locationId;
    if (templeId && !locationId) {
      const tmp = await Temple.findById(templeId);
      if (tmp && tmp.locationId) {
        locationId = tmp.locationId;
      }
    }

    const logData = {
      ...req.body,
      devoteeId,
      centerId,
      categoryId,
      templeId,
      campaignId,
      locationId
    };

    const log = await DistributionLog.create(logData);

    // Only roll up to hierarchy if the log was created with 'Verified' status
    if (log.status === 'Verified') {
      await rollupLogStats(log, log.qty, log.amountCollected);
    }

    return successResponse(
      res,
      log.status === 'Verified'
        ? 'Daily book distribution log created and verified!'
        : 'Daily book distribution log submitted! (Requires Center Incharge verification to count towards targets)',
      { log },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const verifyLog = async (req, res, next) => {
  try {
    const { status, verifiedBy } = req.body;
    const existingLog = await DistributionLog.findById(req.params.id);

    if (!existingLog) {
      return errorResponse(res, 'Distribution log not found', 404);
    }

    const prevStatus = existingLog.status;
    existingLog.status = status;
    if (verifiedBy) existingLog.verifiedBy = verifiedBy;
    existingLog.verifiedAt = new Date();
    await existingLog.save();

    // If transitioned into 'Verified' -> increment hierarchy targets
    if (prevStatus !== 'Verified' && status === 'Verified') {
      await rollupLogStats(existingLog, existingLog.qty, existingLog.amountCollected);
    }
    // If transitioned away from 'Verified' (e.g. to Rejected or Pending) -> deduct hierarchy targets
    else if (prevStatus === 'Verified' && status !== 'Verified') {
      await rollupLogStats(existingLog, -existingLog.qty, -existingLog.amountCollected);
    }

    return successResponse(res, `Distribution log marked as ${status}!`, { log: existingLog });
  } catch (error) {
    next(error);
  }
};

export const updateLog = async (req, res, next) => {
  try {
    const existingLog = await DistributionLog.findById(req.params.id);
    if (!existingLog) {
      return errorResponse(res, 'Distribution log not found', 404);
    }

    const prevStatus = existingLog.status;
    const prevQty = Number(existingLog.qty || 0);
    const prevLaxmi = Number(existingLog.amountCollected || 0);

    Object.assign(existingLog, req.body);
    await existingLog.save();

    const newStatus = existingLog.status;
    const newQty = Number(existingLog.qty || 0);
    const newLaxmi = Number(existingLog.amountCollected || 0);

    if (prevStatus === 'Verified' && newStatus === 'Verified') {
      const deltaQty = newQty - prevQty;
      const deltaLaxmi = newLaxmi - prevLaxmi;
      await rollupLogStats(existingLog, deltaQty, deltaLaxmi);
    } else if (prevStatus !== 'Verified' && newStatus === 'Verified') {
      await rollupLogStats(existingLog, newQty, newLaxmi);
    } else if (prevStatus === 'Verified' && newStatus !== 'Verified') {
      await rollupLogStats(existingLog, -prevQty, -prevLaxmi);
    }

    return successResponse(res, 'Distribution log updated successfully', { log: existingLog });
  } catch (error) {
    next(error);
  }
};

export const deleteLog = async (req, res, next) => {
  try {
    const log = await DistributionLog.findById(req.params.id);
    if (!log) {
      return errorResponse(res, 'Distribution log not found', 404);
    }

    // Only deduct if this log was already Verified and counted in hierarchy
    if (log.status === 'Verified') {
      await rollupLogStats(log, -log.qty, -log.amountCollected);
    }

    await DistributionLog.findByIdAndDelete(req.params.id);

    return successResponse(res, 'Distribution log deleted successfully', { deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
};
