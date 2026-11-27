import { User } from '../models/User.js';
import { Book } from '../models/Book.js';
import { logger } from '../utils/logger.js';
import { ROLES } from '../utils/constants.js';

/**
 * Ensures initial Super Admin account exists without seeding dummy data.
 * Does NOT wipe or recreate any temples, categories, centers, devotees, or targets.
 */
export const ensureSuperAdmin = async () => {
  try {
    // Drop unique phone index if present in MongoDB to avoid collision
    try {
      await User.collection.dropIndex('phone_1');
    } catch (e) {}

    // 1. Ensure Master Book Catalog has standard BBT books if empty
    const bookCount = await Book.countDocuments();
    if (bookCount === 0) {
      const defaultBooks = [
        { code: 'BG-HI', title: 'Bhagavad Gita As It Is (Hindi)', language: 'Hindi', type: 'Maha-Big', mrp: 250, laxmiPrice: 250, points: 1.0, author: 'A.C. Bhaktivedanta Swami Prabhupada', status: 'Active', totalDistributed: 0 },
        { code: 'BG-EN', title: 'Bhagavad Gita As It Is (English)', language: 'English', type: 'Maha-Big', mrp: 250, laxmiPrice: 250, points: 1.0, author: 'A.C. Bhaktivedanta Swami Prabhupada', status: 'Active', totalDistributed: 0 },
        { code: 'KB-HI', title: 'Krishna: Supreme Personality of Godhead (Hindi)', language: 'Hindi', type: 'Big', mrp: 400, laxmiPrice: 400, points: 2.0, author: 'A.C. Bhaktivedanta Swami Prabhupada', status: 'Active', totalDistributed: 0 },
        { code: 'SM-BBD', title: 'Beyond Birth and Death', language: 'Multi-lingual', type: 'Small', mrp: 100, laxmiPrice: 100, points: 0.25, author: 'A.C. Bhaktivedanta Swami Prabhupada', status: 'Active', totalDistributed: 0 }
      ];
      await Book.insertMany(defaultBooks);
      logger.info(`Initialized ${defaultBooks.length} master BBT book titles.`);
    }

    // 2. Ensure Super Admin exists so the user can login
    const adminExists = await User.findOne({ role: ROLES.SUPER_ADMIN });
    if (!adminExists) {
      await User.create({
        username: 'admin',
        email: 'admin@gmail.com',
        password: 'admin@108',
        materialName: 'National Directorate Admin',
        spiritualName: 'HH Jayapataka Swami Maharaj (Secretariat)',
        phone: '+91 98100 10800',
        role: ROLES.SUPER_ADMIN,
        level: 0,
        isActive: true
      });
      logger.info('Created Super Admin account: admin / admin@108');
    }
  } catch (error) {
    logger.error('Error ensuring super admin account:', error.message);
  }
};

export const seedDatabase = ensureSuperAdmin;
