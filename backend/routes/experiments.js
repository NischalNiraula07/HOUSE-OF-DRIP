const express = require('express');
const router = express.Router();
const Experiment = require('../models/Experiment');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Statistical analysis helper functions
class StatisticalAnalysis {
  // Chi-square test for conversion rates
  static chiSquareTest(control, variant) {
    const controlConv = control.conversions;
    const controlNonConv = control.participants - control.conversions;
    const variantConv = variant.conversions;
    const variantNonConv = variant.participants - variant.conversions;

    const total = controlConv + controlNonConv + variantConv + variantNonConv;
    const expectedControl = (control.participants * (controlConv + variantConv)) / total;
    const expectedVariant = (variant.participants * (controlConv + variantConv)) / total;

    const chiSquare =
      Math.pow(controlConv - expectedControl, 2) / expectedControl +
      Math.pow(controlNonConv - (control.participants - expectedControl), 2) / (control.participants - expectedControl) +
      Math.pow(variantConv - expectedVariant, 2) / expectedVariant +
      Math.pow(variantNonConv - (variant.participants - expectedVariant), 2) / (variant.participants - expectedVariant);

    // Approximate p-value using chi-square distribution (df=1)
    const pValue = 1 - this.chiSquareCDF(chiSquare, 1);
    return { chiSquare, pValue };
  }

  // Approximation of chi-square CDF
  static chiSquareCDF(x, df) {
    if (df === 1) {
      return 2 * this.normalCDF(Math.sqrt(x)) - 1;
    }
    // Simplified approximation for other df values
    return Math.min(1, Math.max(0, 1 - Math.exp(-x / 2)));
  }

  // Standard normal CDF
  static normalCDF(z) {
    return (1 + Math.erf(z / Math.sqrt(2))) / 2;
  }

  // Error function approximation
  static erf(x) {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-x * x);

    return sign * y;
  }

  // Calculate statistical significance and winner
  static analyzeResults(experiment) {
    if (!experiment.results || !experiment.results.variants || experiment.results.variants.length < 2) {
      return { winner: null, statisticalSignificance: false };
    }

    const variants = experiment.results.variants;
    const controlVariant = variants[0];
    const testVariant = variants[1];

    // Calculate conversion rates
    controlVariant.conversionRate = controlVariant.participants > 0 ? controlVariant.conversions / controlVariant.participants : 0;
    testVariant.conversionRate = testVariant.participants > 0 ? testVariant.conversions / testVariant.participants : 0;

    // Perform chi-square test
    const { pValue } = this.chiSquareTest(controlVariant, testVariant);

    // Determine significance based on confidence level
    const alpha = 1 - experiment.confidenceLevel;
    const isSignificant = pValue < alpha;

    // Determine winner based on primary metric
    const winner = testVariant.conversions > controlVariant.conversions ? testVariant : controlVariant;

    return {
      winner: isSignificant ? { variantId: winner._id || winner.variantId, confidence: experiment.confidenceLevel, pValue } : null,
      statisticalSignificance: isSignificant,
      pValue
    };
  }
}

