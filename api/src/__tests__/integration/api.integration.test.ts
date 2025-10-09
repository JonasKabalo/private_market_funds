import request from 'supertest';
import { createTestApp } from '../testApp';
import { clearTestData } from '../setup';

// Create test app with proper route setup
const app = createTestApp();

describe('API Integration Tests', () => {
  beforeEach(async () => {
    await clearTestData();
  });

  describe('Health Check', () => {
    it('should return OK status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
    });
  });

  describe('Complete Investment Flow', () => {
    it('should create fund, investor, and investment in sequence', async () => {
      // 1. Create a fund
      const fundData = {
        name: 'Integration Test Fund',
        vintage_year: 2024,
        target_size_usd: 100000000,
        status: 'Fundraising'
      };

      const fundResponse = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(201);

      expect(fundResponse.body.success).toBe(true);
      const fundId = fundResponse.body.data.id;

      // 2. Create an investor
      const investorData = {
        name: 'Integration Test Investor',
        investor_type: 'Institution',
        email: `integration+${Date.now()}@test.com`
      };

      const investorResponse = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(201);

      expect(investorResponse.body.success).toBe(true);
      const investorId = investorResponse.body.data.id;

      // 3. Create an investment
      const investmentData = {
        investor_id: investorId,
        amount_usd: 5000000,
        investment_date: '2024-10-09'
      };

      const investmentResponse = await request(app)
        .post(`/api/funds/${fundId}/investments`)
        .send(investmentData)
        .expect(201);

      expect(investmentResponse.body.success).toBe(true);
      expect(investmentResponse.body.data.fund_id).toBe(fundId);
      expect(investmentResponse.body.data.investor_id).toBe(investorId);

      // 4. Verify investment appears in fund's investment list
      const fundInvestmentsResponse = await request(app)
        .get(`/api/funds/${fundId}/investments`)
        .expect(200);

  expect(fundInvestmentsResponse.body.success).toBe(true);
  const idsInFund = fundInvestmentsResponse.body.data.map((i: any) => i.id);
  expect(idsInFund).toEqual(expect.arrayContaining([investmentResponse.body.data.id]));

      // 5. Verify investment appears in all investments list
      const allInvestmentsResponse = await request(app)
        .get('/api/investments')
        .expect(200);

  expect(allInvestmentsResponse.body.success).toBe(true);
  const allIds = allInvestmentsResponse.body.data.map((i: any) => i.id);
  expect(allIds).toEqual(expect.arrayContaining([investmentResponse.body.data.id]));
    });

    it('should handle cascade deletes properly', async () => {
      // Create fund, investor, and investment
      const fundData = {
        name: 'Delete Test Fund',
        vintage_year: 2024,
        target_size_usd: 50000000,
        status: 'Fundraising'
      };

      const fundResponse = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(201);

      const fundId = fundResponse.body.data.id;

      const investorData = {
        name: 'Delete Test Investor',
        investor_type: 'Individual',
        email: `delete+${Date.now()}@test.com`
      };

      const investorResponse = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(201);

      const investorId = investorResponse.body.data.id;

      const investmentData = {
        investor_id: investorId,
        amount_usd: 1000000,
        investment_date: '2024-10-09'
      };

      const investmentResponse = await request(app)
        .post(`/api/funds/${fundId}/investments`)
        .send(investmentData)
        .expect(201);

      // Delete the fund (should cascade delete investments)
      await request(app)
        .delete(`/api/funds/${fundId}`)
        .expect(200);

      // Verify investment is also deleted due to cascade (no longer present)
      const allInvestmentsResponse = await request(app)
        .get('/api/investments')
        .expect(200);

      const remainingIds = allInvestmentsResponse.body.data.map((i: any) => i.id);
      expect(remainingIds).not.toContain(investmentResponse.body.data.id);

      // Investor should still exist
      await request(app)
        .get(`/api/investors/${investorId}`)
        .expect(200);
    });
  });

  describe('Error Handling', () => {
    it('should return consistent error format across endpoints', async () => {
      // Test invalid fund ID format
      const fundResponse = await request(app)
        .get('/api/funds/invalid-id')
        .expect(400);

      expect(fundResponse.body.success).toBe(false);
      expect(fundResponse.body.error).toBeDefined();

      // Test invalid investor ID format
      const investorResponse = await request(app)
        .get('/api/investors/invalid-id')
        .expect(400);

      expect(investorResponse.body.success).toBe(false);
      expect(investorResponse.body.error).toBeDefined();

      // Test invalid investment ID format
      const investmentResponse = await request(app)
        .get('/api/investments/invalid-id')
        .expect(400);

      expect(investmentResponse.body.success).toBe(false);
      expect(investmentResponse.body.error).toBeDefined();
    });

    it('should handle missing required fields consistently', async () => {
      // Test fund creation with missing fields
      const fundResponse = await request(app)
        .post('/api/funds')
        .send({ name: 'Incomplete Fund' })
        .expect(400);

      expect(fundResponse.body.success).toBe(false);

      // Test investor creation with missing fields
      const investorResponse = await request(app)
        .post('/api/investors')
        .send({ name: 'Incomplete Investor' })
        .expect(400);

      expect(investorResponse.body.success).toBe(false);
    });
  });

  describe('Data Validation', () => {
    it('should enforce business rules across entities', async () => {
      // Create valid fund and investor first
      const fundResponse = await request(app)
        .post('/api/funds')
        .send({
          name: 'Validation Test Fund',
          vintage_year: 2024,
          target_size_usd: 100000000,
          status: 'Fundraising'
        })
        .expect(201);

      const investorResponse = await request(app)
        .post('/api/investors')
        .send({
          name: 'Validation Test Investor',
          investor_type: 'Individual',
          email: `validation+${Date.now()}@test.com`
        })
        .expect(201);

      // Test invalid investment amount
      await request(app)
        .post(`/api/funds/${fundResponse.body.data.id}/investments`)
        .send({
          investor_id: investorResponse.body.data.id,
          amount_usd: 0, // Invalid amount
          investment_date: '2024-10-09'
        })
        .expect(400);

      // Test invalid date format
      await request(app)
        .post(`/api/funds/${fundResponse.body.data.id}/investments`)
        .send({
          investor_id: investorResponse.body.data.id,
          amount_usd: 1000000,
          investment_date: 'invalid-date' // Invalid date
        })
        .expect(400);
    });
  });
});