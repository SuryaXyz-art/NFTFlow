pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract ArcNFT is ERC721URIStorage, Ownable {
    address public usdcToken;
    uint256 public mintPrice = 1000000;
    uint256 private _nextTokenId;
    bool public mintOpen = false;
    mapping(address => bool) public isApprovedAgent;

    constructor(
        string memory name,
        string memory symbol,
        address _usdcToken
    ) ERC721(name, symbol) Ownable(msg.sender) {
        usdcToken = _usdcToken;
    }

    function setMintOpen(bool _open) external onlyOwner {
        mintOpen = _open;
    }

    function setMintPrice(uint256 _price) external onlyOwner {
        mintPrice = _price;
    }

    function approveAgent(address _agent) external onlyOwner {
        isApprovedAgent[_agent] = true;
    }

    function revokeAgent(address _agent) external onlyOwner {
        isApprovedAgent[_agent] = false;
    }

    function publicMint(string memory uri) external {
        require(mintOpen, "Mint is not open");
        
        bool success = IERC20(usdcToken).transferFrom(msg.sender, address(this), mintPrice);
        require(success, "USDC transfer failed");

        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, uri);
    }

    function agentMint(address to, string memory uri) external {
        require(isApprovedAgent[msg.sender], "Not an approved agent");

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    function withdrawUSDC(address to) external onlyOwner {
        uint256 balance = IERC20(usdcToken).balanceOf(address(this));
        require(balance > 0, "No USDC to withdraw");
        bool success = IERC20(usdcToken).transfer(to, balance);
        require(success, "USDC withdrawal failed");
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
