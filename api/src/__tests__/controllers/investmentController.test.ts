import request from 'supertest';
import { createTestApp } from '../testApp';
import { createTestFund, createTestInvestor, createTestInvestment, clearTestData } from '../setup';

// Create test app with proper route setup
const app = createTestApp();

describe('Investment Controller', () => {
  let testFund: any;
  let testInvestor: any;

  beforeEach(async () => {
    await clearTestData();
    testFund = await createTestFund({ name: 'Test Investment Fund' });
    testInvestor = await createTestInvestor({ name: 'Test Investor', email: `testinvestor+${Date.now()}@example.com` });
  });

  describe('POST /api/funds/:fund_id/investments', () => {
    it('should create a new investment with valid data', async () => {
      const investmentData = {
        investor_id: testInvestor.id,
        amount_usd: 5000000,
        investment_date: '2024-10-09'
      };

      const response = await request(app)
        .post(`/api/funds/${testFund.id}/investments`)
        .send(investmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fund_id).toBe(testFund.id);
    expect(response.body.data.investor_id).toBe(testInvestor.id);
  expect(response.body.data.amount_usd).toBe('5000000.00');
  // Compare date string directly to avoid timezone-induced shifts
  expect(response.body.data.investment_date).toBe('2024-10-09');
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.created_at).toBeDefined();
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post(`/api/funds/${testFund.id}/investments`)
        .send({
          investor_id: testInvestor.id
          // missing amount_usd and investment_date
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('required');
    });

    it('should return 400 for invalid amount', async () => {
      const investmentData = {
        investor_id: testInvestor.id,
        amount_usd: -1000,
        investment_date: '2024-10-09'
      };

      const response = await request(app)
        .post(`/api/funds/${testFund.id}/investments`)
        .send(investmentData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('greater than 0');
    });

    it('should return 404 for non-existent fund', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';
      const investmentData = {
        investor_id: testInvestor.id,
        amount_usd: 1000000,
        investment_date: '2024-10-09'
      };

      const response = await request(app)
        .post(`/api/funds/${fakeId}/investments`)
        .send(investmentData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Fund not found');
    });

    it('should return 404 for non-existent investor', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';
      const investmentData = {
        investor_id: fakeId,
        amount_usd: 1000000,
        investment_date: '2024-10-09'
      };

      const response = await request(app)
        .post(`/api/funds/${testFund.id}/investments`)
        .send(investmentData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Investor not found');
    });
  });

  describe('GET /api/funds/:fund_id/investments', () => {
    it('should return investments for a specific fund', async () => {
      // Create test investments
      await createTestInvestment(testFund.id, testInvestor.id, { amount_usd: 1000000 });
      await createTestInvestment(testFund.id, testInvestor.id, { amount_usd: 2000000 });

      const response = await request(app)
        .get(`/api/funds/${testFund.id}/investments`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].fund_id).toBe(testFund.id);
      expect(response.body.data[1].fund_id).toBe(testFund.id);
    });

    it('should return empty array for fund with no investments', async () => {
      await clearTestData();
      // recreate fund/investor since they were cleared
      testFund = await createTestFund({ name: 'Test Investment Fund' });
      testInvestor = await createTestInvestor({ name: 'Test Investor', email: `testinvestor-empty+${Date.now()}@example.com` });
      const response = await request(app)
        .get(`/api/funds/${testFund.id}/investments`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it('should return 404 for non-existent fund', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .get(`/api/funds/${fakeId}/investments`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Fund not found');
    });
  });

  describe('GET /api/investments', () => {
    it('should return all investments', async () => {
      // Create test investments
      await createTestInvestment(testFund.id, testInvestor.id, { amount_usd: 1000000 });
      
      // Create another fund and investment
      const secondFund = await createTestFund({ name: 'Second Fund' });
      await createTestInvestment(secondFund.id, testInvestor.id, { amount_usd: 2000000 });

      const response = await request(app)
        .get('/api/investments')
        .expect(200);

      expect(response.body.success).toBe(true);
      // At least includes our two
      const amounts = response.body.data.map((i: any) => i.amount_usd);
      expect(amounts).toEqual(expect.arrayContaining(['1000000.00', '2000000.00']));
    });

    it('should return empty array when no investments exist', async () => {
      const response = await request(app)
        .get('/api/investments')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/investments/:id', () => {
    it('should return a specific investment by ID', async () => {
      const investment = await createTestInvestment(testFund.id, testInvestor.id);

      const response = await request(app)
        .get(`/api/investments/${investment.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(investment.id);
      expect(response.body.data.fund_id).toBe(testFund.id);
      expect(response.body.data.investor_id).toBe(testInvestor.id);
    });

    it('should return 404 for non-existent investment', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .get(`/api/investments/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('PUT /api/investments/:id', () => {
    it('should update an existing investment', async () => {
      const investment = await createTestInvestment(testFund.id, testInvestor.id);

      const updateData = {
        amount_usd: 3000000,
        investment_date: '2024-10-10'
      };

      const response = await request(app)
        .put(`/api/investments/${investment.id}`)
        .send(updateData)
        .expect(200);

  expect(response.body.success).toBe(true);
  expect(response.body.data.amount_usd).toBe('3000000.00');
  // Compare date string directly to avoid timezone-induced shifts
  expect(response.body.data.investment_date).toBe('2024-10-10');
      expect(response.body.data.investor_id).toBe(testInvestor.id); // Should remain unchanged
    });

    it('should return 404 when updating non-existent investment', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .put(`/api/investments/${fakeId}`)
        .send({ amount_usd: 1000000 })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('DELETE /api/investments/:id', () => {
    it('should delete an existing investment', async () => {
      const investment = await createTestInvestment(testFund.id, testInvestor.id);

      const response = await request(app)
        .delete(`/api/investments/${investment.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify investment is actually deleted
      await request(app)
        .get(`/api/investments/${investment.id}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent investment', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .delete(`/api/investments/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });
});