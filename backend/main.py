# This is the main backend python file for WasteNot
# This code is adapted from video "how to create a Fast APi & React Project" (Tech With Tim, 2024)
# My own database and models were used, the video acted as a guide to understand the imports, models and endpoints
import uvicorn
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import psycopg2  # Postgres Driver

# Setting up FastAPI
app = FastAPI()

# accessing the application
# port the frontend is running on
origins = [
     "http://localhost:5173", "http://127.0.0.1:5173" # so the vite dev server can call teh api from either origin
 ]

# Adding CORS middleware to block unauthorised websites, endpoints, or servers from accessing the API
# This is needed for the Vite frontend (5173) to call the FastAPI backend (8000)
app.add_middleware(
 CORSMiddleware,
 allow_origins=origins,  # specifying the origins outlined in the above list
 allow_credentials=True,  # for allowing tokens, etc
 allow_methods=["*"],  # allowing all methods
 allow_headers=["*"],  # allowing all headers
)


# from video "PostgreSQL in Python - Crash Course" (NeuralNine, 2023)
# database connection
def get_conn():
    conn = psycopg2.connect(
        host="localhost",
        database="master",
        user="postgres",
        password="newpword3",
        port=5432)
    try:
        yield conn
    finally:
        conn.close()


# The below code defines the pydantic data models
# These models will be used in the below endpoints
# This code is adapted for my models from (Tech With Tim, 2024)

# User Story 1: creating the listings
class BranchProducts(BaseModel):
    product_id: str  # UUID as string
    product_name: str


# Listing Item input
class ListingLineItem(BaseModel):
    product_id: str
    quantity: int


# Combining the line items into one list
class Listing(BaseModel):
    user_branch_id: str
    items: List[ListingLineItem]


# Listing Output
# Creating the listing generates the UUID for the listing entity
class ListingOutput(BaseModel):
    listing_id: str


# User Story 2: Claiming the items
#
class ListingItemAvailable(BaseModel):
    listing_line_item_id: str
    product_id: str
    product_name: str
    quantity: int # This now represents quantity available, not quantity inputted!


class ListingAvailable(BaseModel):
    listing_id: str
    org_name: Optional[str] = None
    branch_name: Optional[str] = None
    items: List[ListingItemAvailable]


class ClaimItem(BaseModel):
    listing_line_item_id: str
    quantity: int


class Claim(BaseModel):
    user_id: str  # charity user making the claim
    items: List[ClaimItem]


class ClaimOutput(BaseModel):
    claim_id: str


# User Story 4: Editing the Items
class UpdateLineItem(BaseModel):
    listing_line_item_id: str
    quantity: int  # new remaining quantity for this line item


class UpdateListingInput(BaseModel):
    user_branch_id: str
    listing_id: str
    items: List[UpdateLineItem]


class UpdateListingOutput(BaseModel):
    updated_amt: int


class CancelListing(BaseModel):
    user_branch_id: str
    listing_id: str


class CancelListingOutput(BaseModel):
    listing_id: str
    zeroed_amt: int




# The below code defines the endpoints
# This is adapted from (Tech With Tim, 2024)
# NOTE ANYTHING WITH CUR. EXECUTE, ETC GOTTEN FROM NURALNINE VID
@app.get("/get_products", response_model=List[BranchProducts])  # get endpoint that will return all the products for the branch
def get_products(
        branch_id: str = Query(..., description="Branch ID to get products for"),
        conn=Depends(get_conn),
):

        with conn, conn.cursor() as cur:
            cur.execute(
            """
            SELECT product_id, product_name
            FROM product
            WHERE branch_id = %s
            ORDER BY product_name;
            
            """,
            (branch_id,),
            )
            rows = cur.fetchall()
        # Returning a list of BranchProducts
        return [
            BranchProducts(product_id=str(r[0]), product_name=r[1])
            for r in rows
            ]

@app.post("/listing", response_model=ListingOutput)
def make_listing(payload: Listing, conn=Depends(get_conn)):
    if not payload.items:
        raise HTTPException(status_code=400, detail="No items provided")

    with conn:
        with conn.cursor() as cur:
            # creating the listing
            cur.execute(
                """
                INSERT INTO listing ( user_branch_id)
                VALUES(%s)
                RETURNING listing_id;
                """,
                (payload.user_branch_id,),
            )
            listing_id = cur.fetchone()[0]

            cur.executemany(
                """
                INSERT INTO listing_line_item (listing_id, product_id, quantity)
                VALUES (%s, %s, %s)
                """,
                [(listing_id, it.product_id, it.quantity) for it in payload.items],
            )

    return ListingOutput(listing_id=str(listing_id))


