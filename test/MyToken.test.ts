import { expect } from "chai";
import { ethers } from "hardhat";
import { MyToken } from "../typechain-types";
//npx hardhat test test/MyToken.test.ts
describe("MyToken", function () {
  let myToken: MyToken;
  let owner: any;
  let addr1: any;
  let addr2: any;

  const initialSupply = ethers.parseEther("1000"); // 1000 tokens
  const tokenName = "MyToken";
  const tokenSymbol = "MTK";

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const MyToken = await ethers.getContractFactory("MyToken");
    myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      expect(await myToken.name()).to.equal(tokenName);
      expect(await myToken.symbol()).to.equal(tokenSymbol);
    });

    it("Should set the right owner", async function () {
      expect(await myToken.owner()).to.equal(owner.address);
    });

    it("Should mint initial supply to the owner", async function () {
      const ownerBalance = await myToken.balanceOf(owner.address);
      expect(ownerBalance).to.equal(initialSupply);
    });

    it("Should set the right decimals", async function () {
      expect(await myToken.decimals()).to.equal(18);
    });

    it("Should have the correct total supply", async function () {
      expect(await myToken.totalSupply()).to.equal(initialSupply);
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      await myToken.transfer(addr1.address, ethers.parseEther("50"));
      const addr1Balance = await myToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseEther("50"));

      await myToken.connect(addr1).transfer(addr2.address, ethers.parseEther("25"));
      const addr2Balance = await myToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(ethers.parseEther("25"));
    });

    it("Should fail if sender doesn\'t have enough tokens", async function () {
      const initialOwnerBalance = await myToken.balanceOf(owner.address);

      await expect(
        myToken.connect(addr1).transfer(owner.address, ethers.parseEther("1"))
      ).to.be.reverted;

      expect(await myToken.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });

    it("Should update balances after transfers", async function () {
      const initialOwnerBalance = await myToken.balanceOf(owner.address);

      await myToken.transfer(addr1.address, ethers.parseEther("100"));
      await myToken.transfer(addr2.address, ethers.parseEther("50"));

      const finalOwnerBalance = await myToken.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance - ethers.parseEther("150"));

      const addr1Balance = await myToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseEther("100"));

      const addr2Balance = await myToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(ethers.parseEther("50"));
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint tokens", async function () {
      const mintAmount = ethers.parseEther("500");
      const initialTotalSupply = await myToken.totalSupply();

      await myToken.mint(addr1.address, mintAmount);

      expect(await myToken.totalSupply()).to.equal(initialTotalSupply + mintAmount);
      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("Should not allow non-owner to mint tokens", async function () {
      await expect(
        myToken.connect(addr1).mint(addr2.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("Should not allow minting beyond max supply", async function () {
      const maxSupply = await myToken.MAX_SUPPLY();
      const currentSupply = await myToken.totalSupply();
      const mintAmount = maxSupply - currentSupply + ethers.parseEther("1");

      await expect(
        myToken.mint(addr1.address, mintAmount)
      ).to.be.revertedWith("Minting would exceed maximum supply");
    });
  });

  describe("Burning", function () {
    it("Should allow token holders to burn their tokens", async function () {
      const burnAmount = ethers.parseEther("100");
      const initialBalance = await myToken.balanceOf(owner.address);
      const initialTotalSupply = await myToken.totalSupply();

      await myToken.burn(burnAmount);

      expect(await myToken.balanceOf(owner.address)).to.equal(initialBalance - burnAmount);
      expect(await myToken.totalSupply()).to.equal(initialTotalSupply - burnAmount);
    });

    it("Should fail when burning more tokens than balance", async function () {
      const ownerBalance = await myToken.balanceOf(owner.address);
      const burnAmount = ownerBalance + ethers.parseEther("1");

      await expect(
        myToken.burn(burnAmount)
      ).to.be.reverted;
    });
  });

  describe("Allowance and Approval", function () {
    it("Should approve and transfer tokens", async function () {
      const approvedAmount = ethers.parseEther("100");

      await myToken.approve(addr1.address, approvedAmount);
      expect(await myToken.allowance(owner.address, addr1.address)).to.equal(approvedAmount);

      await myToken.connect(addr1).transferFrom(owner.address, addr2.address, ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr2.address)).to.equal(ethers.parseEther("50"));
      expect(await myToken.allowance(owner.address, addr1.address)).to.equal(approvedAmount - ethers.parseEther("50"));
    });

    it("Should not transfer more than approved amount", async function () {
      const approvedAmount = ethers.parseEther("50");

      await myToken.approve(addr1.address, approvedAmount);

      await expect(
        myToken.connect(addr1).transferFrom(owner.address, addr2.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });
  });
});