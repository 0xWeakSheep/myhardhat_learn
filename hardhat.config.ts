import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.28",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    sepolia: {
      // 备用RPC节点（避免请求频率限制）
      url: "https://eth-sepolia.public.blastapi.io", // Blast API 公共节点
      accounts: ["0x06500e164e3eaf4338dd96d485b8a9a72a7e313c6215b5536058b121d5fca706"],
      chainId: 11155111,
      timeout: 60000, // 60秒超时
      httpHeaders: {
        "Content-Type": "application/json",
      },
    },
  },
  etherscan: {
    apiKey: {
      sepolia: "YOUR_ETHERSCAN_API_KEY", // 需要设置Etherscan API密钥来验证合约
    },
  },
};

export default config;