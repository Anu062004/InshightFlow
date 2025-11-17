import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Mock wallet storage
const wallets = new Map<string, { address: string; balance: string }>();

app.post('/faucet', (req, res) => {
  const { address } = req.body;
  
  if (!address) {
    return res.status(400).json({ error: 'Address required' });
  }

  // Mock: always fund with 1000 tokens
  wallets.set(address, { address, balance: '1000' });
  
  res.json({
    success: true,
    address,
    balance: '1000',
    message: 'Tokens funded successfully',
  });
});

app.get('/balance/:address', (req, res) => {
  const { address } = req.params;
  const wallet = wallets.get(address);
  
  if (wallet) {
    res.json({ address, balance: wallet.balance });
  } else {
    res.json({ address, balance: '0' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'faucet' });
});

app.listen(PORT, () => {
  console.log(`💧 Faucet service running on http://localhost:${PORT}`);
});

