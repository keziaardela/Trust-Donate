
const trustDonateABI = [
  // Contract information
  "function owner() view returns (address)",
  "function recipient() view returns (address)",

  // Donation
  "function donateETH() payable",
  "function recordFiatDonation(string orderId, uint256 amount, string paymentMethod)",
  "function recordedOrders(bytes32) view returns (bool)",

  // Recorder authorization
  "function setRecorder(address recorder, bool authorized)",
  "function authorizedRecorders(address) view returns (bool)",

  // Distribution evidence
  "function recordDistributionEvidence(string programName, string title, string ipfsCID)",
  "function recordedEvidence(bytes32) view returns (bool)",

  // Events
  "event DonationReceived(address indexed donor, uint256 amount, uint256 timestamp)",
  "event FiatDonationRecorded(string orderId, uint256 amount, string paymentMethod, uint256 timestamp)",
  "event DistributionEvidenceRecorded(bytes32 indexed evidenceHash, string programName, string title, string ipfsCID, address indexed recorder, uint256 timestamp)"
]

module.exports = trustDonateABI