@app.get("/listings", response_model=List[ListingAvailable])
def list_claimable_listings(conn=Depends(get_conn)):
    with conn, conn.cursor() as cur:
        #  Fetch listings
        cur.execute("""
            SELECT l.listing_id, o.org_name, b.branch_name
            FROM listing l 
            JOIN user_branch ub ON ub.user_branch_id = l.user_branch_id
            JOIN branch b ON b.branch_id = ub.branch_id
            JOIN organisation o ON o.org_id = ub.org_id
            ORDER BY l.listing_id
        """)
        listings = cur.fetchall()
        if not listings:
            return []

        listing_ids = [row[0] for row in listings]

        # fetching all line items for these listings, returning the available quantity
        # Available_qty function adapted from (W3 Schools, 2025) - NOTE this may have changed since
        cur.execute("""
            SELECT
            lli.listing_id, lli.listing_line_item_id, lli.product_id, p.product_name,
            lli.quantity AS available_qty
            FROM listing_line_item lli
            JOIN product p ON p.product_id = lli.product_id
            WHERE lli.listing_id= ANY(%s::uuid[])
            AND lli.quantity >=1 --only items with quantity available
            ORDER BY p.product_name
        """, (listing_ids,))
        rows = cur.fetchall()

    # grouping items by listing_id
    items_by_listing = {}
    for lid, lli_id, pid, pname, qty in rows:
        items_by_listing.setdefault(lid, []).append(
            ListingItemAvailable(
                listing_line_item_id=str(lli_id),
                product_id=str(pid),
                product_name=pname,
                quantity=int(qty),  # this now maps to available_qty in the above SQL

            )
        )
    # response
    listing_list: List[ListingAvailable] = []
    for lid, org_name, bname in listings:
        # if no items found, returns empty list
        items = items_by_listing.get(lid, [])
        if not items:
            continue
        listing_list.append(
            ListingAvailable(
                listing_id=str(lid),
                org_name=org_name,
                branch_name=bname,
                items = items
            )
        )
    return listing_list

# Listings per branch
@app.get("/get_listings",
         response_model=List[ListingAvailable])  # get endpoint that will return all the products for the branch
