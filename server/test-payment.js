
const axios = require('axios')

async function testPayment() {
  try {
    const response = await axios.post(
      'http://localhost:5000/api/payment/create-transaction',
      {
        amount: 10000,
        paymentMethod: 'qris',
        program: 'Bantuan Bencana',
        donor: {
          name: 'Donatur Test',
          email: 'test@example.com',
        },
      }
    )

    console.log('TRANSAKSI BERHASIL!')
    console.log(response.data)
  } catch (error) {
    console.log('TRANSAKSI GAGAL!')
    console.log(error.response?.data || error.message)
  }
}

testPayment()