const matchService = require('../services/matchService');

exports.getMatchStatus = async (req, res) => {
  try {
    const { poNumber } = req.params;
    const status = await matchService.getMatchStatus(poNumber);
    res.json(status);
  } catch (error) {
    console.error('Match Status Error:', error);
    res.status(500).json({ error: error.message });
  }
};
