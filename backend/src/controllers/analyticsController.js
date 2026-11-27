import { Temple } from '../models/Temple.js';
import { Center } from '../models/Center.js';
import { Devotee } from '../models/Devotee.js';
import { Location } from '../models/Location.js';
import { Campaign } from '../models/Campaign.js';
import { DistributionLog } from '../models/DistributionLog.js';
import { successResponse } from '../utils/apiResponse.js';

export const getNationalAnalytics = async (req, res, next) => {
  try {
    const [templesCount, centersCount, devoteesCount, locations, activeCampaign, logsAgg] = await Promise.all([
      Temple.countDocuments({ status: 'Active' }),
      Center.countDocuments({ status: 'Active' }),
      Devotee.countDocuments({ status: 'Active' }),
      Location.find({ status: 'Active' }),
      Campaign.findOne({ status: 'Active' }),
      DistributionLog.aggregate([
        { $match: { status: 'Verified' } },
        { $group: { _id: null, totalQty: { $sum: '$qty' }, totalAmount: { $sum: '$amountCollected' } } }
      ])
    ]);

    const totalTargetQty = activeCampaign?.targetTotalQty || locations.reduce((acc, l) => acc + (l.targetQty || 0), 0);
    const totalAchievedQty = logsAgg[0]?.totalQty || activeCampaign?.achievedQty || locations.reduce((acc, l) => acc + (l.achievedQty || 0), 0);
    const totalLaxmi = logsAgg[0]?.totalAmount || 0;

    return successResponse(res, 'National analytics summary generated', {
      summary: {
        activeTemples: templesCount,
        activeCenters: centersCount,
        activeDevotees: devoteesCount,
        totalTargetQty,
        totalAchievedQty,
        totalLaxmi,
        achievementPercent: totalTargetQty > 0 ? ((totalAchievedQty / totalTargetQty) * 100).toFixed(1) : 0
      }
    });
  } catch (error) {
    next(error);
  }
};
