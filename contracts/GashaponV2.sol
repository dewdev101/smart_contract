// SPDX-License-Identifier: MIT

pragma solidity  ^0.8.16;

import {SafeERC20, IERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol"; // to use onlyOwner
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ECDSA, EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "./interfaces/INftSoulAccessory.sol";

contract GashaponV2 is AccessControl, Ownable, EIP712 {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;

    /* ============ Enums ============ */

    /* ============ Structs ============ */
    struct RewardRate {
        uint256 itemId;
        uint256 probability;
        bool isJackpot;
    }

    struct Randomness {
        address user;
        uint256 playRunningNo;
        bytes32 hashedSecret;
        string secret;
        uint256 blockNumber;
        bytes32 blockHash;
        uint256 random;
        uint256 rewardItemId;
        uint256 tokenId;
    }

    /* ============ State Variables ============ */
    uint256 public constant PROBABILITY_RATE = 100_000; // 3 decimal digit (jackpot = 0.1 %, rare item = 8.325 %)
    uint256 public constant TOTAL_RARE_ITEM = 12; // number of rare item
    uint256 public constant FREE_OR_GUARANTEE_THRESHOLD = 10; // x times to get free or guarantee item

    mapping(uint256 => Randomness) public randomnesses; // mapping of AllPlayRunningNo to Randomness
    mapping(bytes32 => bool) public hasPlayed; // mapping of Signature to is used or not
    mapping(address => uint256) public currentUserPlayRunningNos; // mapping of User to UserPlayRunningNo
    mapping(address => mapping(uint256 => uint256))
        public countUserReceivedItems; // mapping of User to item id to count received item
    mapping(uint256 => uint256) public countASAClaimedItems; // mapping of item id to count claimed item
    mapping(uint256 => uint64) public asaAssetIds; // mapping of item id to asa asset id

    IERC20 public token;
    string public name;
    string public version;
    address public treasury;
    address public adminSigner;
    INftSoulAccessory public asaContract; // asa contract address
    INftSoulAccessory public asaJackpotContract; // asa jackpot contract address

    uint256 public currrentAllPlayRunningNo; // count all user playing running no
    uint256 public totalClaimAsset; // total asset that user claimed
    uint256 public ticketPrice;

    bool public isJackpot;

    bytes32 public constant ADMIN_ROLE =
        0xa49807205ce4d355092ef5a8a18f56e8913cf4a201fbe287825b095693c21775; // keccak256("ADMIN_ROLE")
    bytes32 public constant PLAYGASHA_TYPEHASH =
        0x54e4b1f376bb7087a3d8a4d1f802b803c4f46620f3527daf9262f6e6ecfd3261; // keccak256("PlayGasha(address user,bytes32 hashedSecret,uint256 playTimes,uint256 expireTime)")

    // index is running number starting from 0 to n
    // item id is array of RewardRate separating by index
    // asa asset id (asaAssetIds) is mapping of item id to asa asset id
    RewardRate[] public rewardRates;

    /* ============ Events ============ */
    event PlayGashaV2(
        address indexed user,
        uint256[] playRunningNo,
        bytes32 hashedSecret
    );

    event RevealV2(
        uint256[] playRunningNos,
        uint256[] rands,
        string secret,
        uint256[] rewardItemIds,
        uint256[] tokenIds,
        uint256[] assetWhitelistIds
    );

    /* ============ Errors ============ */

    /* ============ Modifiers ============ */

    /* ============ Constructor ============ */
    constructor(
        string memory _name,
        string memory _version,
        address _signer,
        address _token,
        address _treasury,
        uint256 _ticketPrice,
        address _asaContract,
        address _asaJackpotContract
    ) EIP712(_name, _version) {
        _setupRole(DEFAULT_ADMIN_ROLE, msg.sender);

        token = IERC20(_token);
        name = _name;
        version = _version;

        adminSigner = _signer;
        treasury = _treasury;
        ticketPrice = _ticketPrice;
        asaContract = INftSoulAccessory(_asaContract);
        asaJackpotContract = INftSoulAccessory(_asaJackpotContract);
    }

    /* ============ External Functions ============ */
    function playGasha(
        address _user,
        bytes32 _hashedSecret,
        uint256 _playTimes,
        uint256 _expireTime,
        bytes calldata _signature
    ) external {
        require(_user == msg.sender, "invalid wallet address");

        require(
            _playTimes == 1 || _playTimes == 5 || _playTimes == 10,
            "invalid play time"
        );

        require(!hasPlayed[_hashedSecret], "hashed secret is already played");

        require(
            verifyPlayGashaSignature(
                _user,
                _hashedSecret,
                _playTimes,
                _expireTime,
                _signature
            ),
            "invalid signature"
        );

        require(block.timestamp < _expireTime, "secret is expired");

        hasPlayed[_hashedSecret] = true;

        // every 10th and has all collection
        uint256 ticketCount = _playTimes;
        if (
            checkPlayCountThreshold(_user, _playTimes) &&
            getNextGauranteeItemId(_user) == 0
        ) {
            unchecked {
                --ticketCount;
            }
        }

        token.safeTransferFrom(_user, treasury, ticketPrice * ticketCount);

        uint256[] memory playRunningNos = new uint256[](_playTimes);
        for (uint256 i; i < _playTimes; ) {
            Randomness storage randomness = randomnesses[
                ++currrentAllPlayRunningNo
            ];
            randomness.user = _user;
            randomness.playRunningNo = ++currentUserPlayRunningNos[_user];
            randomness.hashedSecret = _hashedSecret;
            randomness.blockNumber = block.number;

            playRunningNos[i] = currrentAllPlayRunningNo;

            unchecked {
                ++i;
            }
        }

        emit PlayGashaV2(_user, playRunningNos, _hashedSecret);
    }

    // admin fix reveal
    function fixReveal(
        bytes32 _blockHash,
        string calldata _secret,
        uint256[] calldata _playingRunningNos,
        uint256[] calldata _assetWhitelistIds
    ) external onlyRole(ADMIN_ROLE) {
        uint256 length = _playingRunningNos.length;

        require(length == _assetWhitelistIds.length, "invalid length");

        uint256[] memory rewardItemIds = new uint256[](length);
        uint256[] memory tokenIds = new uint256[](length);
        uint256[] memory rands = new uint256[](length);

        for (uint256 i; i < length; ) {
            (rewardItemIds[i], tokenIds[i], rands[i]) = _fixReveal(
                _playingRunningNos[i],
                _secret,
                _blockHash
            );

            unchecked {
                ++i;
            }
        }

        emit RevealV2(
            _playingRunningNos,
            rands,
            _secret,
            rewardItemIds,
            tokenIds,
            _assetWhitelistIds
        );
    }

    // reveal
    function reveal(
        string calldata _secret,
        uint256[] calldata _playingRunningNos,
        uint256[] calldata _assetWhitelistIds
    ) external onlyRole(ADMIN_ROLE) {
        uint256 length = _playingRunningNos.length;

        require(length == _assetWhitelistIds.length, "invalid length");

        uint256[] memory rewardItemIds = new uint256[](length);
        uint256[] memory tokenIds = new uint256[](length);
        uint256[] memory rands = new uint256[](length);

        for (uint256 i; i < length; ) {
            (rewardItemIds[i], tokenIds[i], rands[i]) = _reveal(
                _playingRunningNos[i],
                _secret
            );

            unchecked {
                ++i;
            }
        }

        emit RevealV2(
            _playingRunningNos,
            rands,
            _secret,
            rewardItemIds,
            tokenIds,
            _assetWhitelistIds
        );
    }

    function setASAAssetIdToRewardRate(
        uint64[] calldata _asaAssetIds,
        uint256[] calldata _itemIds,
        uint256[] calldata _probabilities,
        uint256 _jackpot
    ) external onlyRole(ADMIN_ROLE) {
        uint256 itemLength = _itemIds.length;

        require(
            _asaAssetIds.length == itemLength &&
                itemLength == _probabilities.length,
            "invalid length"
        );

        // clear existing reward rates
        delete rewardRates;

        // set new reward rates
        uint256 currentProbability;
        for (uint256 i; i < itemLength; ) {
            uint64 asaAssetId = _asaAssetIds[i];
            uint256 itemId = _itemIds[i];
            uint256 p = _probabilities[i];
            bool jackpot = itemId == _jackpot ? true : false;

            // set reward rates
            rewardRates.push(
                RewardRate({itemId: itemId, probability: p, isJackpot: jackpot})
            );
            // set asa asset id
            asaAssetIds[itemId] = asaAssetId;

            require(
                currentProbability < p && !(p > PROBABILITY_RATE),
                "invalid probability"
            );

            unchecked {
                currentProbability = p;
                ++i;
            }
        }
    }

    function setTreasury(address _treasury) external onlyOwner {
        treasury = _treasury;
    }

    function setAdminSigner(address _signer) external onlyOwner {
        adminSigner = _signer;
    }

    function setASAContract(
        address _asaContract,
        address _asaJackpotContract
    ) external onlyOwner {
        asaContract = INftSoulAccessory(_asaContract);
        asaJackpotContract = INftSoulAccessory(_asaJackpotContract);
    }

    function setTicketPrice(uint256 _ticketPrice) external onlyOwner {
        ticketPrice = _ticketPrice;
    }

    function getRewardProbability()
        external
        view
        returns (RewardRate[] memory)
    {
        if (isJackpot) {
            RewardRate[] memory rates = new RewardRate[](TOTAL_RARE_ITEM);

            uint256 currentProbability = PROBABILITY_RATE / TOTAL_RARE_ITEM;
            uint256 p = currentProbability;
            for (uint256 i; i < TOTAL_RARE_ITEM; ) {
                rates[i] = RewardRate({
                    itemId: rewardRates[i].itemId,
                    probability: p,
                    isJackpot: rewardRates[i].isJackpot
                });

                unchecked {
                    p += currentProbability;
                    ++i;
                }
            }
            return rates;
        } else {
            return rewardRates;
        }
    }

    /* ============ Public Functions ============ */
    function verifyPlayGashaSignature(
        address _user,
        bytes32 _hashedSecret,
        uint256 _playTimes,
        uint256 _expireTime,
        bytes calldata _signature
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(
                        PLAYGASHA_TYPEHASH, // the main typehash for the struct
                        _user, // the user address
                        _hashedSecret, // the array of hashed secrets (bytes32)
                        _playTimes,
                        _expireTime // the expiration time (uint2 56)
                    )
                )
            ).recover(_signature) == adminSigner;
    }

    function gasha(
        address _user,
        string memory _secret,
        bytes32 _blockHash,
        uint256 _allPlayRunningNo
    ) public view returns (uint256 random, uint256 id, bool jackpot) {
        random = _rand(_secret, _blockHash, _allPlayRunningNo);

        // case: ignore jackpot at 10th play
        uint256 guaranteeItemId = getNextGauranteeItemId(_user);
        uint256 playRunningNo = randomnesses[_allPlayRunningNo].playRunningNo;
        if (
            playRunningNo != 0 &&
            playRunningNo % FREE_OR_GUARANTEE_THRESHOLD == 0 &&
            guaranteeItemId != 0
        ) {
            id = guaranteeItemId;
        } else {
            RewardRate[] memory rates = rewardRates;
            if (isJackpot) {
                uint256 r = random % PROBABILITY_RATE;
                id = rates[r % TOTAL_RARE_ITEM].itemId;
            } else {
                uint256 r = random % PROBABILITY_RATE;
                uint256 length = rates.length;
                for (uint256 i; i < length; ) {
                    uint256 p = rates[i].probability;
                    if (r < p) {
                        id = rates[i].itemId;
                        jackpot = rates[i].isJackpot;
                        break;
                    }
                    unchecked {
                        ++i;
                    }
                }
            }
        }
    }

    function getNextGauranteeItemId(
        address _user
    ) public view returns (uint256) {
        for (uint256 i; i < TOTAL_RARE_ITEM; ) {
            if (countUserReceivedItems[_user][rewardRates[i].itemId] == 0) {
                return rewardRates[i].itemId;
            }
            unchecked {
                ++i;
            }
        }
        return 0;
    }

    function checkPlayCountThreshold(
        address _user,
        uint256 _playTimes
    ) public view returns (bool) {
        if (_playTimes == 0) {
            return false;
        }
        return
            (currentUserPlayRunningNos[_user] % FREE_OR_GUARANTEE_THRESHOLD) +
                _playTimes >=
            FREE_OR_GUARANTEE_THRESHOLD;
    }

    function checkBlockhashExpire(
        uint256 _blockNumber
    ) public view returns (bool) {
        return blockhash(_blockNumber) == bytes32(0);
    }

    function checkHashedSecret(
        bytes32 _hashedSecret,
        string memory _secret
    ) public pure returns (bool) {
        return _hash(_secret) == _hashedSecret;
    }

    /* ============ Internal Functions ============ */
    function _rand(
        string memory _randSeed,
        bytes32 _blockHash,
        uint256 _allPlayRunningNo
    ) internal pure returns (uint256) {
        return
            uint256(
                keccak256(abi.encode(_randSeed, _blockHash, _allPlayRunningNo))
            );
    }

    function _reveal(
        uint256 _playingRunningNo,
        string memory _secret
    ) internal returns (uint256, uint256, uint256) {
        Randomness storage randomness = randomnesses[_playingRunningNo];

        // check blockhash must not expire
        require(
            !checkBlockhashExpire(randomness.blockNumber),
            "block hash must be not expired"
        );

        require(
            checkHashedSecret(randomness.hashedSecret, _secret),
            "hashed secret mismatch with secret"
        );

        (uint256 rand, uint256 itemId, bool jackpot) = gasha(
            randomness.user,
            _secret,
            blockhash(randomness.blockNumber),
            _playingRunningNo
        );

        randomness.secret = _secret;
        randomness.blockHash = blockhash(randomness.blockNumber);
        randomness.random = rand;
        randomness.rewardItemId = itemId;

        if (jackpot) {
            isJackpot = true;
        }

        require(randomness.tokenId == 0, "reward has been minted");

        uint256 tokenId = _mintReward(
            randomness.user,
            asaAssetIds[itemId],
            jackpot
        );
        require(tokenId > 0, "mint reward unsuccessfully");

        ++countUserReceivedItems[randomness.user][itemId];
        ++countASAClaimedItems[itemId];
        randomness.tokenId = tokenId;

        return (itemId, tokenId, rand);
    }

    function _fixReveal(
        uint256 _playingRunningNo,
        string memory _secret,
        bytes32 _blockHash
    ) internal returns (uint256, uint256, uint256) {
        Randomness storage randomness = randomnesses[_playingRunningNo];

        // check blockhash must not expire
        // require(
        //     checkBlockhashExpire(randomness.blockNumber),
        //     "block hash must be expired"
        // );

        require(
            checkHashedSecret(randomness.hashedSecret, _secret),
            "hashed secret mismatch with secret"
        );

        (uint256 rand, uint256 itemId, bool jackpot) = gasha(
            randomness.user,
            _secret,
            _blockHash,
            _playingRunningNo
        );

        randomness.secret = _secret;
        randomness.blockHash = _blockHash;
        randomness.random = rand;
        randomness.rewardItemId = itemId;

        if (jackpot) {
            isJackpot = true;
        }
        require(randomness.tokenId == 0, "reward has been minted");

        uint256 tokenId = _mintReward(
            randomness.user,
            asaAssetIds[itemId],
            jackpot
        );
        require(tokenId > 0, "mint reward unsuccessfully");

        ++countUserReceivedItems[randomness.user][itemId];
        ++countASAClaimedItems[itemId];
        randomness.tokenId = tokenId;

        return (itemId, tokenId, rand);
    }

    function _mintReward(
        address _user,
        uint64 _assetId,
        bool _jackpot
    ) internal returns (uint256) {
        if (_jackpot) {
            return asaJackpotContract.mint(_user, _assetId);
        } else {
            return asaContract.mint(_user, _assetId);
        }
    }

    function _hash(string memory _value) internal pure returns (bytes32) {
        return keccak256(abi.encode(_value));
    }
}
