// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IERC20 {
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract ArcNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 public mintPrice = 1000000; // 1 USDC (6 decimals)
    uint256 private _tokenIdCounter = 0;
    bool public mintOpen = false;
    mapping(address => bool) public isApprovedAgent;

    IERC20 public usdc;

    constructor(
        string memory name,
        string memory symbol,
        address usdcTokenAddress
    ) ERC721(name, symbol) Ownable(msg.sender) {
        usdc = IERC20(usdcTokenAddress);
    }

    function setMintOpen(bool _open) external onlyOwner {
        mintOpen = _open;
    }

    function setMintPrice(uint256 _price) external onlyOwner {
        mintPrice = _price;
    }

    function approveAgent(address agent) external onlyOwner {
        isApprovedAgent[agent] = true;
    }

    function revokeAgent(address agent) external onlyOwner {
        isApprovedAgent[agent] = false;
    }

    function publicMint(string memory _tokenURI) external {
        require(mintOpen, "Minting is currently closed");
        require(usdc.transferFrom(msg.sender, address(this), mintPrice), "USDC transfer failed");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, _tokenURI);
    }

    function agentMint(address to, string memory _tokenURI) external {
        require(isApprovedAgent[msg.sender], "Not an approved agent");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, _tokenURI);
    }

    function withdrawUSDC(address to) external onlyOwner {
        uint256 balance = usdc.balanceOf(address(this));
        require(usdc.transfer(to, balance), "USDC transfer failed");
    }

    // The following functions are overrides required by Solidity.
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