// Create new experiment
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, description, testType, variants, startDate, endDate, primaryMetric, hypothesis, tags } = req.body;

    // Validate variants
    if (!variants || variants.length < 2) {
      return res.status(400).json({ error: 'At least 2 variants required' });
    }

    // Validate traffic allocation
    const totalAllocation = variants.reduce((sum, v) => sum + (v.trafficAllocation || 0), 0);
    if (Math.abs(totalAllocation - 100) > 0.01) {
      return res.status(400).json({ error: 'Traffic allocation must sum to 100%' });
    }

    const experiment = new Experiment({
      name,
      description,
      testType,
      variants,
      startDate,
      endDate,
      primaryMetric,
      hypothesis,
      tags,
      createdBy: req.user.id
    });

    await experiment.save();
    await experiment.populate('createdBy', 'name email');

    res.status(201).json({ message: 'Experiment created successfully', experiment });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all experiments
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status, testType, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (status) query.status = status;
    if (testType) query.testType = testType;

    const experiments = await Experiment.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Experiment.countDocuments(query);

    res.json({
      experiments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single experiment
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const experiment = await Experiment.findById(req.params.id).populate('createdBy', 'name email');

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    res.json(experiment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update experiment status
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['draft', 'running', 'paused', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const experiment = await Experiment.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate(
      'createdBy',
      'name email'
    );

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    res.json({ message: 'Experiment status updated', experiment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track variant interaction (user sees variant)
router.post('/:id/track-view', async (req, res) => {
  try {
    const { variantIndex, userId } = req.body;

    if (variantIndex === undefined || variantIndex < 0) {
      return res.status(400).json({ error: 'Valid variant index required' });
    }

    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    if (experiment.status !== 'running') {
      return res.status(400).json({ error: 'Experiment is not running' });
    }

    // Ensure results array has enough variants
    if (!experiment.results.variants[variantIndex]) {
      experiment.results.variants[variantIndex] = {
        variantId: experiment.variants[variantIndex]._id,
        variantName: experiment.variants[variantIndex].name,
        participants: 0,
        conversions: 0
      };
    }

    // Increment participant count
    experiment.results.variants[variantIndex].participants += 1;
    experiment.results.totalParticipants += 1;

    await experiment.save();

    res.json({ message: 'View tracked', variantIndex });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track conversion (user completes action)
router.post('/:id/track-conversion', async (req, res) => {
  try {
    const { variantIndex, value = 0 } = req.body;

    if (variantIndex === undefined || variantIndex < 0) {
      return res.status(400).json({ error: 'Valid variant index required' });
    }

    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    // Ensure results array has enough variants
    if (!experiment.results.variants[variantIndex]) {
      experiment.results.variants[variantIndex] = {
        variantId: experiment.variants[variantIndex]._id,
        variantName: experiment.variants[variantIndex].name,
        participants: 0,
        conversions: 0
      };
    }

    // Record conversion
    experiment.results.variants[variantIndex].conversions += 1;
    experiment.results.variants[variantIndex].revenue = (experiment.results.variants[variantIndex].revenue || 0) + value;

    await experiment.save();

    res.json({ message: 'Conversion tracked' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Analyze experiment results and determine statistical significance
router.post('/:id/analyze', verifyToken, async (req, res) => {
  try {
    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    // Perform statistical analysis
    const analysis = StatisticalAnalysis.analyzeResults(experiment);

    // Update experiment with analysis results
    experiment.results.winner = analysis.winner;
    experiment.results.statisticalSignificance = analysis.statisticalSignificance;
    experiment.results.analysisDate = new Date();

    await experiment.save();

    res.json({
      message: 'Analysis complete',
      analysis,
      experiment
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Assign user to variant (deterministic based on userId)
router.post('/:id/assign-variant', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId required' });
    }

    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    if (experiment.status !== 'running') {
      return res.status(400).json({ error: 'Experiment is not running' });
    }

    // Deterministic assignment using hash of userId
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    let cumulativeAllocation = 0;
    const randomValue = (hash % 100) + 1;

    let assignedVariantIndex = 0;
    for (let i = 0; i < experiment.variants.length; i++) {
      cumulativeAllocation += experiment.variants[i].trafficAllocation;
      if (randomValue <= cumulativeAllocation) {
        assignedVariantIndex = i;
        break;
      }
    }

    res.json({
      variantIndex: assignedVariantIndex,
      variant: experiment.variants[assignedVariantIndex],
      experimentId: experiment._id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get experiment statistics
router.get('/:id/stats', verifyToken, async (req, res) => {
  try {
    const experiment = await Experiment.findById(req.params.id);

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    const stats = {
      experimentName: experiment.name,
      status: experiment.status,
      totalParticipants: experiment.results.totalParticipants,
      variants: experiment.results.variants.map((v) => ({
        name: v.variantName,
        participants: v.participants,
        conversions: v.conversions,
        conversionRate: v.participants > 0 ? (v.conversions / v.participants).toFixed(4) : 0,
        revenue: v.revenue || 0,
        engagement: v.engagementScore || 0
      })),
      statisticalSignificance: experiment.results.statisticalSignificance,
      winner: experiment.results.winner,
      analysisDate: experiment.results.analysisDate
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete experiment
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const experiment = await Experiment.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found' });
    }

    res.json({ message: 'Experiment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = { router, StatisticalAnalysis };
