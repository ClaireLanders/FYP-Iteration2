# This is the main backend python file for WasteNot
# This code is adapted from video "how to create a Fast APi & React Project" (Tech With Tim, 2024)
# My own database and models were used, the video acted as a guide to understand the imports, models and endpoints
import uvicorn
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import psycopg2  # Postgres Driver

# Setting up FastAPI
app = FastAPI()

# accessing the application
# port the frontend is running on
origins = [
     "http://localhost:5173", "http://127.0.0.1:5173"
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
    quantity: int


class ListingAvailable(BaseModel):
    listing_id: str
    org_name: str
    branch_name: str
    items: List[ListingItemAvailable]


class ClaimItem(BaseModel):
    listing_line_item_id: str
    quantity: int


class Claim(BaseModel):
    user_id: str  # charity user making the claim
    items: List[ClaimItem]


class ClaimOutput(BaseModel):
    claim_id: str


# The below code defines the endpoints
# This is adapted from (Tech With Tim, 2024)
#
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

            # Insert line items
            values = [
                (listing_id, item.product_id, item.quantity)
                for item in payload.items
                 ]
            cur.executemany(
                """
                INSERT INTO listing_line_item (listing_id, product_id, quantity)
                VALUES (%s, %s, %s)
                """,
                values,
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

         # fetching all line items for these listings
        cur.execute("""
            SELECT
            li.listing_id, li.listing_line_item_id, li.product_id, p.product_name, li.quantity
            FROM listing_line_item li
            JOIN product p ON p.product_id = li.product_id
            WHERE li.listing_id= ANY(%s::uuid[])
            ORDER BY p.product_name
        """, (listing_ids,))
        rows = cur.fetchall()

    # grouping items by listing_id
    items_by_listing = {}
    for lid, li_id, pid, pname, qty in rows:
        items_by_listing.setdefault(lid, []).append(
            ListingItemAvailable(
                listing_line_item_id=str(li_id),
                product_id=str(pid),
                product_name=pname,
                quantity=int(qty),

            )
        )
    # response
    listing_list: List[ListingAvailable] = []
    for lid, org_name, bname in listings:
        listing_list.append(
            ListingAvailable(
                listing_id=str(lid),
                org_name=org_name,
                branch_name=bname,
                items = items_by_listing.get(lid, [])  # empty list if no items
            )
        )
    return listing_list

#  Making a claim
@app.post("/claims", response_model=ClaimOutput)
def create_claim(payload: Claim, conn=Depends(get_conn)):
    if not payload.items:
        raise HTTPException(400, "No items provided")

    with conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO claim (user_id)
                VALUES (%s)
                RETURNING claim_id
                """,
                (payload.user_id,),  # trailing comma (single-argument tuple)
            )
            claim_id = cur.fetchone()[0]

            # add claim items
            values = [
                (claim_id, it.listing_line_item_id, it.quantity)
                for it in payload.items
            ]
            cur.executemany(
                """
                INSERT INTO listing_claim_item (claim_id, listing_line_item_id, quantity)
                VALUES (%s, %s, %s)
                """,
                values,
            )
    return ClaimOutput(claim_id=str(claim_id))

@app.get("/", tags=["meta"])
def root():
    return {"status": "ok", "docs": "/docs"}



if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

# REFERENCES
# Tech With Tim, (2024, November 19). How to Create a FastAPI & React Project-Python Backend + React Frontend.
# Retrieved from youtube.com: https://www.youtube.com/watch?v=aSdVU9-SxH4

# NeuralNine. (2023, March 7). PostgreSQL in Python. Retrieved from youttube.com: https://www.youtube.com/watch?v=miEFm1CyjfM&t=33s


