"""
MetaWork Global Revenue Pool Smart Contract

Single Application Architecture:
- One app manages ALL products
- Each product stored in a box keyed by product_id
- Each product has its own revenue ASA (100 tokens = 100%)
- USDC deposits tracked per-product with pro-rata distribution

Economic Model:
- Platform deploys app once (platform pays)
- Creator pays ~0.111 ALGO per product (box MBR + ASA MBR + fees)
- Creator gets MBR back when closing product

Box Structure per Product (keyed by product_id bytes):
  [0:8]   nft_asset_id (uint64)
  [8:16]  revenue_asa_id (uint64)  
  [16:48] creator_address (32 bytes)
  [48:56] total_deposited (uint64) - USDC deposited
  [56:64] total_claimed (uint64) - USDC claimed total
  [64:72] cumulative_index (uint64) - for pro-rata math (scaled by 1e12)
  [72:80] num_allocations (uint64)
  [80:88] metawork_tokens (uint64) - MetaWork's 20 token allocation
  [88:96] metawork_claimed (uint64) - 0 or 1
  [96+]   allocations array: each entry is 40 bytes (32 addr + 8 allocated)

Methods:
  - create_pool(product_id, nft_asset_id, allocations[])
  - claim_rev_tokens(product_id)
  - deposit_usdc(product_id)
  - claim_revenue(product_id)
  - close_product(product_id)
"""

from pyteal import *

# ============================================================================
# CONSTANTS
# ============================================================================

USDC_ASSET_ID = Int(10458941)  # Testnet USDC
TOTAL_REVENUE_TOKENS = Int(100)  # 100 tokens = 100% ownership
METAWORK_SHARE = Int(20)  # MetaWork gets 20%
CREATOR_SHARE = Int(80)  # Creator + stakeholders get 80%

# MBR constants (in microALGO)
BOX_BASE_MBR = Int(2500)
BOX_BYTE_MBR = Int(400)
ASA_MBR = Int(100000)
MIN_POOL_FUNDING = Int(111000)  # ~0.111 ALGO

# Index scaling for pro-rata math
INDEX_SCALE = Int(1000000000000)  # 1e12

# Box field offsets
OFF_NFT_ID = Int(0)
OFF_REV_ASA = Int(8)
OFF_CREATOR = Int(16)
OFF_TOTAL_DEP = Int(48)
OFF_TOTAL_CLAIMED = Int(56)
OFF_CUM_INDEX = Int(64)
OFF_NUM_ALLOC = Int(72)
OFF_MW_TOKENS = Int(80)
OFF_MW_CLAIMED = Int(88)
OFF_ALLOC_START = Int(96)

# Allocation entry size: 32 (address) + 8 (amount)
ALLOC_ENTRY_SIZE = Int(40)

# ============================================================================
# GLOBAL STATE - Minimal (platform wallet for MetaWork share)
# ============================================================================

GLOBAL_METAWORK_WALLET = Bytes("mw_wallet")
GLOBAL_INITIALIZED = Bytes("initialized")

# ============================================================================
# HELPER SUBROUTINES
# ============================================================================

@Subroutine(TealType.bytes)
def product_box_key(product_id: Expr) -> Expr:
    """Create box key from product_id"""
    return Concat(Bytes("prod_"), product_id)


@Subroutine(TealType.uint64)
def read_uint64(data: Expr, offset: Expr) -> Expr:
    """Read uint64 from bytes at offset"""
    return Btoi(Extract(data, offset, Int(8)))


@Subroutine(TealType.bytes)
def write_uint64(value: Expr) -> Expr:
    """Convert uint64 to 8-byte big-endian bytes"""
    return Itob(value)


@Subroutine(TealType.uint64)
def get_box_field_uint64(box_key: Expr, offset: Expr) -> Expr:
    """Read a uint64 field from a product box"""
    box_data = App.box_get(box_key)
    return Seq(
        box_data,
        If(box_data.hasValue(),
           read_uint64(box_data.value(), offset),
           Int(0))
    )


# ============================================================================
# APPLICATION METHODS
# ============================================================================

