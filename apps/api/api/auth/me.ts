import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { User } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method !== 'GET') throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');

  const user = await User.findById(req.userId).lean();
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');

  sendData(res, {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt.toISOString(),
  });
});
