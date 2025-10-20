export function allocateManagementFees(
    totalFeeAmount: number,
    investments: Array<{
        investor_id: string;
        investor_name: string;
        amount: number;
    }>
): Array<{
    investor_id: string;
    investor_name: string;
    fee: number;
    percentage: number;
}> {
    // TODO: IMPLEMENT THIS FUNCTION
    return [];
}