def get_listings_by_branch(
        branch_id: str = Query(..., description="Branch ID to get listings for"),
        conn=Depends(get_conn),
):
    with conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT l.listing_id
            FROM listing l 
            JOIN user_branch ub ON ub.user_branch_id = l.user_branch_id
            JOIN branch b ON b.branch_id = ub.branch_id
            WHERE b.branch_id = %s
            ORDER BY l.listing_id

            """,
            (branch_id,),
        )
        listing_rows = cur.fetchall()
        if not listing_rows:
            return[]

        listing_ids = [row[0] for row in listing_rows]

        # Fetching the line items
        cur.execute(
            """
            SELECT lli.listing_id, lli.listing_line_item_id, lli.product_id, p.product_name,lli.quantity AS available_qty
            FROM listing_line_item lli
            JOIN product p ON p.product_id = lli.product_id
            WHERE lli.listing_id = ANY(%s::uuid[])
            AND lli.quantity >= 1
            ORDER BY p.product_name
            """,
            (listing_ids,))
        item_rows = cur.fetchall()

        # Grouping items by listing_id
        items_by_listing = {}
        for lid, lli_id, pid, pname, qty in item_rows:
            items_by_listing.setdefault(lid, []).append(
                ListingItemAvailable(
                    listing_line_item_id=str(lli_id),
                    product_id=str(pid),
                    product_name=pname,
                    quantity=int(qty),
                )
            )
        # Response
        output: List[ListingAvailable] = []
        for (lid,) in listing_rows:  # '(,)' so lid is the uuid, not the tuple
            items = items_by_listing.get(lid, [])
            if not items:
                continue
            output.append(
                ListingAvailable(
                    listing_id=str(lid),
                    items=items,
                )
            )
    return output


# Editing Listings
# NOTE -source for the app.patch
# NOTE- WANT THE SAME SOURCES FOR THE FOR UPDATE THING !!
@app.patch("/listing/items", response_model=UpdateListingOutput)
def update_listing_items(payload: UpdateListingInput, conn=Depends(get_conn)):
    with conn:
        with conn.cursor() as cur:
            # Lock the listing row while we are updating
            cur.execute(
                """
                SELECT listing_id
                FROM listing
                WHERE listing_id = %s AND user_branch_id = %s
                FOR UPDATE
                """,
                (payload.listing_id, payload.user_branch_id))
            row = cur.fetchone()
            if row is None:
                raise HTTPException(404, "Listing not found for this branch")

            # Validating Inputs
            for it in payload.items:
                if it.quantity < 0:
                    raise HTTPException(400, "Quantity must be >= 0")

            updated = 0
            for it in payload.items:
                # Only updating items that are in this listing
                cur.execute(
                    """
                    UPDATE listing_line_item
                    SET quantity = %s
                    WHERE listing_id = %s 
                    AND listing_line_item_id = %s
                    """, (it.quantity, payload.listing_id, it.listing_line_item_id),
                )
                updated += cur.rowcount
    return UpdateListingOutput(updated_amt=updated)

# Canceling a Listing
@app.post("/listing/cancel", response_model= CancelListingOutput)
def cancel_listing(payload: CancelListing, conn=Depends(get_conn)):
    with conn:
        with conn.cursor() as cur:
            # Locking listing row:
            cur.execute(
                """
                SELECT listing_id
                FROM listing
                WHERE listing_id = %s
                AND user_branch_id = %s
                FOR UPDATE            
                """,
                (payload.listing_id, payload.user_branch_id)
            )
            row = cur.fetchone()
            if row is None:
                raise HTTPException(404, "Listing not found for this branch")

            # Set remaining quantities to zero
            cur.execute(
                """
                UPDATE listing_line_item
                SET quantity = 0
                WHERE listing_id = %s
                """,
                (payload.listing_id,)
            )
            zeroed = cur.rowcount
    return CancelListingOutput(listing_id=str(payload.listing_id), zeroed_amt=zeroed)

# Making a claim, preventing over-claims
@app.post("/claims", response_model=ClaimOutput)
def create_claim(payload: Claim, conn=Depends(get_conn)):
    if not payload.items:
        raise HTTPException(400, "No items provided")

    with conn:
        with conn.cursor() as cur:
            # Creating the claim, generating a unique id
            cur.execute(
                """
                INSERT INTO claim (user_id)
                VALUES (%s)
                RETURNING claim_id
                """,
                (payload.user_id,),  # trailing comma (single-argument tuple)
            )
            claim_id = cur.fetchone()[0]

            # Checking availability of each claim item as it is requested
            # NOTE: the error here is adapted from ()
            for it in payload.items:
                if it.quantity < 0:
                    raise HTTPException(400, "Quantity must be >=0")

                # Locking the listing line item row to avoid race conditions while we check availability(Yamamoto, 2025)
                # Preventing two claim requests for the same items at the same time
                cur.execute(
                    """
                    SELECT quantity
                    FROM listing_line_item
                    WHERE listing_line_item_id=%s
                    FOR UPDATE 
                    """,
                    (it.listing_line_item_id,),
                )
                # NOTE: source!!
                # Confirming if the row exists
                # Returns none if the listing_line_item_id does not reference an existing listing line item
                # row is the tuple returned by cur.fetchone from the above cur.execute statement (storing only the quantity)
                row = cur.fetchone()
                if row is None:
                    raise HTTPException(404, f"listing line item not found: {it.listing_line_item_id}")

                # **
                remaining = int(row[0])
                if it.quantity > remaining:
                    raise HTTPException(
                        400,
                        f"Not enough available for item {it.listing_line_item_id}"
                        f"(Requested {it.quantity}, but only {remaining} available of this item"
                    )

                # **
                # Updating remaining quantity into the table
                cur.execute(
                    """
                    UPDATE listing_line_item
                    SET quantity = quantity - %s
                    WHERE listing_line_item_id = %s
                    """,
                    (it.quantity, it.listing_line_item_id)
                )

                # how much has already been claimed on this specific line item?
                # the coalesce function returns the first non-null value
                # NOTE: REFERENCE THESE
                # cur.execute(
                #     """
                #     SELECT COALESCE(SUM(quantity), 0)
                #     FROM listing_claim_item
                #     WHERE listing_line_item_id = %s
                #     """,
                #     (it.listing_line_item_id,),
                # )
                # claimed_qty = int(cur.fetchone()[0])

                # available = listed_qty - claimed_qty
                # if it.quantity > available:
                #     raise HTTPException(
                #         400,
                #         f"Not enough available for item {it.listing_line_item_id}"
                #         f"(Requested {it.quantity}, but only {available} available of this item"
                #     )
                # Adding the values per item in listing_claim_item table
                cur.execute(
                    """
                    INSERT INTO listing_claim_item (claim_id, listing_line_item_id, quantity)
                    VALUES (%s, %s, %s)
                    """,
                    (claim_id, it.listing_line_item_id, it.quantity),
                )
    return ClaimOutput(claim_id=str(claim_id))



# NOTE SOURCE CHATGPT CONVO - ADD THE SOURCE
@app.get("/", tags=["meta"])
def root():
    return {"status": "ok", "docs": "/docs"}



if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

# REFERENCES
# Tech With Tim, (2024, November 19). How to Create a FastAPI & React Project-Python Backend + React Frontend.
# Retrieved from youtube.com: https://www.youtube.com/watch?v=aSdVU9-SxH4
# NeuralNine. (2023, March 7). PostgreSQL in Python. Retrieved from youttube.com: https://www.youtube.com/watch?v=miEFm1CyjfM&t=33s
# W3 Schools. (2025, November 16). SQL Server COALESCE() Function. Retrieved from w3schools.com: https://www.w3schools.com/sql/func_sqlserver_coalesce.asp
# Yamamoto, T. (2025, August 22). Preventing Race Conditions with SELECT FOR UPDATE in Web Applications. Retrieved from leapcell.io: https://leapcell.io/blog/preventing-race-conditions-with-select-for-update-in-web-applications
