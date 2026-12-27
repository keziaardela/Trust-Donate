
const { provider, wallet, contract } = require('./config/blockchain')

async function testBlockchain() {
  try {
    const network = await provider.getNetwork()
    const owner = await contract.owner()
    const isAuthorized = await contract.authorizedRecorders(wallet.address)

    console.log('Wallet Backend:', wallet.address)
    console.log('Network:', network.name)
    console.log('Chain ID:', network.chainId.toString())
    console.log('Contract Owner:', owner)
    console.log('Authorized Recorder:', isAuthorized)
  } catch (error) {
    console.error('BLOCKCHAIN TEST ERROR:', error)
  }
}

testBlockchain()