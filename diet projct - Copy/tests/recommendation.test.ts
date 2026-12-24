import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  validateAssessmentInput,
  getRecommendedProducts,
} from '../src/lib/services/recommendationService';

test('calculateBmi computes BMI and clinical categories accurately', () => {
  const normal = calculateBmi(70, 175);
  assert.equal(normal.bmi, 22.9);
  assert.equal(normal.category, 'Normal Weight');

  const underweight = calculateBmi(45, 175);
  assert.equal(underweight.category, 'Underweight');
});

test('validateAssessmentInput rejects invalid body ranges and missing consent', () => {
  const invalid = validateAssessmentInput({
    currentWeightKg: 20,
    targetWeightKg: 300,
    heightCm: 90,
    age: 12,
    consentGiven: false,
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.currentWeightKg);
  assert.ok(invalid.errors.targetWeightKg);
  assert.ok(invalid.errors.heightCm);
  assert.ok(invalid.errors.age);
  assert.ok(invalid.errors.fitnessGoal);
  assert.ok(invalid.errors.consentGiven);
});

test('validateAssessmentInput emits safety guidance flags for aggressive shifts', () => {
  const result = validateAssessmentInput({
    currentWeightKg: 100,
    targetWeightKg: 60, // 40% shift > 25% threshold
    heightCm: 175,
    age: 30,
    fitnessGoal: 'weight_loss',
    foodPreference: 'veg',
    activityLevel: 'moderate',
    consentGiven: true,
  });

  assert.equal(result.isValid, true);
  assert.ok(
    result.guidanceFlags.some((msg) => msg.includes('25%')),
    'Expected rapid weight-shift safety advisory'
  );
});

test('getRecommendedProducts matches goal and dietary preferences strictly', () => {
  const vegWeightLoss = getRecommendedProducts({
    currentWeightKg: 82,
    targetWeightKg: 72,
    heightCm: 172,
    age: 28,
    fitnessGoal: 'weight_loss',
    foodPreference: 'veg',
    activityLevel: 'moderate',
    consentGiven: true,
  });

  assert.ok(vegWeightLoss.length > 0);
  for (const match of vegWeightLoss) {
    assert.ok(
      match.product.foodPreference === 'veg' || match.product.foodPreference === 'both',
      `Unexpected non-veg plan returned: ${match.product.title}`
    );
    assert.ok(match.matchReasons.length > 0);
  }
});

test('getRecommendedProducts returns empty list when no catalog product covers extreme out-of-range inputs', () => {
  const outOfRange = getRecommendedProducts({
    currentWeightKg: 215,
    targetWeightKg: 210,
    heightCm: 225,
    age: 92,
    fitnessGoal: 'weight_loss',
    foodPreference: 'veg',
    activityLevel: 'low',
    consentGiven: true,
  });

  assert.equal(outOfRange.length, 0);
});
