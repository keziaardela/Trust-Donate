export const trustDonateABI = [
  "function donateETH() external payable",
  "function recipient() external view returns (address)",
  "event DonationReceived(address indexed donor, uint256 amount, uint256 timestamp)"
];