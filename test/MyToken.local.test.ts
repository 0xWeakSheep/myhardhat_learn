// 本地节点测试运行命令:
// 1. 启动本地节点: npx hardhat node
// 2. 在新终端运行测试: npx hardhat test test/MyToken.local.test.ts --network localhost

import { expect } from "chai";
import { ethers } from "hardhat";
import { MyToken } from "../typechain-types";

describe("MyToken Local Network Tests", function () {
  let myToken: MyToken;
  let owner: any;
  let addr1: any;
  let addr2: any;

  const initialSupply = ethers.parseEther("1000"); // 1000 tokens

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const MyToken = await ethers.getContractFactory("MyToken");
    myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();
  });

  describe("Local Network Deployment", function () {
    it("Should deploy successfully on local network", async function () {
      console.log("Contract deployed to:", await myToken.getAddress());
      console.log("Owner address:", owner.address);
      console.log("Initial supply:", ethers.formatEther(initialSupply), "MTK");

      expect(await myToken.name()).to.equal("MyToken");
      expect(await myToken.symbol()).to.equal("MTK");
      expect(await myToken.totalSupply()).to.equal(initialSupply);
    });

    it("Should show network information", async function () {
      const network = await ethers.provider.getNetwork();
      console.log("Network chainId:", network.chainId);
      console.log("Network name:", network.name);

      const blockNumber = await ethers.provider.getBlockNumber();
      console.log("Current block number:", blockNumber);
    });

    it("Should show account balances", async function () {
      const ownerBalance = await ethers.provider.getBalance(owner.address);
      const addr1Balance = await ethers.provider.getBalance(addr1.address);
      const addr2Balance = await ethers.provider.getBalance(addr2.address);

      console.log("Owner ETH balance:", ethers.formatEther(ownerBalance), "ETH");
      console.log("Addr1 ETH balance:", ethers.formatEther(addr1Balance), "ETH");
      console.log("Addr2 ETH balance:", ethers.formatEther(addr2Balance), "ETH");

      expect(ownerBalance).to.be.gt(0);
      expect(addr1Balance).to.be.gt(0);
      expect(addr2Balance).to.be.gt(0);
    });
  });

  describe("Token Operations on Local Network", function () {
    it("Should perform multiple transfers and show gas usage", async function () {
      console.log("\n=== Transfer Operations ===");

      // 第一次转账
      const tx1 = await myToken.transfer(addr1.address, ethers.parseEther("100"));
      const receipt1 = await tx1.wait();
      console.log("Transfer 1 gas used:", receipt1?.gasUsed.toString());
      console.log("Transfer 1 block number:", receipt1?.blockNumber);

      // 第二次转账
      const tx2 = await myToken.connect(addr1).transfer(addr2.address, ethers.parseEther("50"));
      const receipt2 = await tx2.wait();
      console.log("Transfer 2 gas used:", receipt2?.gasUsed.toString());
      console.log("Transfer 2 block number:", receipt2?.blockNumber);

      // 验证余额
      const addr1Balance = await myToken.balanceOf(addr1.address);
      const addr2Balance = await myToken.balanceOf(addr2.address);
      console.log("Addr1 MTK balance:", ethers.formatEther(addr1Balance), "MTK");
      console.log("Addr2 MTK balance:", ethers.formatEther(addr2Balance), "MTK");

      expect(addr1Balance).to.equal(ethers.parseEther("50"));
      expect(addr2Balance).to.equal(ethers.parseEther("50"));
    });

    it("Should test minting functionality on local network", async function () {
      console.log("\n=== Minting Operations ===");

      const mintAmount = ethers.parseEther("500");
      const initialSupply = await myToken.totalSupply();

      console.log("Initial total supply:", ethers.formatEther(initialSupply), "MTK");

      const tx = await myToken.mint(addr1.address, mintAmount);
      const receipt = await tx.wait();

      console.log("Mint transaction gas used:", receipt?.gasUsed.toString());
      console.log("Mint transaction block number:", receipt?.blockNumber);

      const newSupply = await myToken.totalSupply();
      const addr1Balance = await myToken.balanceOf(addr1.address);

      console.log("New total supply:", ethers.formatEther(newSupply), "MTK");
      console.log("Addr1 MTK balance after mint:", ethers.formatEther(addr1Balance), "MTK");

      expect(newSupply).to.equal(initialSupply + mintAmount);
      expect(addr1Balance).to.equal(mintAmount);
    });

    it("Should test approval and transferFrom on local network", async function () {
      console.log("\n=== Approval and TransferFrom Operations ===");

      const approveAmount = ethers.parseEther("200");

      // 授权
      const approveTx = await myToken.approve(addr1.address, approveAmount);
      const approveReceipt = await approveTx.wait();
      console.log("Approve gas used:", approveReceipt?.gasUsed.toString());

      // 检查授权额度
      const allowance = await myToken.allowance(owner.address, addr1.address);
      console.log("Allowance:", ethers.formatEther(allowance), "MTK");

      // 使用transferFrom
      const transferFromTx = await myToken.connect(addr1).transferFrom(owner.address, addr2.address, ethers.parseEther("100"));
      const transferFromReceipt = await transferFromTx.wait();
      console.log("TransferFrom gas used:", transferFromReceipt?.gasUsed.toString());

      // 验证结果
      const remainingAllowance = await myToken.allowance(owner.address, addr1.address);
      const addr2Balance = await myToken.balanceOf(addr2.address);

      console.log("Remaining allowance:", ethers.formatEther(remainingAllowance), "MTK");
      console.log("Addr2 MTK balance:", ethers.formatEther(addr2Balance), "MTK");

      expect(remainingAllowance).to.equal(ethers.parseEther("100"));
      expect(addr2Balance).to.equal(ethers.parseEther("100"));
    });
  });

  describe("Block Information", function () {
    it("Should show detailed block information", async function () {
      const blockNumber = await ethers.provider.getBlockNumber();
      const block = await ethers.provider.getBlock(blockNumber);

      console.log("\n=== Block Information ===");
      console.log("Block number:", block?.number);
      console.log("Block hash:", block?.hash);
      console.log("Block timestamp:", block?.timestamp);
      console.log("Block gas limit:", block?.gasLimit.toString());
      console.log("Block gas used:", block?.gasUsed.toString());
      console.log("Block miner:", block?.miner);
      console.log("Transaction count:", block?.transactions.length);

      expect(block).to.not.be.null;
    });

    it("Should simulate time passing", async function () {
      const block1 = await ethers.provider.getBlock("latest");
      console.log("\n=== Time Simulation ===");
      console.log("Initial block timestamp:", block1?.timestamp);

      // 等待1个区块
      await ethers.provider.send("evm_mine", []);

      const block2 = await ethers.provider.getBlock("latest");
      console.log("After mining 1 block timestamp:", block2?.timestamp);
      console.log("Time difference:", (block2!.timestamp - block1!.timestamp), "seconds");

      expect(block2!.timestamp).to.be.gt(block1!.timestamp);
    });
  });
});