/**
 * JWT — optional bearer auth. Anonymous sessionId flow works with no JWT_SECRET set.
 */

export const jwtConfig = {
  secret: process.env.JWT_SECRET || '',
};

export const isJwtConfigured = () => Boolean(jwtConfig.secret);

export default jwtConfig;
