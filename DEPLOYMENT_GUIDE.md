# 🚀 Sepolia网络部署指南

## 📋 部署命令选项

### 1. 简化版部署脚本（推荐）
```bash
npx hardhat run scripts/deploy-sepolia-simple.ts --network sepolia
```

### 2. 完整版部署脚本（带重试机制）
```bash
npx hardhat run scripts/deploy-sepolia.ts --network sepolia
```

### 3. 自动备用RPC节点脚本
```bash
npx hardhat run scripts/deploy-with-fallback.ts --network sepolia
```

## 🔧 网络配置

当前使用的RPC节点（在 `hardhat.config.ts` 中）：
```typescript
sepolia: {
  url: "https://eth-sepolia.public.blastapi.io", // Blast API 公共节点
  accounts: ["0x06500e164e3eaf4338dd96d485b8a9a72a7e313c6215b5536058b121d5fca706"],
  chainId: 11155111,
  timeout: 60000,
}
```

## 🚰 获取测试ETH

部署前需要确保账户有足够的Sepolia ETH：

1. **Sepolia Faucet**: https://sepoliafaucet.com
2. **Alchemy Faucet**: https://alchemy.com/faucets/ethereum-sepolia
3. **Infura Faucet**: https://infura.io/faucet
4. **Chainlink Faucet**: https://faucets.chain.link/sepolia

## 🔍 备用RPC节点

如果遇到网络问题，可以在 `hardhat.config.ts` 中切换到以下备用节点：

```typescript
// 选项1: Blast API (当前使用)
url: "https://eth-sepolia.public.blastapi.io"

// 选项2: Pokt Network
url: "https://sepolia-rpc.gateway.pokt.network"

// 选项3: 公共节点
url: "https://rpc.sepolia.org"

// 选项4: Tenderly
url: "https://sepolia.gateway.tenderly.co"

// 选项5: Alchemy (需要注册获取API Key)
url: "https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY"

// 选项6: Infura (需要注册获取API Key)
url: "https://sepolia.infura.io/v3/YOUR_PROJECT_ID"
```

## 📝 部署步骤

### 步骤1: 检查网络连接
```bash
# 测试当前网络配置
npx hardhat compile
```

### 步骤2: 获取测试ETH
确保你的账户（对应提供的私钥）有足够的Sepolia ETH。

### 步骤3: 运行部署
选择一个部署脚本运行：

```bash
# 推荐：简化版脚本
npx hardhat run scripts/deploy-sepolia-simple.ts --network sepolia
```

### 步骤4: 验证合约（可选）
部署成功后，可以验证合约源代码：

```bash
# 获取部署的合约地址
 cat deployment-sepolia.json

# 验证合约（需要设置Etherscan API Key）
npx hardhat verify [合约地址] 1000000000000000000000 --network sepolia
```

## 🛠️ 故障排除

### 常见问题1: "Too Many Requests"
**解决方案:**
- 等待几分钟后重试
- 切换到其他RPC节点
- 使用带重试机制的脚本

### 常见问题2: "Headers Timeout Error"
**解决方案:**
- 检查网络连接
- 增加超时时间（当前设置为60秒）
- 使用其他RPC节点

### 常见问题3: "Insufficient funds"
**解决方案:**
- 从faucet获取测试ETH
- 确保私钥对应的地址有足够余额

### 常见问题4: "Connection refused"
**解决方案:**
- 检查RPC节点是否在线
- 尝试其他RPC节点
- 检查防火墙设置

## 📊 部署信息

部署成功后，信息会保存在 `deployment-sepolia.json` 文件中：

```json
{
  "network": "sepolia",
  "contractAddress": "0x...",
  "deployerAddress": "0x...",
  "initialSupply": "1000000000000000000000",
  "transactionHash": "0x...",
  "timestamp": "2025-10-17T08:00:00.000Z"
}
```

## 🔗 验证部署

部署完成后，可以通过以下方式验证：

1. **Sepolia Etherscan**: https://sepolia.etherscan.io/address/[合约地址]
2. **查看交易**: https://sepolia.etherscan.io/tx/[交易哈希]
3. **合约交互**: 通过Etherscan的"Write Contract"功能

## 💡 专业建议

### 对于频繁部署
1. 申请专用的RPC服务（Alchemy/Infura）
2. 设置自己的以太坊节点
3. 使用环境变量管理私钥和API密钥

### 对于生产环境
1. 使用硬件钱包管理私钥
2. 实施多重签名机制
3. 进行完整的安全审计

## 📞 支持

如果遇到问题：
1. 检查网络连接状态
2. 确认私钥和余额
3. 尝试不同的RPC节点
4. 查看完整错误日志
5. 等待网络拥堵缓解

祝部署顺利！🎉