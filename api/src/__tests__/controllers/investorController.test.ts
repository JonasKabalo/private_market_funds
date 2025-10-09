import request from 'supertest';
import { createTestApp } from '../testApp';
import { createTestInvestor, clearTestData } from '../setup';

// Create test app with proper route setup
const app = createTestApp();

describe('Investor Controller', () => {
  beforeEach(async () => {
    await clearTestData();
  });

  describe('POST /api/investors', () => {
    it('should create a new investor with valid data', async () => {
      const investorData = {
        name: 'John Smith',
        investor_type: 'Individual',
        email: `john.smith+${Date.now()}@example.com`
      };

      const response = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: investorData.name,
        investor_type: investorData.investor_type,
        email: investorData.email
      });
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.created_at).toBeDefined();
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/investors')
        .send({
          name: 'Incomplete Investor'
          // missing email and investor_type
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('required');
    });

    it('should return 400 for invalid email format', async () => {
      const investorData = {
        name: 'Invalid Email Investor',
        investor_type: 'Individual',
        email: 'invalid-email-format'
      };

      const response = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('valid email');
    });

    it('should return 400 for invalid investor type', async () => {
      const investorData = {
        name: 'Invalid Type Investor',
        investor_type: 'InvalidType',
        email: 'valid@example.com'
      };

      const response = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid investor_type. Must be one of');
    });

    it('should return 409 for duplicate email', async () => {
      const email = `duplicate+${Date.now()}@example.com`;
      
      // Create first investor
      await createTestInvestor({ email });

      // Try to create second investor with same email
      const investorData = {
        name: 'Second Investor',
        investor_type: 'Individual',
        email
      };

      const response = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });
  });

  describe('GET /api/investors', () => {
    it('should return an array when queried', async () => {
      await clearTestData();
      const response = await request(app)
        .get('/api/investors')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return all investors', async () => {
      // Create test investors
  await clearTestData();
  const i1 = await createTestInvestor({ name: 'Investor 1', email: `inv1+${Date.now()}@example.com` });
  const i2 = await createTestInvestor({ name: 'Investor 2', email: `inv2+${Date.now()}@example.com` });

      const response = await request(app)
        .get('/api/investors')
        .expect(200);

      expect(response.body.success).toBe(true);
      const names = response.body.data.map((i: any) => i.name);
      expect(names).toEqual(expect.arrayContaining(['Investor 1', 'Investor 2']));
      const ids = response.body.data.map((i: any) => i.id);
      expect(ids).toEqual(expect.arrayContaining([i1.id, i2.id]));
    });
  });

  describe('GET /api/investors/:id', () => {
    it('should return a specific investor by ID', async () => {
      const investor = await createTestInvestor({ name: 'Specific Investor' });

      const response = await request(app)
        .get(`/api/investors/${investor.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(investor.id);
      expect(response.body.data.name).toBe('Specific Investor');
    });

    it('should return 404 for non-existent investor', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .get(`/api/investors/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid UUID format', async () => {
      const response = await request(app)
        .get('/api/investors/invalid-uuid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid investor ID format');
    });
  });

  describe('PUT /api/investors/:id', () => {
    it('should update an existing investor', async () => {
      const investor = await createTestInvestor({ name: 'Original Investor' });

      const updateData = {
        name: 'Updated Investor',
        investor_type: 'Institution',
        email: investor.email
      };

      const response = await request(app)
        .put(`/api/investors/${investor.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Investor');
      expect(response.body.data.investor_type).toBe('Institution');
      expect(response.body.data.email).toBe(investor.email); // Should remain unchanged
    });

    it('should return 404 when updating non-existent investor', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .put(`/api/investors/${fakeId}`)
        .send({ name: 'New Name', investor_type: 'Individual', email: `noone+${Date.now()}@example.com` })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('DELETE /api/investors/:id', () => {
    it('should delete an existing investor', async () => {
      const investor = await createTestInvestor({ name: 'Investor to Delete' });

      const response = await request(app)
        .delete(`/api/investors/${investor.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(investor.id);

      // Verify investor is actually deleted
      await request(app)
        .get(`/api/investors/${investor.id}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent investor', async () => {
      const fakeId = '11111111-1111-4111-8111-111111111111';

      const response = await request(app)
        .delete(`/api/investors/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });
});