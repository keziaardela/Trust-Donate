const trustDonateABI = [
  "function owner() view returns (address)",
  "function recipient() view returns (address)",
  "function recordFiatDonation(string orderId, uint256 amount, string paymentMethod)",
  "function setRecorder(address recorder, bool authorized)",
  "function authorizedRecorders(address) view returns (bool)",
  "function recordedOrders(bytes32) view returns (bool)",
  "event FiatDonationRecorded(string orderId, uint256 amount, string paymentMethod, uint256 timestamp)"
]

module.exports = trustDonateABI