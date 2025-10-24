// Sepolia网络部署运行命令 (改进版，带重试机制):
// npx hardhat run scripts/deploy-sepolia.ts --network sepolia

import { ethers } from "hardhat";

// 网络配置
const NETWORK_CONFIG = {
  maxRetries: 3,
  retryDelay: 5000, // 5秒
  timeout: 60000, // 60秒
};

// 延迟函数
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 重试包装函数
async function withRetry<T>(operation: () => Promise<T>, operationName: string): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < NETWORK_CONFIG.maxRetries; i++) {
    try {
      console.log(`🔄 ${operationName} - 尝试 ${i + 1}/${NETWORK_CONFIG.maxRetries}`);
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`${operationName} 超时`)), NETWORK_CONFIG.timeout)
        )
      ]);
      console.log(`✅ ${operationName} - 成功`);
      return result;
    } catch (error: any) {
      lastError = error;
      console.log(`❌ ${operationName} - 失败: ${error.message}`);

      if (i < NETWORK_CONFIG.maxRetries - 1) {
        console.log(`⏳ 等待 ${NETWORK_CONFIG.retryDelay/1000} 秒后重试...`);
        await delay(NETWORK_CONFIG.retryDelay);
      }
    }
  }

  throw lastError!;
}

async function main() {
  console.log("🚀 开始部署到Sepolia网络 (改进版)...");
  console.log("⏰ 时间:", new Date().toLocaleString());

  try {
    // 获取部署者账户
    const [deployer] = await ethers.getSigners();
    console.log("📍 部署合约的账户:", deployer.address);

    // 检查网络连接
    console.log("🔗 检查网络连接...");
    const network = await withRetry(
      () => ethers.provider.getNetwork(),
      "网络连接检查"
    );
    console.log("✅ 网络连接成功");
    console.log("- 网络名称:", network.name);
    console.log("- Chain ID:", network.chainId);

    // 检查账户余额
    console.log("\n💰 检查账户余额...");
    const balance = await withRetry(
      () => ethers.provider.getBalance(deployer.address),
      "余额查询"
    );
    console.log("账户余额:", ethers.formatEther(balance), "ETH");

    if (balance === 0n) {
      console.log("❌ 余额不足，请从faucet获取Sepolia ETH:");
      console.log("🚰 Faucet选项:");
      console.log("- https://sepoliafaucet.com");
      console.log("- https://faucet.sepolia.dev");
      console.log("- https://alchemy.com/faucets/ethereum-sepolia");
      return;
    }

    // 部署参数
    const initialSupply = ethers.parseEther("1000"); // 1000 MTK tokens

    console.log("\n📋 部署参数:");
    console.log("- 初始供应量:", ethers.formatEther(initialSupply), "MTK");
    console.log("- 代币名称: MyToken");
    console.log("- 代币符号: MTK");
    console.log("- 最大供应量:", ethers.formatEther(ethers.parseEther("1000000")), "MTK");

    // 部署合约
    console.log("\n⏳ 正在部署MyToken合约...");
    let myToken;

    try {
      const MyToken = await ethers.getContractFactory("MyToken");
      console.log("📄 合约工厂创建成功");

      myToken = await withRetry(
        () => MyToken.deploy(initialSupply),
        "合约部署"
      );

      console.log("🎯 合约部署交易已发送，等待确认...");
      await myToken.waitForDeployment();

    } catch (deployError: any) {
      console.log("❌ 合约部署失败:", deployError.message);
      if (deployError.message.includes("timeout")) {
        console.log("💡 建议:");
        console.log("- 检查网络连接");
        console.log("- 尝试使用其他RPC节点");
        console.log("- 等待网络拥堵缓解后重试");
      } else if (deployError.message.includes("insufficient funds")) {
        console.log("💡 建议: 账户ETH余额不足，请从faucet获取");
      }
      throw deployError;
    }

    const contractAddress = await myToken.getAddress();
    console.log("🎉 MyToken合约部署成功!");
    console.log("📋 合约地址:", contractAddress);
    console.log("📄 交易哈希:", myToken.deploymentTransaction()?.hash);

    // 获取交易详情
    const tx = myToken.deploymentTransaction();
    if (tx) {
      console.log("⛽ Gas限制:", tx.gasLimit.toString());
      console.log("💰 Gas价格:", ethers.formatUnits(tx.gasPrice || 0, "gwei"), "gwei");
    }

    // 验证合约状态
    console.log("\n🔍 验证合约状态...");
    const [name, symbol, totalSupply, decimals, ownerBalance] = await Promise.all([
      myToken.name(),
      myToken.symbol(),
      myToken.totalSupply(),
      myToken.decimals(),
      myToken.balanceOf(deployer.address),
    ]);

    console.log("✅ 合约验证结果:");
    console.log("- 名称:", name);
    console.log("- 符号:", symbol);
    console.log("- 小数位数:", decimals);
    console.log("- 总供应量:", ethers.formatEther(totalSupply), "MTK");
    console.log("- 部署者余额:", ethers.formatEther(ownerBalance), "MTK");

    // 检查所有权
    const contractOwner = await myToken.owner();
    console.log("- 合约所有者:", contractOwner);

    // 测试基本功能
    console.log("\n🧪 测试基本功能...");

    // 测试转账
    try {
      const testTransferAmount = ethers.parseEther("10");
      const testRecipient = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";

      console.log("📝 正在测试转账功能...");
      const transferTx = await withRetry(
        () => myToken.transfer(testRecipient, testTransferAmount),
        "转账测试"
      );

      console.log("✅ 转账测试成功!");
      console.log("📤 转账金额:", ethers.formatEther(testTransferAmount), "MTK");
      console.log("📝 转账交易哈希:", transferTx.hash);

      // 等待交易确认，避免未确认交易过多导致的限流
      await transferTx.wait();

      // 验证转账结果
      const recipientBalance = await myToken.balanceOf(testRecipient);
      console.log("👛 接收者余额:", ethers.formatEther(recipientBalance), "MTK");

    } catch (transferError: any) {
      console.log("⚠️  转账测试失败:", transferError.message);
    }

    // 测试铸造功能（可选）
    try {
      const mintAmount = ethers.parseEther("100");
      console.log("🪙 正在测试铸造功能...");
      const mintTx = await withRetry(
        () => myToken.mint(deployer.address, mintAmount),
        "铸造测试"
      );

      console.log("✅ 铸造测试成功!");
      console.log("🪙 铸造数量:", ethers.formatEther(mintAmount), "MTK");
      console.log("📝 铸造交易哈希:", mintTx.hash);

      // 等待铸造交易确认，保证后续状态查询准确
      await mintTx.wait();

      // 验证铸造结果
      const newTotalSupply = await myToken.totalSupply();
      console.log("📊 新总供应量:", ethers.formatEther(newTotalSupply), "MTK");

    } catch (mintError: any) {
      console.log("⚠️  铸造测试失败:", mintError.message);
      if (mintError.message.includes("exceed maximum supply")) {
        console.log("💡 提示: 已达到最大供应量限制");
      }
    }

    console.log("\n🎉 Sepolia网络部署成功完成!");
    console.log("\n📋 部署摘要:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("合约地址:", contractAddress);
    console.log("部署者地址:", deployer.address);
    console.log("初始供应量:", ethers.formatEther(initialSupply), "MTK");
    console.log("网络: Sepolia测试网");
    console.log("时间:", new Date().toLocaleString());
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    console.log("\n🔍 后续步骤:");
    console.log("1. 在Etherscan上验证合约:");
    console.log(`   npx hardhat verify ${contractAddress} ${initialSupply.toString()} --network sepolia`);
    console.log("2. 在Sepolia Etherscan上查看合约:");
    console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
    console.log("3. 使用验证后的界面在Etherscan上与合约交互");

    // 保存部署信息到文件
    const deploymentInfo = {
      network: "sepolia",
      contractAddress: contractAddress,
      deployerAddress: deployer.address,
      initialSupply: initialSupply.toString(),
      transactionHash: tx?.hash,
      timestamp: new Date().toISOString(),
      gasUsed: tx?.gasLimit.toString(),
      blockNumber: tx?.blockNumber?.toString(),
      gasPrice: tx?.gasPrice ? ethers.formatUnits(tx.gasPrice, "gwei") : "unknown",
    };

    const fs = require("fs");
    fs.writeFileSync("deployment-sepolia.json", JSON.stringify(deploymentInfo, null, 2));
    console.log("\n💾 部署信息已保存到 deployment-sepolia.json");

  } catch (error: any) {
    console.error("\n❌ 部署失败:", error.message);
    console.log("💡 故障排除建议:");
    console.log("- 检查网络连接状态");
    console.log("- 确认私钥正确且有足够余额");
    console.log("- 尝试使用其他RPC节点");
    console.log("- 等待网络拥堵缓解");
    console.log("- 检查Hardhat配置中的网络设置");
    throw error;
  }
}

// 错误处理
main().catch((error) => {
  console.error("\n❌ 部署过程出错:", error);
  process.exitCode = 1;
});
