const sendOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    
    if (!phone || typeof phone !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Valid phone number is required in E.164 format.'
      });
    }

    // Phone verification is currently disabled in this environment.
    return res.status(503).json({
      success: false,
      message: 'Phone verification is currently unavailable. Please try again later.'
    });
  } catch (error) {
    next(error);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { phone, code } = req.body;
    
    if (!phone || !code) {
      return res.status(400).json({
        success: false,
        verified: false,
        message: 'Phone and code are required.'
      });
    }

    // Phone verification is currently disabled in this environment.
    return res.status(503).json({
      success: false,
      verified: false,
      message: 'Phone verification is currently unavailable. Please try again later.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendOtp,
  verifyOtp
};
