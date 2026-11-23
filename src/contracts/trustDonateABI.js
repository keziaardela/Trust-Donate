export const trustDonateABI = [
  "function donate() external payable",
  "function recipient() external view returns (address)",
  "event DonationRecorded(address indexed donor, address indexed recipient, uint256 amount, uint256 timestamp)"
]