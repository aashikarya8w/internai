import { Request, Response } from "express";
import { Student } from "../models/Student";
import { Company } from "../models/Company";
import { Internship } from "../models/Internship";
import { Allocation } from "../models/Allocation";
import { Rule } from "../models/Rule";

/**
 * GET /api/public/stats
 * Returns real-time aggregate platform counts from MongoDB for the public landing page.
 */
export const getPublicStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalStudents,
      totalCompanies,
      totalInternships,
      seatAgg,
      allocationAgg,
      activeRulesCount,
      totalRulesCount,
    ] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      Internship.countDocuments({ status: { $in: ["Approved", "Active"] } }),
      Internship.aggregate([
        { $match: { status: { $in: ["Approved", "Active"] } } },
        { $group: { _id: null, totalSeats: { $sum: "$totalSeats" } } },
      ]),
      Allocation.aggregate([
        {
          $group: {
            _id: null,
            totalAllocations: { $sum: 1 },
            approvedAllocations: {
              $sum: { $cond: [{ $in: ["$status", ["Approved", "Recommended"]] }, 1, 0] },
            },
            avgMatchScore: { $avg: "$matchScore" },
          },
        },
      ]),
      Rule.countDocuments({ isActive: true }),
      Rule.countDocuments(),
    ]);

    const totalSeats = seatAgg[0]?.totalSeats ?? 0;
    const totalAllocations = allocationAgg[0]?.totalAllocations ?? 0;
    const approvedAllocations = allocationAgg[0]?.approvedAllocations ?? 0;
    const rawAvgScore = allocationAgg[0]?.avgMatchScore ?? 0;
    const avgMatchScore = totalAllocations > 0 ? Math.round(rawAvgScore * 10) / 10 : 0;

    // Fairness score reflects active policy rule coverage (100% when all configured rules are active)
    const fairnessScore =
      totalRulesCount > 0 ? Math.round((activeRulesCount / totalRulesCount) * 100) : 100;

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalCompanies,
        totalInternships,
        totalSeats,
        totalAllocations,
        approvedAllocations,
        avgMatchScore,
        fairnessScore,
      },
    });
  } catch (error) {
    console.error("[getPublicStats] Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch live platform statistics",
    });
  }
};
