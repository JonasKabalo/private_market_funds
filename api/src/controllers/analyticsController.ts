import { Request, Response } from 'express';
import pool from '../database/connection';
import { allocateManagementFees } from '../utils/feeAllocation';

export class AnalyticsController {
    static async getFundAnalytics(req: Request, res: Response): Promise<void> {
        try {
            const { fund_id } = req.params;

            const fundResult = await pool.query('SELECT * FROM funds WHERE id = $1', [fund_id]);

            if (fundResult.rows.length === 0) {
                res.status(404).json({
                    success: false,
                    error: 'Fund not found'
                });
                return;
            }

            const fund = fundResult.rows[0];

            const investmentsResult = await pool.query(
                'SELECT * FROM investments WHERE fund_id = $1',
                [fund_id]
            );

            const investments = investmentsResult.rows;

            const investorsData = [];
            for (const investment of investments) {
                const investorResult = await pool.query(
                    'SELECT * FROM investors WHERE id = $1',
                    [investment.investor_id]
                );
                const investor = investorResult.rows[0];
                investorsData.push({
                    investor_id: investor.id,
                    investor_name: investor.name,
                    investor_type: investor.investor_type,
                    amount: parseFloat(investment.amount_usd)
                });
            }

            let totalRaised = 0;
            for (let i = 0; i < investorsData.length; i++) {
                totalRaised = totalRaised + investorsData[i].amount;
            }

            const utilizationPct = (totalRaised / parseFloat(fund.target_size_usd)) * 100;
            const investorCount = investorsData.length;
            const avgInvestment = totalRaised / investorsData.length;

            const byTypeMap: any = {};
            investorsData.forEach(inv => {
                const type = inv.investor_type;
                if (!byTypeMap[type]) {
                    byTypeMap[type] = {
                        count: 0,
                        total: 0
                    };
                }
                byTypeMap[type].count++;
                byTypeMap[type].total += inv.amount;
            });

            const byInvestorType: any = {};
            for (const type in byTypeMap) {
                const typeData = byTypeMap[type];
                const pct = (typeData.total / totalRaised) * 100;
                byInvestorType[type] = {
                    count: typeData.count,
                    total: typeData.total,
                    percentage: Math.round(pct * 100) / 100
                };
            }

            const managementFeeRate = 0.02;
            const totalManagementFee = totalRaised * managementFeeRate;

            const feeAllocationInput = investorsData.map(inv => ({
                investor_id: inv.investor_id,
                investor_name: inv.investor_name,
                amount: inv.amount
            }));

            const feeAllocations = allocateManagementFees(totalManagementFee, feeAllocationInput);

            const analytics = {
                fund_id: fund.id,
                total_raised: totalRaised,
                target_size: parseFloat(fund.target_size_usd),
                utilization_pct: Math.round(utilizationPct * 100) / 100,
                investor_count: investorCount,
                average_investment: Math.round(avgInvestment * 100) / 100,
                by_investor_type: byInvestorType,
                fee_allocations: feeAllocations
            };

            res.status(200).json({
                success: true,
                data: analytics,
                message: 'Analytics retrieved successfully'
            });

        } catch (error) {
            console.error('Error fetching analytics:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch analytics'
            });
        }
    }
}

