/*
 * Verification tool logic for Scroll Cloud
 *
 * This script populates the chain dropdown, validates addresses using
 * ethers.js and fetches balances from the Etherscan V2 API. To enable
 * balance retrieval, set the ETHERSCAN_API_KEY below to your Etherscan API
 * key. You can generate one for free at https://etherscan.io/register.
 */

// Replace with your Etherscan API key. Leave blank for address validation only.
const ETHERSCAN_API_KEY = '';

// List of supported chains and their chain IDs. See Etherscan docs for full list【231244190847199†L60-L124】.
const CHAINS = [
  { name: 'Ethereum Mainnet', id: 1 },
  { name: 'BNB Smart Chain', id: 56 },
  { name: 'Polygon', id: 137 },
  { name: 'Arbitrum One', id: 42161 },
  { name: 'OP Mainnet', id: 10 },
  { name: 'Avalanche C-Chain', id: 43114 },
  { name: 'Base', id: 8453 },
  { name: 'Scroll', id: 534352 },
  { name: 'Mantle', id: 5000 },
];

// Populate the chain dropdown on page load
document.addEventListener('DOMContentLoaded', () => {
  const chainSelect = document.getElementById('chain-select');
  if (chainSelect) {
    CHAINS.forEach((chain) => {
      const option = document.createElement('option');
      option.value = chain.id;
      option.textContent = chain.name;
      chainSelect.appendChild(option);
    });
  }
});

// Handle form submission
const form = document.getElementById('verify-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const addressInput = document.getElementById('address-input');
    const chainSelect = document.getElementById('chain-select');
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = '';
    const rawAddress = addressInput.value.trim();
    const chainId = chainSelect.value;
    if (!rawAddress) {
      resultDiv.textContent = 'Please enter an address.';
      return;
    }
    try {
      // Convert to checksummed address using ethers.js
      const checksummed = ethers.utils.getAddress(rawAddress);
      let message = `<p><strong>Checksummed Address:</strong> ${checksummed}</p>`;
      // Only fetch balance if API key is set
      if (ETHERSCAN_API_KEY) {
        const url = `https://api.etherscan.io/v2/api?chainid=${chainId}&module=account&action=balance&address=${checksummed}&tag=latest&apikey=${ETHERSCAN_API_KEY}`;
        try {
          const response = await fetch(url);
          const data = await response.json();
          if (data.status === '0') {
            message += `<p><strong>Error:</strong> ${data.result || data.message}</p>`;
          } else {
            // Balance is returned in Wei; convert to ETH for readability
            const balanceWei = ethers.BigNumber.from(data.result);
            const balanceEth = ethers.utils.formatEther(balanceWei);
            message += `<p><strong>Balance:</strong> ${balanceEth} ETH</p>`;
          }
        } catch (err) {
          message += `<p><strong>Error:</strong> Unable to fetch balance (check API key and network).</p>`;
        }
      } else {
        message += `<p><em>API key not set. Balance lookup disabled.</em></p>`;
      }
      resultDiv.innerHTML = message;
    } catch (err) {
      resultDiv.textContent = 'Invalid address: please ensure it is a valid EVM address.';
    }
  });
}