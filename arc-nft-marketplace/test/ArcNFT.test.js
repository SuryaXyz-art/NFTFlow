import { expect } from "chai";
import hardhat from "hardhat";
const { ethers } = hardhat;
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("ArcNFT", function () {
  async function deployFixture() {
    const [owner, user1, agent] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const usdc = await MockERC20.deploy();

    const ArcNFT = await ethers.getContractFactory("ArcNFT");
    const arcNFT = await ArcNFT.deploy("Arc Agent NFTs", "ARCNFT", await usdc.getAddress());

    // Give user1 some mock USDC
    await usdc.mint(user1.address, 10000000);

    return { arcNFT, usdc, owner, user1, agent };
  }

  let nft, mockUsdc, ownerAcc, user1Acc, agentAcc;

  beforeEach(async function () {
    const fixture = await loadFixture(deployFixture);
    nft = fixture.arcNFT;
    mockUsdc = fixture.usdc;
    ownerAcc = fixture.owner;
    user1Acc = fixture.user1;
    agentAcc = fixture.agent;
  });

  it("1. Deploy the contract with a mock ERC20 as USDC", async function () {
    expect(await nft.usdc()).to.equal(await mockUsdc.getAddress());
  });

  it("2. Owner can call setMintOpen(true)", async function () {
    await nft.setMintOpen(true);
    expect(await nft.mintOpen()).to.equal(true);
  });

  it("3. Public mint fails when mintOpen is false", async function () {
    await expect(nft.connect(user1Acc).publicMint("uri1")).to.be.revertedWith("Minting is currently closed");
  });

  it("4. Public mint succeeds when mintOpen is true and USDC is approved", async function () {
    await nft.setMintOpen(true);
    const mintPrice = await nft.mintPrice();
    await mockUsdc.connect(user1Acc).approve(await nft.getAddress(), mintPrice);

    await nft.connect(user1Acc).publicMint("uri1");
    expect(await nft.ownerOf(0)).to.equal(user1Acc.address);
    expect(await nft.tokenURI(0)).to.equal("uri1");
  });

  it("5. Non-agent address cannot call agentMint", async function () {
    await expect(nft.connect(user1Acc).agentMint(user1Acc.address, "uri2")).to.be.revertedWith("Not an approved agent");
  });

  it("6. Owner can approveAgent, then that address can call agentMint successfully", async function () {
    await nft.approveAgent(agentAcc.address);
    await nft.connect(agentAcc).agentMint(user1Acc.address, "uri3");
    
    expect(await nft.ownerOf(0)).to.equal(user1Acc.address);
    expect(await nft.tokenURI(0)).to.equal("uri3");
  });

  it("7. agentMint mints to the correct \"to\" address", async function () {
    await nft.approveAgent(agentAcc.address);
    await nft.connect(agentAcc).agentMint(ownerAcc.address, "uri4");
    
    expect(await nft.ownerOf(0)).to.equal(ownerAcc.address);
  });
});
