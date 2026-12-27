require('dotenv').config()

const { ethers } = require('ethers')
const trustDonateABI = require('../contracts/trustDonateABI')

const provider = new ethers.JsonRpcProvider(
  process.env.SEPOLIA_RPC_URL
)

const wallet = new ethers.Wallet(
  process.env.BLOCKCHAIN_PRIVATE_KEY,
  provider
)

const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  trustDonateABI,
  wallet
)

module.exports = {
  provider,
  wallet,
  contract,
}