import request from 'supertest';
import { createTestApp } from '../testApp';
import { createTestFund, clearTestData } from '../setup';

// Create test app with proper route setup
const app = createTestApp();

describe('Fund Controller', () => {
  beforeEach(async () => {
    await clearTestData();
  });

  describe('POST /api/funds', () => {
    it('should create a new fund with valid data', async () => {
      const fundData = {
        name: 'Tech Growth Fund',
        vintage_year: 2024,
        target_size_usd: 250000000,
        status: 'Fundraising'
      };

      const response = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: fundData.name,
        vintage_year: fundData.vintage_year,
        target_size_usd: '250000000.00', // Database returns as string
        status: fundData.status
      });
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.created_at).toBeDefined();
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/funds')
        .send({
          name: 'Incomplete Fund'
          // missing other required fields
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('required');
    });

    it('should return 400 for invalid vintage year', async () => {
      const fundData = {
        name: 'Invalid Year Fund',
        vintage_year: 1800, // Too old (before 1900)
        target_size_usd: 100000000,
        status: 'Fundraising'
      };

      const response = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('vintage year');
    });

    it('should return 400 for negative target size', async () => {
      const fundData = {
        name: 'Invalid Fund',
        vintage_year: 2024,
        target_size_usd: -1000000,
        status: 'Fundraising'
      };

      const response = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('positive');
    });

    it('should return 400 for invalid status', async () => {
      const fundData = {
        name: 'Invalid Status Fund',
        vintage_year: 2024,
        target_size_usd: 100000000,
        status: 'Invalid Status'
      };

      const response = await request(app)
        .post('/api/funds')
        .send(fundData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Status must be');
    });
  });

  describe('GET /api/funds', () => {
    it('should return an array when queried', async () => {
      await clearTestData();
      const response = await request(app)
        .get('/api/funds')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return all funds', async () => {
      // Create test funds
      await clearTestData();
  const f1 = await createTestFund({ name: 'Fund 1' });
  const f2 = await createTestFund({ name: 'Fund 2' });

      const response = await request(app)
        .get('/api/funds')
        .expect(200);

      expect(response.body.success).toBe(true);
      const names = response.body.data.map((f: any) => f.name);
      expect(names).toEqual(expect.arrayContaining(['Fund 1', 'Fund 2']));
      const ids = response.body.data.map((f: any) => f.id);
      expect(ids).toEqual(expect.arrayContaining([f1.id, f2.id]));
    });
  });

  describe('GET /api/funds/:id', () => {
    it('should return a specific fund by ID', async () => {
      const fund = await createTestFund({ name: 'Specific Fund' });

      const response = await request(app)
        .get(`/api/funds/${fund.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(fund.id);
      expect(response.body.data.name).toBe('Specific Fund');
    });

    it('should return 404 for non-existent fund', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';

      const response = await request(app)
        .get(`/api/funds/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid UUID format', async () => {
      const response = await request(app)
        .get('/api/funds/invalid-uuid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid fund ID format');
    });
  });

  describe('PUT /api/funds/:id', () => {
    it('should update an existing fund', async () => {
      const fund = await createTestFund({ name: 'Original Fund' });

      const updateData = {
        name: 'Updated Fund',
        target_size_usd: 300000000
      };

      const response = await request(app)
        .put(`/api/funds/${fund.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Fund');
      expect(response.body.data.target_size_usd).toBe('300000000.00');
      expect(response.body.data.vintage_year).toBe(fund.vintage_year); // Should remain unchanged
    });

    it('should return 404 when updating non-existent fund', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';

      const response = await request(app)
        .put(`/api/funds/${fakeId}`)
        .send({ name: 'New Name' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid update data', async () => {
      const fund = await createTestFund();

      const response = await request(app)
        .put(`/api/funds/${fund.id}`)
        .send({ target_size_usd: -1000000 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('greater than 0');
    });
  });

  describe('DELETE /api/funds/:id', () => {
    it('should delete an existing fund', async () => {
      const fund = await createTestFund({ name: 'Fund to Delete' });

      const response = await request(app)
        .delete(`/api/funds/${fund.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(fund.id);
      expect(response.body.data.name).toBe('Fund to Delete');

      // Verify fund is actually deleted
      await request(app)
        .get(`/api/funds/${fund.id}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent fund', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';

      const response = await request(app)
        .delete(`/api/funds/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });
});