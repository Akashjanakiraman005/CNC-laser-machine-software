import Job from "../models/Job.js";

export const getAnalyticsSummary = async () => {
  const statusKeys = ["queued", "running", "paused", "completed", "failed", "simulated"];

  const totalJobs = await Job.countDocuments();
  const completedJobs = await Job.countDocuments({ status: "completed" });
  const runningJobs = await Job.countDocuments({ status: "running" });
  const failedJobs = await Job.countDocuments({ status: "failed" });
  const queuedJobs = await Job.countDocuments({ status: "queued" });
  const pausedJobs = await Job.countDocuments({ status: "paused" });

  const rawStatusBreakdown = await Job.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } }
  ]);

  const statusMap = statusKeys.reduce((acc, key) => {
    acc[key] = 0;
    return acc;
  }, {});

  rawStatusBreakdown.forEach((item) => {
    statusMap[item.status] = item.count;
  });

  const statusBreakdown = statusKeys.map((status) => ({
    status,
    count: statusMap[status]
  }));

  const materialUsage = await Job.aggregate([
    { $group: { _id: "$material", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, material: "$_id", count: 1 } }
  ]);

  const avgProgressResult = await Job.aggregate([
    { $group: { _id: null, avg: { $avg: "$progress" } } },
    { $project: { _id: 0, avg: { $round: ["$avg", 2] } } }
  ]);

  const jobsToday = await Job.countDocuments({
    createdAt: {
      $gte: new Date(new Date().setHours(0, 0, 0, 0))
    }
  });

  const recentJobs = await Job.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .select("fileName status material progress createdAt");

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const rawDailyJobs = await Job.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } }
  ]);

  const dailyMap = {};
  rawDailyJobs.forEach((item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, "0")}-${String(item._id.day).padStart(2, "0")}`;
    dailyMap[key] = item.count;
  });

  const dailyJobs = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    dailyJobs.push({ date: key, count: dailyMap[key] || 0 });
  }

  return {
    totalJobs,
    completedJobs,
    runningJobs,
    queuedJobs,
    pausedJobs,
    failedJobs,
    jobsToday,
    averageProgress: avgProgressResult[0]?.avg || 0,
    completionRate: totalJobs ? Number(((completedJobs / totalJobs) * 100).toFixed(2)) : 0,
    statusBreakdown,
    materialUsage,
    dailyJobs,
    recentJobs
  };
};
