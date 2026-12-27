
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

async function checkBlockchainConnection() {
  try {
    const network = await provider.getNetwork()
    const owner = await contract.owner()
    const isAuthorized = await contract.authorizedRecorders(wallet.address)

    console.log('===== BLOCKCHAIN CONNECTION CHECK =====')
    console.log('Network:', network.name)
    console.log('Chain ID:', network.chainId.toString())
    console.log('Backend Wallet:', wallet.address)
    console.log('Smart Contract:', await contract.getAddress())
    console.log('Contract Owner:', owner)
    console.log('Authorized Recorder:', isAuthorized)
    console.log('Blockchain Connection: SUCCESS')
    console.log('=======================================')
  } catch (error) {
    console.error('Blockchain Connection: FAILED')
    console.error(error.message)
  }
}

module.exports = {
  provider,
  wallet,
  contract,
  checkBlockchainConnection,
}