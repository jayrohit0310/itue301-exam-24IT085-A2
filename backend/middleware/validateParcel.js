function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};
  const validWeight = typeof weightKg === 'number' && Number.isFinite(weightKg);

  if (
    typeof destinationCity !== 'string' ||
    !destinationCity.trim() ||
    !validWeight ||
    !['standard', 'express'].includes(serviceType) ||
    typeof originHubId !== 'string' ||
    !originHubId.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Provide originHubId, a destinationCity, numeric weightKg, and a valid serviceType'
    });
  }
  return next();
}

module.exports = validateParcel;
