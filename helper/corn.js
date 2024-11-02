import cron from 'node-cron';
import Users from '../models/userModel.js';  // Adjust the path to your User model

// Reset connection requests count every Monday at 1 a.m.
cron.schedule('0 1 * * 1', async () => {
  try {
    await Users.updateMany({}, { 'weeklyConnectionRequests.count': 0, 'weeklyConnectionRequests.resetDate': Date.now() });
    console.log("Weekly connection requests count reset.");
  } catch (err) {
    console.error("Error resetting weekly connection requests: ", err);
  }
});
