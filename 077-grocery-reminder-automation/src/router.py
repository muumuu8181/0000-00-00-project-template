from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .database import get_db
from .models import DBItem, ItemCreate, ItemUpdate, ItemResponse, ScanRequest

router = APIRouter()


@router.get("/items", response_model=List[ItemResponse])
def get_items(db: Session = Depends(get_db)):
    return db.query(DBItem).all()


@router.get("/shopping-list", response_model=List[ItemResponse])
def get_shopping_list(db: Session = Depends(get_db)):
    # Return items where quantity <= threshold
    return db.query(DBItem).filter(DBItem.quantity <= DBItem.threshold).all()


@router.post("/items", response_model=ItemResponse)
def create_item(item: ItemCreate, db: Session = Depends(get_db)):
    db_item = DBItem(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/items/{item_id}", response_model=ItemResponse)
def update_item(item_id: int, item: ItemUpdate, db: Session = Depends(get_db)):
    db_item = db.query(DBItem).filter(DBItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")

    item_data = item.model_dump(exclude_unset=True)
    for key, value in item_data.items():
        setattr(db_item, key, value)

    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/items/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    db_item = db.query(DBItem).filter(DBItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(db_item)
    db.commit()
    return {"ok": True}


@router.post("/scan")
def scan_item(scan: ScanRequest, db: Session = Depends(get_db)):
    # This simulates scanning an NFC tag or Barcode.
    # Logic: Find item by tag. If found, increment/decrement quantity.
    # If not found, return message to prompt user to add it.

    db_item = db.query(DBItem).filter(DBItem.nfc_tag_id == scan.nfc_tag_id).first()

    if not db_item:
        raise HTTPException(
            status_code=404, detail=f"Tag {scan.nfc_tag_id} not registered"
        )

    if scan.action == "increment":
        db_item.quantity += 1
    elif scan.action == "decrement":
        if db_item.quantity > 0:
            db_item.quantity -= 1
    else:
        raise HTTPException(status_code=400, detail="Invalid action")

    db.commit()
    db.refresh(db_item)
    return db_item
