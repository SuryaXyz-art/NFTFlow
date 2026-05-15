const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("ArcNFT", function () {
  async function deployFixture() {
    const [owner, addr1, addr2] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const usdc = await MockERC20.deploy();

    const ArcNFT = await ethers.getContractFactory("ArcNFT");
    const nft = await ArcNFT.deploy("Arc NFT", "ANFT", await usdc.getAddress());

    // Mint some mock USDC to addr1 for testing
    await usdc.mint(addr1.address, ethers.parseUnits("10", 6));

    return { nft, usdc, owner, addr1, addr2 };
  }

  it("deploys with correct name and symbol", async function () {
    const { nft } = await loadFixture(deployFixture);
    expect(await nft.name()).to.equal("Arc NFT");
    expect(await nft.symbol()).to.equal("ANFT");
  });

  it("mintOpen is false by default", async function () {
    const { nft } = await loadFixture(deployFixture);
    expect(await nft.mintOpen()).to.equal(false);
  });

  it("owner can call setMintOpen(true)", async function () {
    const { nft } = await loadFixture(deployFixture);
    await nft.setMintOpen(true);
    expect(await nft.mintOpen()).to.equal(true);
  });

  it("publicMint reverts when mintOpen is false", async function () {
    const { nft, addr1 } = await loadFixture(deployFixture);
    await expect(nft.connect(addr1).publicMint("ipfs://test"))
      .to.be.revertedWith("Mint is not open");
  });

  it("publicMint succeeds after approval and mintOpen is true", async function () {
    const { nft, usdc, addr1 } = await loadFixture(deployFixture);
    await nft.setMintOpen(true);

    const price = await nft.mintPrice();
    await usdc.connect(addr1).approve(await nft.getAddress(), price);

    await nft.connect(addr1).publicMint("ipfs://test1");

    expect(await nft.ownerOf(0)).to.equal(addr1.address);
    expect(await nft.tokenURI(0)).to.equal("ipfs://test1");
  });

  it("non-agent address cannot call agentMint \u2014 reverts", async function () {
    const { nft, addr1, addr2 } = await loadFixture(deployFixture);
    await expect(nft.connect(addr1).agentMint(addr2.address, "ipfs://test2"))
      .to.be.revertedWith("Not an approved agent");
  });

  it("approved agent can call agentMint and NFT goes to correct address", async function () {
    const { nft, addr1, addr2 } = await loadFixture(deployFixture);
    
    await nft.approveAgent(addr1.address);
    
    await nft.connect(addr1).agentMint(addr2.address, "ipfs://test3");

    expect(await nft.ownerOf(0)).to.equal(addr2.address);
    expect(await nft.tokenURI(0)).to.equal("ipfs://test3");
  });
});