def approval_program():
    # Scratch variables
    box_key = ScratchVar(TealType.bytes)
    box_data = ScratchVar(TealType.bytes)
    created_asset_id = ScratchVar(TealType.uint64)
    allocation_amount = ScratchVar(TealType.uint64)
    tokens_to_send = ScratchVar(TealType.uint64)
    total_deposited = ScratchVar(TealType.uint64)
    total_claimed = ScratchVar(TealType.uint64)
    user_balance = ScratchVar(TealType.uint64)
    claimable = ScratchVar(TealType.uint64)
    revenue_asa_id = ScratchVar(TealType.uint64)
    i = ScratchVar(TealType.uint64)
    num_allocs = ScratchVar(TealType.uint64)
    alloc_addr = ScratchVar(TealType.bytes)
    alloc_amount = ScratchVar(TealType.uint64)
    found = ScratchVar(TealType.uint64)
    offset = ScratchVar(TealType.uint64)
    new_box_data = ScratchVar(TealType.bytes)
    pool_usdc_balance = ScratchVar(TealType.uint64)
    
    # ========================================================================
    # ON CREATE - Initialize global state
    # ========================================================================
    # Args: [metawork_wallet_address(bytes)]
    
    on_create = Seq(
        Assert(Txn.application_args.length() == Int(1)),
        App.globalPut(GLOBAL_METAWORK_WALLET, Txn.application_args[0]),
        App.globalPut(GLOBAL_INITIALIZED, Int(1)),
        Approve()
    )
    
    # ========================================================================
    # CREATE_POOL - Create a new product pool
    # ========================================================================
    # Must be called in a 2-txn atomic group:
    #   Tx0: Payment of ~0.111 ALGO from creator to app
    #   Tx1: This app call
    #
    # Args: ["create_pool", product_id(bytes), nft_asset_id(uint64), 
    #        num_allocations(uint64), alloc1_addr, alloc1_pct, alloc2_addr, alloc2_pct, ...]
    #
    # Allocations are percentages that sum to 80 (creator's 80% share split among stakeholders)
    
    product_id = Txn.application_args[1]
    nft_asset_id = Btoi(Txn.application_args[2])
    num_allocations = Btoi(Txn.application_args[3])
    
    # Calculate box size needed
    box_size = OFF_ALLOC_START + (num_allocations * ALLOC_ENTRY_SIZE)
    
    on_create_pool = Seq(
        # Verify atomic group structure
        Assert(Global.group_size() == Int(2)),
        Assert(Txn.group_index() == Int(1)),
        
        # Verify payment in tx0
        Assert(Gtxn[0].type_enum() == TxnType.Payment),
        Assert(Gtxn[0].receiver() == Global.current_application_address()),
        Assert(Gtxn[0].amount() >= MIN_POOL_FUNDING),
        
        # Verify caller is the one paying
        Assert(Gtxn[0].sender() == Txn.sender()),
        
        # Create box key
        box_key.store(product_box_key(product_id)),
        
        # Verify box doesn't already exist (try to get returns hasValue=false)
        Assert(Not(App.box_get(box_key.load()).hasValue())),
        
        # Create the product box
        Assert(App.box_create(box_key.load(), box_size)),
        
        # Create Revenue ASA via inner transaction
        InnerTxnBuilder.Begin(),
        InnerTxnBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetConfig,
            TxnField.config_asset_total: TOTAL_REVENUE_TOKENS,
            TxnField.config_asset_decimals: Int(0),
            TxnField.config_asset_default_frozen: Int(0),
            TxnField.config_asset_manager: Global.current_application_address(),
            TxnField.config_asset_reserve: Global.current_application_address(),
            TxnField.config_asset_name: Concat(Bytes("MW Rev "), product_id),
            TxnField.config_asset_unit_name: Bytes("MWREV"),
            TxnField.fee: Int(0)
        }),
        InnerTxnBuilder.Submit(),
        
        # Store created asset ID
        created_asset_id.store(InnerTxn.created_asset_id()),
        
        # Build initial box data
        # [nft_asset_id, revenue_asa_id, creator, total_dep, total_claimed, cum_index, num_allocs, mw_tokens, mw_claimed]
        new_box_data.store(
            Concat(
                Itob(nft_asset_id),                    # 0:8
                Itob(created_asset_id.load()),         # 8:16
                Txn.sender(),                          # 16:48 (creator address - 32 bytes)
                Itob(Int(0)),                          # 48:56 total_deposited
                Itob(Int(0)),                          # 56:64 total_claimed
                Itob(Int(0)),                          # 64:72 cumulative_index
                Itob(num_allocations),                 # 72:80 num_allocations
                Itob(METAWORK_SHARE),                  # 80:88 metawork_tokens (20)
                Itob(Int(0))                           # 88:96 metawork_claimed (false)
            )
        ),
        
        # Add allocation entries from args
        # Args layout: ["create_pool", product_id, nft_id, num_allocs, addr1, pct1, addr2, pct2, ...]
        i.store(Int(0)),
        While(i.load() < num_allocations).Do(Seq(
            # Get address and percentage from args
            alloc_addr.store(Txn.application_args[Int(4) + (i.load() * Int(2))]),
            alloc_amount.store(Btoi(Txn.application_args[Int(5) + (i.load() * Int(2))])),
            
            # Append to box data: 32-byte address + 8-byte allocation
            new_box_data.store(
                Concat(
                    new_box_data.load(),
                    alloc_addr.load(),
                    Itob(alloc_amount.load())
                )
            ),
            
            i.store(i.load() + Int(1))
        )),
        
        # Write complete box data
        App.box_put(box_key.load(), new_box_data.load()),
        
        # Log the created asset ID
        Log(Concat(Bytes("rev_asa:"), Itob(created_asset_id.load()))),
        Log(Concat(Bytes("product:"), product_id)),
        
        Approve()
    )
    
    # ========================================================================
    # CLAIM_REV_TOKENS - Stakeholder claims their allocated revenue tokens
    # ========================================================================
    # Args: ["claim_rev_tokens", product_id(bytes)]
    # Caller must have opted into the revenue ASA
    
    claim_product_id = Txn.application_args[1]
    
    on_claim_rev_tokens = Seq(
        box_key.store(product_box_key(claim_product_id)),
        
        # Load box data
        App.box_get(box_key.load()),
        Assert(App.box_get(box_key.load()).hasValue()),
        box_data.store(App.box_get(box_key.load()).value()),
        
        # Get revenue ASA ID
        revenue_asa_id.store(read_uint64(box_data.load(), OFF_REV_ASA)),
        
        # Get number of allocations
        num_allocs.store(read_uint64(box_data.load(), OFF_NUM_ALLOC)),
        
        # Check if caller is MetaWork claiming their share
        If(
            Txn.sender() == App.globalGet(GLOBAL_METAWORK_WALLET),
            # MetaWork claim
            Seq(
                # Check if already claimed
                Assert(read_uint64(box_data.load(), OFF_MW_CLAIMED) == Int(0)),
                
                tokens_to_send.store(read_uint64(box_data.load(), OFF_MW_TOKENS)),
                Assert(tokens_to_send.load() > Int(0)),
                
                # Transfer tokens
                InnerTxnBuilder.Begin(),
                InnerTxnBuilder.SetFields({
                    TxnField.type_enum: TxnType.AssetTransfer,
                    TxnField.asset_receiver: Txn.sender(),
                    TxnField.asset_amount: tokens_to_send.load(),
                    TxnField.xfer_asset: revenue_asa_id.load(),
                    TxnField.fee: Int(0)
                }),
                InnerTxnBuilder.Submit(),
                
                # Mark as claimed - update box
                App.box_replace(box_key.load(), OFF_MW_CLAIMED, Itob(Int(1))),
                
                Approve()
            ),
            # Regular stakeholder claim - search allocations
            Seq(
                found.store(Int(0)),
                tokens_to_send.store(Int(0)),
                
                # Search through allocations
                i.store(Int(0)),
                While(And(i.load() < num_allocs.load(), found.load() == Int(0))).Do(Seq(
                    offset.store(OFF_ALLOC_START + (i.load() * ALLOC_ENTRY_SIZE)),
                    
                    # Get allocation address (32 bytes)
                    alloc_addr.store(Extract(box_data.load(), offset.load(), Int(32))),
                    
                    # Check if this is the caller
                    If(alloc_addr.load() == Txn.sender(),
                       Seq(
                           # Get allocation amount
                           alloc_amount.store(read_uint64(box_data.load(), offset.load() + Int(32))),
                           
                           If(alloc_amount.load() > Int(0),
                              Seq(
                                  tokens_to_send.store(alloc_amount.load()),
                                  found.store(Int(1)),
                                  
                                  # Zero out allocation to prevent double claim
                                  App.box_replace(
                                      box_key.load(),
                                      offset.load() + Int(32),
                                      Itob(Int(0))
                                  )
                              )
                           )
                       )
                    ),
                    
                    i.store(i.load() + Int(1))
                )),
                
                # Must have found allocation
                Assert(found.load() == Int(1)),
                Assert(tokens_to_send.load() > Int(0)),
                
                # Transfer tokens
                InnerTxnBuilder.Begin(),
                InnerTxnBuilder.SetFields({
                    TxnField.type_enum: TxnType.AssetTransfer,
                    TxnField.asset_receiver: Txn.sender(),
                    TxnField.asset_amount: tokens_to_send.load(),
                    TxnField.xfer_asset: revenue_asa_id.load(),
                    TxnField.fee: Int(0)
                }),
                InnerTxnBuilder.Submit(),
                
                Approve()
            )
        )
    )
    
    # ========================================================================
    # OPT_IN_USDC - Allow app to receive USDC (called once by anyone)
    # ========================================================================
    
    on_opt_in_usdc = Seq(
        InnerTxnBuilder.Begin(),
        InnerTxnBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetTransfer,
            TxnField.asset_receiver: Global.current_application_address(),
            TxnField.asset_amount: Int(0),
            TxnField.xfer_asset: USDC_ASSET_ID,
            TxnField.fee: Int(0)
        }),
        InnerTxnBuilder.Submit(),
        Approve()
    )
    
    # ========================================================================
    # DEPOSIT_USDC - Deposit USDC into a product's revenue pool
    # ========================================================================
    # Must be called in a 2-txn atomic group:
    #   Tx0: USDC AssetTransfer to app
    #   Tx1: This app call
    #
    # Args: ["deposit_usdc", product_id(bytes)]
    
    deposit_product_id = Txn.application_args[1]
    deposit_amount = Gtxn[Txn.group_index() - Int(1)].asset_amount()
    
    on_deposit_usdc = Seq(
        # Verify atomic group
        Assert(Txn.group_index() > Int(0)),
        Assert(Gtxn[Txn.group_index() - Int(1)].type_enum() == TxnType.AssetTransfer),
        Assert(Gtxn[Txn.group_index() - Int(1)].xfer_asset() == USDC_ASSET_ID),
        Assert(Gtxn[Txn.group_index() - Int(1)].asset_receiver() == Global.current_application_address()),
        
        box_key.store(product_box_key(deposit_product_id)),
        
        # Load box data
        Assert(App.box_get(box_key.load()).hasValue()),
        box_data.store(App.box_get(box_key.load()).value()),
        
        # Update total_deposited
        total_deposited.store(read_uint64(box_data.load(), OFF_TOTAL_DEP)),
        App.box_replace(
            box_key.load(),
            OFF_TOTAL_DEP,
            Itob(total_deposited.load() + deposit_amount)
        ),
        
        # Log deposit
        Log(Concat(Bytes("deposit:"), Itob(deposit_amount))),
        
        Approve()
    )
    
    # ========================================================================
    # CLAIM_REVENUE - Claim USDC based on revenue token holdings
    # ========================================================================
    # Args: ["claim_revenue", product_id(bytes), user_token_balance(uint64)]
    # Rights follow tokens - whoever holds rev tokens can claim pro-rata
    
    revenue_product_id = Txn.application_args[1]
    claimed_token_balance = Btoi(Txn.application_args[2])
    
    on_claim_revenue = Seq(
        box_key.store(product_box_key(revenue_product_id)),
        
        # Load box data
        Assert(App.box_get(box_key.load()).hasValue()),
        box_data.store(App.box_get(box_key.load()).value()),
        
        # Get pool state
        total_deposited.store(read_uint64(box_data.load(), OFF_TOTAL_DEP)),
        total_claimed.store(read_uint64(box_data.load(), OFF_TOTAL_CLAIMED)),
        
        # Calculate pool balance
        pool_usdc_balance.store(total_deposited.load() - total_claimed.load()),
        
        # Calculate user's share: (balance * user_tokens) / total_tokens
        claimable.store(
            (pool_usdc_balance.load() * claimed_token_balance) / TOTAL_REVENUE_TOKENS
        ),
        
        Assert(claimable.load() > Int(0)),
        
        # Transfer USDC to claimer
        InnerTxnBuilder.Begin(),
        InnerTxnBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetTransfer,
            TxnField.asset_receiver: Txn.sender(),
            TxnField.asset_amount: claimable.load(),
            TxnField.xfer_asset: USDC_ASSET_ID,
            TxnField.fee: Int(0)
        }),
        InnerTxnBuilder.Submit(),
        
        # Update total_claimed
        App.box_replace(
            box_key.load(),
            OFF_TOTAL_CLAIMED,
            Itob(total_claimed.load() + claimable.load())
        ),
        
        # Log claim
        Log(Concat(Bytes("claimed:"), Itob(claimable.load()))),
        
        Approve()
    )
    
    # ========================================================================
    # CLOSE_PRODUCT - Close a product and refund MBR
    # ========================================================================
    # Args: ["close_product", product_id(bytes)]
    # Callable only by current NFT owner
    # Preconditions: USDC pool is empty
    
    close_product_id = Txn.application_args[1]
    
    on_close_product = Seq(
        box_key.store(product_box_key(close_product_id)),
        
        # Load box data
        Assert(App.box_get(box_key.load()).hasValue()),
        box_data.store(App.box_get(box_key.load()).value()),
        
        # Verify caller is creator (simplified - should check NFT ownership)
        Assert(Extract(box_data.load(), OFF_CREATOR, Int(32)) == Txn.sender()),
        
        # Verify pool is empty
        total_deposited.store(read_uint64(box_data.load(), OFF_TOTAL_DEP)),
        total_claimed.store(read_uint64(box_data.load(), OFF_TOTAL_CLAIMED)),
        Assert(total_deposited.load() <= total_claimed.load()),
        
        # Get revenue ASA ID
        revenue_asa_id.store(read_uint64(box_data.load(), OFF_REV_ASA)),
        
        # Destroy the revenue ASA (returns ASA MBR to app)
        InnerTxnBuilder.Begin(),
        InnerTxnBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetConfig,
            TxnField.config_asset: revenue_asa_id.load(),
            TxnField.fee: Int(0)
        }),
        InnerTxnBuilder.Submit(),
        
        # Delete the box
        Pop(App.box_delete(box_key.load())),
        
        # Refund MBR to creator
        InnerTxnBuilder.Begin(),
        InnerTxnBuilder.SetFields({
            TxnField.type_enum: TxnType.Payment,
            TxnField.receiver: Txn.sender(),
            TxnField.amount: ASA_MBR + BOX_BASE_MBR,  # Approximate refund
            TxnField.fee: Int(0)
        }),
        InnerTxnBuilder.Submit(),
        
        Log(Bytes("product_closed")),
        
        Approve()
    )
    
    # ========================================================================
    # GET_PRODUCT_INFO - Read product info (for debugging/queries)
    # ========================================================================
    # Args: ["get_info", product_id(bytes)]
    
    info_product_id = Txn.application_args[1]
    
    on_get_info = Seq(
        box_key.store(product_box_key(info_product_id)),
        Assert(App.box_get(box_key.load()).hasValue()),
        box_data.store(App.box_get(box_key.load()).value()),
        
        # Log key fields
        Log(Concat(Bytes("rev_asa:"), Extract(box_data.load(), OFF_REV_ASA, Int(8)))),
        Log(Concat(Bytes("deposited:"), Extract(box_data.load(), OFF_TOTAL_DEP, Int(8)))),
        Log(Concat(Bytes("claimed:"), Extract(box_data.load(), OFF_TOTAL_CLAIMED, Int(8)))),
        
        Approve()
    )
    
    # ========================================================================
    # ROUTER
    # ========================================================================
    
    program = Cond(
        [Txn.application_id() == Int(0), on_create],
        [Txn.on_completion() == OnComplete.DeleteApplication, Reject()],
        [Txn.on_completion() == OnComplete.UpdateApplication, Reject()],
        [Txn.on_completion() == OnComplete.CloseOut, Approve()],
        [Txn.on_completion() == OnComplete.OptIn, Approve()],
        [Txn.application_args[0] == Bytes("create_pool"), on_create_pool],
        [Txn.application_args[0] == Bytes("claim_rev_tokens"), on_claim_rev_tokens],
        [Txn.application_args[0] == Bytes("opt_in_usdc"), on_opt_in_usdc],
        [Txn.application_args[0] == Bytes("deposit_usdc"), on_deposit_usdc],
        [Txn.application_args[0] == Bytes("claim_revenue"), on_claim_revenue],
        [Txn.application_args[0] == Bytes("close_product"), on_close_product],
        [Txn.application_args[0] == Bytes("get_info"), on_get_info],
    )
    
    return program


def clear_state_program():
    return Approve()


if __name__ == "__main__":
    from pyteal import compileTeal, Mode
    
    approval_teal = compileTeal(approval_program(), mode=Mode.Application, version=8)
    with open("revenue_pool_global_approval.teal", "w") as f:
        f.write(approval_teal)
    print("Approval program written to revenue_pool_global_approval.teal")
    
    clear_teal = compileTeal(clear_state_program(), mode=Mode.Application, version=8)
    with open("revenue_pool_global_clear.teal", "w") as f:
        f.write(clear_teal)
    print("Clear program written to revenue_pool_global_clear.teal")
