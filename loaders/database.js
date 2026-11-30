/**
 * Database Loader.
 */

import { sequelize } from '../config/db.js';
import '../app/models/index.js';

export default async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Database connection established.');
  } catch (err) {
    console.error('✗ Database connection failed:', err.message);
    if (process.env.NODE_ENV === 'production') {
      throw err;
    }
    console.warn('⚠️ Server running without database connection (MySQL not active).');
  }
};
