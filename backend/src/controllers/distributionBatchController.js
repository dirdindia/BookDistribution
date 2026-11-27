import { DistributionBatch } from '../models/DistributionBatch.js';
import { DistributionLog } from '../models/DistributionLog.js';
import { Devotee } from '../models/Devotee.js';
import { Center } from '../models/Center.js';
import { Category } from '../models/Category.js';
import { Temple } from '../models/Temple.js';
import { Campaign } from '../models/Campaign.js';
import { ROLE_LEVELS } from '../utils/constants.js';
import { rollupLogStats } from './distributionLogController.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getBatches = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const isAll = req.query.limit === 'all' || req.query.all === 'true';
    const limit = isAll ? 0 : Math.max(1, parseInt(req.query.limit) || 10);
    const search = (req.query.search || req.query.q || '').trim();

    const query = {};
    const userLevel = req.user?.level ?? (req.user?.role ? ROLE_LEVELS[req.user.role] : undefined);

    // Hierarchical isolation
    if (userLevel === 1 && req.user.templeId) {
      query.templeId = req.user.templeId;
      if (req.query.categoryId && req.query.categoryId !== 'All') query.categoryId = req.query.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (userLevel === 2 && req.user.categoryId) {
      query.categoryId = req.user.categoryId;
      if (req.query.centerId && req.query.centerId !== 'All') query.centerId = req.query.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (userLevel === 3 && req.user.centerId) {
      query.centerId = req.user.centerId;
      if (req.query.devoteeId && req.query.devoteeId !== 'All') query.devoteeId = req.query.devoteeId;
    } else if (userLevel === 4) {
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

    if (search) {
      query.$or = [
        { batchName: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } },
        { paymentRef: { $regex: search, $options: 'i' } },
        { distributionSpot: { $regex: search, $options: 'i' } },
        { 'items.buyerName': { $regex: search, $options: 'i' } },
        { 'items.buyerPhone': { $regex: search, $options: 'i' } }
      ];
    }

    const total = await DistributionBatch.countDocuments(query);
    let batchQuery = DistributionBatch.find(query)
      .populate('devoteeId', 'materialName spiritualName guideName phone email')
      .populate('centerId', 'name shortCode address')
      .populate('templeId', 'name shortCode')
      .populate('campaignId', 'title theme startDate endDate status')
      .sort({ date: -1, createdAt: -1 });

    if (limit > 0) {
      batchQuery = batchQuery.skip((page - 1) * limit).limit(limit);
    }

    const batches = await batchQuery;
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 1;
    const pagination = {
      total,
      page,
      limit: limit > 0 ? limit : total,
      totalPages: Math.max(1, totalPages)
    };

    return successResponse(res, 'Distribution batches fetched successfully', {
      batches,
      pagination
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayBatch = async (req, res, next) => {
  try {
    let devoteeId = req.query.devoteeId || req.user?.devoteeId;
    if (!devoteeId && req.user) {
      const d = await Devotee.findOne({ $or: [{ userId: req.user.id }, { email: req.user.email }] });
      if (d) devoteeId = d._id;
    }

    const todayDate = new Date();
    const dayName = todayDate.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = todayDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const todayBatchName = `${dayName}, ${formattedDate}`;

    const batch = await DistributionBatch.findOne({
      devoteeId,
      batchName: todayBatchName,
      status: { $in: ['Draft', 'Pending Verification'] }
    });

    return successResponse(res, 'Today batch fetched', { batch: batch || null });
  } catch (error) {
    next(error);
  }
};

export const getBatchById = async (req, res, next) => {
  try {
    const batch = await DistributionBatch.findById(req.params.id)
      .populate('devoteeId', 'materialName spiritualName guideName phone email')
      .populate('centerId', 'name shortCode address')
      .populate('templeId', 'name shortCode')
      .populate('campaignId', 'title theme');

    if (!batch) {
      return errorResponse(res, 'Distribution batch not found', 404);
    }

    return successResponse(res, 'Batch details fetched successfully', { batch });
  } catch (error) {
    next(error);
  }
};

export const createBatch = async (req, res, next) => {
  try {
    let {
      batchName,
      date,
      devoteeId,
      centerId,
      categoryId,
      templeId,
      campaignId,
      locationId,
      paymentMode,
      paymentRef,
      distributionSpot,
      remarks,
      items
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return errorResponse(res, 'Batch must contain at least one book distribution entry.', 400);
    }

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

    if (!campaignId) {
      const activeCamp = (await Campaign.findOne({ status: 'Active' })) || (await Campaign.findOne());
      if (activeCamp) campaignId = activeCamp._id;
    }

    if (templeId && !locationId) {
      const tmp = await Temple.findById(templeId);
      if (tmp && tmp.locationId) locationId = tmp.locationId;
    }

    const batchDate = date ? new Date(date) : new Date();
    const dayName = batchDate.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = batchDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    // Ensure batchName has Day Name and Date
    if (!batchName || !batchName.trim()) {
      batchName = `${dayName}, ${formattedDate}`;
    }

    const totalQty = items.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
    const totalAmount = items.reduce((sum, it) => sum + (Number(it.amountCollected) || 0), 0);

    // Check if an open/pending batch for this devotee and date already exists
    let batch = await DistributionBatch.findOne({
      devoteeId,
      batchName: batchName.trim(),
      status: { $in: ['Draft', 'Pending Verification'] }
    });

    let isAppended = false;
    if (batch) {
      batch.items.push(...items);
      batch.totalQty += totalQty;
      batch.totalAmount += totalAmount;
      if (paymentMode) batch.paymentMode = paymentMode;
      if (paymentRef) batch.paymentRef = paymentRef;
      if (distributionSpot) batch.distributionSpot = distributionSpot;
      if (remarks) batch.remarks = remarks;
      await batch.save();
      isAppended = true;
    } else {
      const batchNumber = `BAT-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;
      batch = await DistributionBatch.create({
        batchNumber,
        batchName: batchName.trim(),
        date: batchDate,
        dayName,
        devoteeId,
        centerId,
        categoryId,
        templeId,
        campaignId,
        locationId,
        totalQty,
        totalAmount,
        paymentMode: paymentMode || 'UPI',
        paymentRef: paymentRef?.trim() || '',
        distributionSpot: distributionSpot || 'Street Sankirtan (Metro Station / Market)',
        remarks: remarks?.trim() || '',
        status: req.body.status || 'Pending Verification',
        items
      });
    }

    // Also create matching DistributionLog records linked to this batch
    const logDocs = items.map((it) => ({
      batchId: batch._id,
      batchName: batch.batchName,
      devoteeId,
      centerId,
      categoryId,
      templeId,
      campaignId,
      locationId,
      date: batchDate,
      bookType: it.bookType,
      bookCode: it.bookCode,
      qty: Number(it.qty) || 1,
      amountCollected: Number(it.amountCollected) || 0,
      distributionSpot: it.distributionSpot || distributionSpot || 'Street Sankirtan (Metro Station / Market)',
      remarks: it.remarks || remarks || '',
      buyerName: it.buyerName,
      buyerPhone: it.buyerPhone,
      buyerEmail: it.buyerEmail,
      buyerOccupation: it.buyerOccupation,
      nextFollowUpDate: it.nextFollowUpDate,
      paymentMode: paymentMode || batch.paymentMode || 'UPI',
      paymentRef: paymentRef?.trim() || batch.paymentRef || '',
      status: 'Pending Verification'
    }));

    await DistributionLog.insertMany(logDocs);

    return successResponse(
      res,
      isAppended
        ? `Added ${totalQty} book(s) to today's batch (${batch.batchName})! Total: ${batch.totalQty} books (₹${batch.totalAmount})`
        : `New Sankirtan daily batch created (${batch.batchName}) with ${totalQty} book(s)!`,
      { batch, isAppended },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const settleBatch = async (req, res, next) => {
  try {
    const { paymentMode, paymentRef, remarks } = req.body;
    const batch = await DistributionBatch.findById(req.params.id);
    if (!batch) {
      return errorResponse(res, 'Batch not found', 404);
    }

    if (paymentMode) batch.paymentMode = paymentMode;
    if (paymentRef !== undefined) batch.paymentRef = paymentRef.trim();
    if (remarks !== undefined) batch.remarks = remarks.trim();
    batch.status = 'Pending Verification';
    await batch.save();

    await DistributionLog.updateMany(
      { batchId: batch._id },
      { $set: { paymentMode: batch.paymentMode, paymentRef: batch.paymentRef } }
    );

    return successResponse(res, `Batch ${batch.batchName} settled & submitted for audit!`, { batch });
  } catch (error) {
    next(error);
  }
};

export const verifyBatch = async (req, res, next) => {
  try {
    const { status, verifiedBy } = req.body;
    const batch = await DistributionBatch.findById(req.params.id);

    if (!batch) {
      return errorResponse(res, 'Distribution batch not found', 404);
    }

    const prevStatus = batch.status;
    batch.status = status;
    batch.verifiedBy = verifiedBy || req.user?.spiritualName || req.user?.materialName || 'Center Incharge';
    batch.verifiedAt = new Date();
    await batch.save();

    // Update all linked logs
    await DistributionLog.updateMany(
      { batchId: batch._id },
      {
        $set: {
          status,
          verifiedBy: batch.verifiedBy,
          verifiedAt: batch.verifiedAt
        }
      }
    );

    const deltaQty = Number(batch.totalQty || 0);
    const deltaLaxmi = Number(batch.totalAmount || 0);

    // Rollup stats strictly when transition into 'Verified'
    if (prevStatus !== 'Verified' && status === 'Verified') {
      await rollupLogStats(batch, deltaQty, deltaLaxmi);
    }
    // Deduct stats if transitioned away from 'Verified'
    else if (prevStatus === 'Verified' && status !== 'Verified') {
      await rollupLogStats(batch, -deltaQty, -deltaLaxmi);
    }

    return successResponse(res, `Batch ${batch.batchName} marked as ${status}!`, { batch });
  } catch (error) {
    next(error);
  }
};

export const deleteBatch = async (req, res, next) => {
  try {
    const batch = await DistributionBatch.findById(req.params.id);
    if (!batch) {
      return errorResponse(res, 'Batch not found', 404);
    }

    if (batch.status === 'Verified') {
      await rollupLogStats(batch, -batch.totalQty, -batch.totalAmount);
    }

    await Promise.all([
      DistributionBatch.findByIdAndDelete(req.params.id),
      DistributionLog.deleteMany({ batchId: req.params.id })
    ]);

    return successResponse(res, 'Batch and associated logs deleted successfully', { deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
};
